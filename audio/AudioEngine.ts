import { crossfadeSeconds, tracks, type TrackId } from "../piece/definition";
import { allStemUrls, stemUrl } from "./stems";

/** Short fade used when starting or stopping playback, to avoid clicks. */
const EDGE_FADE_SECONDS = 0.05;
/** Points used to approximate the equal-power fade curves. */
const CURVE_POINTS = 16;
/** Wait before retrying a stem that failed to download. */
const RETRY_DELAY_MS = 5000;

export type EngineStatus = "waiting" | "loading" | "ready";

export type EngineSnapshot = {
  /** waiting: no stems requested yet; ready: every track's stem is decoded. */
  status: EngineStatus;
  isPlaying: boolean;
};

type Voice = {
  stemId: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
};

type TrackState = {
  /** The stem this track should play. */
  desiredStemId?: string;
  /** The stem currently sounding (or about to) while playing. */
  voice?: Voice;
  /** Increases on every request, so a stale download can't start its stem. */
  request: number;
};

/**
 * Plays the four tracks. Each track loops one decoded stem and crossfades to a
 * new one when asked. Tracks run independently of each other.
 */
export class AudioEngine {
  private readonly ctx: AudioContext;
  private readonly tracks = new Map<TrackId, TrackState>();
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();
  private readonly decoded = new Set<string>();
  private readonly listeners = new Set<() => void>();
  private snapshot: EngineSnapshot = { status: "waiting", isPlaying: false };
  private isPlaying = false;
  private prefetchStarted = false;
  private silentAudio?: HTMLAudioElement;

