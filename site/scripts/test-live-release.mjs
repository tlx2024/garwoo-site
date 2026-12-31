import test from 'node:test';
import assert from 'node:assert/strict';
import { liveRelease, releaseShape } from '../src/lib/live-release.mjs';

const origin = 'https://download.garwoo.com';
const mac = (version) => ({
  schema: 1, platform: 'macos', channel: 'beta', public: true, version, published_at: '2027-01-02T08:00:00Z',
  file: `Garwoo_${version}_aarch64.dmg`, size: 104857600, sha256: 'a'.repeat(64), urls: [`${origin}/macos/${version}/Garwoo_${version}_aarch64.dmg`],
  alternates: [{ file: `Garwoo_${version}_x64.dmg`, size: 157286400, sha256: 'b'.repeat(64), urls: [`${origin}/macos/${version}/Garwoo_${version}_x64.dmg`], arch: 'x64', min_os: 'macOS 12.0' }],
  arch: 'arm64', min_os: 'macOS 14.0', signature: { status: 'NotSigned' }, notes: ['A change.'],
});
const page = { platform: 'macos', shape: releaseShape(mac('0.3.0')), origin };

test('a newer release replaces version, date, size, address and checksum', () => {
  const live = liveRelease(mac('0.3.1'), page);
  assert.equal(live.version, '0.3.1');
  assert.equal(live.day, '2027-01-02');
  assert.deepEqual(live.files[1], { file: 'Garwoo_0.3.1_x64.dmg', size: '150.0 MB', sha256: 'b'.repeat(64), url: `${origin}/macos/0.3.1/Garwoo_0.3.1_x64.dmg` });
});

test('the built page stays when the manifest is not public, invalid, foreign or for another platform', () => {
  assert.equal(liveRelease({ ...mac('0.3.1'), public: false }, page), null);
  assert.equal(liveRelease({ ...mac('0.3.1'), sha256: 'x' }, page), null);
  assert.equal(liveRelease(null, page), null);
  assert.equal(liveRelease({ ...mac('0.3.1'), urls: ['https://evil.example.com/a.dmg'] }, page), null);
  assert.equal(liveRelease({ ...mac('0.3.1'), urls: [`${origin}.evil.example/a.dmg`] }, page), null);
  assert.equal(liveRelease(mac('0.3.1'), { ...page, platform: 'windows' }), null);
  assert.equal(liveRelease(mac('0.3.1'), { ...page, origin: '' }), null);
});

test('a release the page words differently waits for the next site build', () => {
  const single = mac('0.3.1');
  delete single.alternates;
  assert.equal(liveRelease(single, page), null);
  assert.equal(liveRelease({ ...mac('0.3.1'), min_os: 'macOS 15.0' }, page), null);
  const signed = { ...mac('0.3.1'), signature: { status: 'Valid', signer_subject: 'CN=Example', signer_thumbprint: 'A'.repeat(40) } };
  assert.equal(liveRelease(signed, page), null);
});
