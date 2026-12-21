import { AudioEngine, type EngineSnapshot } from "./AudioEngine";

// One engine for the whole page, created on first use in the browser.
let engine: AudioEngine | undefined;

export function getAudioEngine(): AudioEngine {
  engine ??= new AudioEngine();
  return engine;
}

const serverSnapshot: EngineSnapshot = { status: "waiting", isPlaying: false };

// For useSyncExternalStore
export const subscribeToEngine = (listener: () => void) =>
  getAudioEngine().subscribe(listener);
export const getEngineSnapshot = () => getAudioEngine().getSnapshot();
export const getServerEngineSnapshot = () => serverSnapshot;
