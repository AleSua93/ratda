// Uploads the stems to Vercel Blob and writes piece/stems.manifest.json.
//
// Usage: yarn upload-stems <folder>
//
// <folder> holds one sub-folder per track (Melodia, Contramelodia, Sosten,
// Bajo), each containing that track's stems as .mp3 files, the same layout as
// the original audio_files.zip. Needs BLOB_READ_WRITE_TOKEN in .env.local.
//
// File names in the store contain a hash of the file's contents, so they can
// be cached forever, and running the script again only uploads stems that are
// new or changed.

import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { head, put } from "@vercel/blob";

const MANIFEST_PATH = path.join(
  path.dirname(new URL(import.meta.url).pathname),
  "../piece/stems.manifest.json"
);
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error("Usage: yarn upload-stems <folder>");
  process.exit(1);
}

const slug = (text) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

async function existingUrl(pathname) {
  try {
    return (await head(pathname)).url;
  } catch {
    return null; // not in the store yet
  }
}

const trackFolders = (await readdir(sourceDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith("__"))
  .map((entry) => entry.name)
  .sort();

const manifest = {};
let uploaded = 0;
let reused = 0;

for (const folder of trackFolders) {
  const trackId = folder.toLowerCase();
  const files = (await readdir(path.join(sourceDir, folder)))
    .filter((name) => name.toLowerCase().endsWith(".mp3"))
    .sort();

  manifest[trackId] = {};

  for (const file of files) {
    const stemId = file.replace(/\.mp3$/i, "");
    const body = await readFile(path.join(sourceDir, folder, file));
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 12);
    const pathname = `stems/${trackId}/${slug(stemId)}-${hash}.mp3`;

    let url = await existingUrl(pathname);
    if (url) {
      reused++;
    } else {
      ({ url } = await put(pathname, body, {
        access: "public",
        addRandomSuffix: false,
        contentType: "audio/mpeg",
        cacheControlMaxAge: ONE_YEAR_SECONDS,
      }));
      uploaded++;
      console.log(`uploaded ${trackId}/${stemId}`);
    }

    manifest[trackId][stemId] = { url, bytes: body.length };
  }
}

await writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `\n${uploaded} uploaded, ${reused} already in the store. Wrote ${path.relative(process.cwd(), MANIFEST_PATH)}`
);