  constructor() {
    // Created suspended; play() resumes it from the user's click.
    this.ctx = new AudioContext();
    for (const track of tracks) {
      this.tracks.set(track.id, { request: 0 });
    }
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.snapshot;

  /** Sets the stem each track should play, crossfading any that change. */
  setStems(stems: Record<TrackId, string>) {
    for (const [trackId, stemId] of Object.entries(stems)) {
      void this.setStem(trackId as TrackId, stemId);
    }
  }

  /** Must be called from a user gesture (a click), or browsers block audio. */
  play() {
    if (this.isPlaying) {
      return;
    }
    this.unlockIOSAudio();
    void this.ctx.resume();
    this.isPlaying = true;

    for (const [trackId, track] of this.tracks) {
      const stemId = track.desiredStemId;
      if (stemId && this.decoded.has(key(trackId, stemId))) {
        void this.buffers
          .get(key(trackId, stemId))!
          .then((buffer) => this.startVoice(track, stemId, buffer, EDGE_FADE_SECONDS));
      }
      // Tracks whose stem is still loading start when it's ready (see setStem).
    }
    this.emit();
  }

  stop() {
    if (!this.isPlaying) {
      return;
    }
    this.isPlaying = false;
    for (const track of this.tracks.values()) {
      if (track.voice) {
        this.fadeOutVoice(track.voice, EDGE_FADE_SECONDS);
        track.voice = undefined;
      }
    }
    this.silentAudio?.pause();
    this.emit();
  }

  private async setStem(trackId: TrackId, stemId: string) {
    const track = this.tracks.get(trackId)!;
    if (track.desiredStemId === stemId) {
      return;
    }
    track.desiredStemId = stemId;
    const request = ++track.request;
    this.emit();

    let buffer: AudioBuffer;
    try {
      buffer = await this.load(trackId, stemId);
    } catch (error) {
      console.error(`Could not load stem "${stemId}" of ${trackId}`, error);
      setTimeout(() => {
        if (request === track.request) {
          track.desiredStemId = undefined; // so setStem doesn't skip it
          void this.setStem(trackId, stemId);
        }
      }, RETRY_DELAY_MS);
      return;
    }
    if (request !== track.request) {
      return; // a newer request for this track took over while loading
    }

    if (this.isPlaying && track.voice?.stemId !== stemId) {
      const fade = track.voice ? crossfadeSeconds : EDGE_FADE_SECONDS;
      this.startVoice(track, stemId, buffer, fade);
    }
    this.releaseUnusedBuffers();
    this.emit();

    if (this.snapshot.status === "ready") {
      this.prefetchRemainingStems();
    }
  }

  private load(trackId: TrackId, stemId: string): Promise<AudioBuffer> {
    const k = key(trackId, stemId);
    const existing = this.buffers.get(k);
    if (existing) {
      return existing;
    }
    const promise = fetch(stemUrl(trackId, stemId))
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.arrayBuffer();
      })
      .then((data) => this.ctx.decodeAudioData(data))
      .then((buffer) => {
        this.decoded.add(k);
        return buffer;
      });
    promise.catch(() => {
      this.buffers.delete(k); // allow a retry on the next request
    });
    this.buffers.set(k, promise);
    return promise;
  }

  /** Starts a looping stem on a track, crossfading out whatever was playing. */
  private startVoice(
    track: TrackState,
    stemId: string,
    buffer: AudioBuffer,
    fadeSeconds: number
  ) {
    if (!this.isPlaying || track.voice?.stemId === stemId) {
      return;
    }
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ctx.destination);

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    source.start();

    equalPowerFade(gain.gain, 1, this.ctx.currentTime, fadeSeconds);
    if (track.voice) {
      this.fadeOutVoice(track.voice, fadeSeconds);
    }
    track.voice = { stemId, source, gain };
  }

  private fadeOutVoice(voice: Voice, fadeSeconds: number) {
    const now = this.ctx.currentTime;
    equalPowerFade(voice.gain.gain, 0, now, fadeSeconds);
    voice.source.stop(now + fadeSeconds);
    voice.source.onended = () => {
      voice.source.disconnect();
      voice.gain.disconnect();
      this.releaseUnusedBuffers();
    };
  }

  /** Drops decoded audio no track needs. The HTTP cache keeps the file. */
  private releaseUnusedBuffers() {
    const inUse = new Set<string>();
    for (const [trackId, track] of this.tracks) {
      if (track.desiredStemId) inUse.add(key(trackId, track.desiredStemId));
      if (track.voice) inUse.add(key(trackId, track.voice.stemId));
    }
    for (const k of this.buffers.keys()) {
      if (!inUse.has(k) && this.decoded.has(k)) {
        this.buffers.delete(k);
        this.decoded.delete(k);
      }
    }
  }

  /** Downloads every other stem into the HTTP cache, one at a time. */
  private prefetchRemainingStems() {
    if (this.prefetchStarted) {
      return;
    }
    this.prefetchStarted = true;
    void (async () => {
      for (const url of allStemUrls()) {
        try {
          const response = await fetch(url, { priority: "low" });
          await response.arrayBuffer(); // read fully so the cache keeps it
        } catch {
          // Not fatal: the stem is fetched again when it's needed.
        }
      }
    })();
  }

  /**
   * iOS mutes Web Audio when the ring/silent switch is on. Declaring a
   * "playback" audio session fixes that on recent Safari; older versions need
   * a (silent) media element playing to switch the session over.
   */
  private unlockIOSAudio() {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) {
      nav.audioSession.type = "playback";
      return;
    }
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      // iPadOS reports itself as a Mac
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    if (!isIOS) {
      return;
    }
    this.silentAudio ??= Object.assign(new Audio(silentWavDataUri()), {
      loop: true,
    });
    void this.silentAudio.play().catch(() => {});
  }

  private emit() {
    const states = [...this.tracks.entries()];
    const status: EngineStatus = states.some(([, t]) => !t.desiredStemId)
      ? "waiting"
      : states.every(([id, t]) => this.decoded.has(key(id, t.desiredStemId!)))
        ? "ready"
        : "loading";

    if (
      status !== this.snapshot.status ||
      this.isPlaying !== this.snapshot.isPlaying
    ) {
      this.snapshot = { status, isPlaying: this.isPlaying };
      this.listeners.forEach((listener) => listener());
    }
  }
}

const key = (trackId: TrackId, stemId: string) => `${trackId}/${stemId}`;

/**
 * Ramps a gain from its current value to `target` along an equal-power
 * (sine/cosine) curve, so a crossfade keeps a constant loudness. Uses linear
 * ramps between points, which can safely interrupt a fade still in progress.
 */
function equalPowerFade(
  param: AudioParam,
  target: number,
  start: number,
  duration: number
) {
  const from = param.value;
  param.cancelScheduledValues(start);
  param.setValueAtTime(from, start);
  for (let i = 1; i <= CURVE_POINTS; i++) {
    const x = i / CURVE_POINTS;
    const value =
      target > from
        ? from + (target - from) * Math.sin((x * Math.PI) / 2)
        : target + (from - target) * Math.cos((x * Math.PI) / 2);
    param.linearRampToValueAtTime(value, start + x * duration);
  }
}

/** A 0.1 s silent mono WAV file as a data URI. */
function silentWavDataUri() {
  const sampleRate = 8000;
  const samples = sampleRate / 10;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, s: string) =>
    [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true); // byte rate
  view.setUint16(32, 1, true); // block align
  view.setUint16(34, 8, true); // bits per sample
  text(36, "data");
  view.setUint32(40, samples, true);
  bytes.fill(128, 44); // silence for unsigned 8-bit PCM
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`;
}
