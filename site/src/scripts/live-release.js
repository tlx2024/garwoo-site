// Keeps the download page on the current release between site builds. Failure leaves the built page.
import { liveRelease } from '../lib/live-release.mjs';

for (const marker of document.querySelectorAll('[data-release-source]')) {
  const { releaseSource, platform, shape, origin } = marker.dataset;
  fetch(releaseSource, { cache: 'no-cache' })
    .then((response) => (response.ok ? response.json() : null))
    .then((manifest) => {
      const live = manifest && liveRelease(manifest, { platform, shape, origin });
      if (!live) return;
      for (const node of document.querySelectorAll(`[data-live^="${platform}."]`)) {
        const [, field, index] = node.dataset.live.split('.');
        const value = index === undefined ? live[field] : live.files[Number(index)]?.[field];
        if (!value) continue;
        if (field === 'url') node.href = value;
        else node.textContent = value;
      }
    })
    .catch(() => {});
}
