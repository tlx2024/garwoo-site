// The download page is built with the manifests of that day. When a newer release is published the
// page reads /releases/<platform>.json again and swaps version, date, size, address and checksum.
// Anything the page words for itself (signing notice, system requirements, which files exist) stays
// as built, so a manifest that differs there is left to the next site build.
import { manifestProblems } from './manifest.mjs';

export const releaseFiles = (m) => [m, ...(m.alternates ?? [])];

/** What the page's wording depends on. */
export function releaseShape(m) {
  const files = releaseFiles(m).map((f) => [f.file.split('.').pop(), f.arch ?? '', f.min_os ?? ''].join(':'));
  return [m.channel, m.signature?.status ?? '', m.cert_sha256 ?? '', m.min_os_sdk ?? '', ...files].join('|');
}

export const megabytes = (n) => `${(n / 1048576).toFixed(1)} MB`;

/** Values for the page, or null when the manifest must not or cannot be shown on it. */
export function liveRelease(manifest, { platform, shape, origin }) {
  if (!origin || manifestProblems(manifest).length) return null;
  if (manifest.platform !== platform || manifest.public !== true || releaseShape(manifest) !== shape) return null;
  const files = releaseFiles(manifest);
  if (files.some((f) => !f.urls[0].startsWith(`${origin}/`))) return null;
  return {
    version: manifest.version,
    day: manifest.published_at.slice(0, 10),
    files: files.map((f) => ({ file: f.file, size: megabytes(f.size), sha256: f.sha256, url: f.urls[0] })),
  };
}
