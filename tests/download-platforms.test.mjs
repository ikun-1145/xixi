import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const read = path => fs.readFileSync(new URL(`../${path}`, import.meta.url));
const page = read('download.html').toString();
const currentRelease = JSON.parse(read('update.json'));
const verifiedDate = JSON.parse(read('p/product/release-date.json'));

async function checkPage(check, manifest = currentRelease) {
  const dom = new JSDOM(page, { url: 'https://sunland.dev/download', runScripts: 'outside-only' });
  try {
    const { window } = dom;
    window.localStorage.setItem('lang', 'en');
    window.matchMedia = () => ({ matches: false, addEventListener() {} });
    window.fetch = async (url, options) => {
      if (url === 'p/product/release-date.json') return { ok: true, json: async () => verifiedDate };
      if (url.startsWith('https://api.github.com/')) return { ok: false };
      assert.equal(url, 'update.json');
      assert.equal(options.cache, 'no-store');
      return { ok: Boolean(manifest), json: async () => manifest };
    };
    for (const file of ['site-i18n-extra', 'download-copy', 'site-i18n', 'download']) {
      window.eval(read(`p/js/${file}.js`).toString());
    }
    await new Promise(resolve => setImmediate(resolve));
    await check(window.document, window.SiteI18n);
  } finally {
    dom.window.close();
  }
}

test('formal manifest contains verified versioned APK and unsigned IPA packages', () => {
  assert.match(currentRelease.version, /^\d+(?:\.\d+)+$/);
  assert.ok(Number.isSafeInteger(currentRelease.build));
  assert.equal(currentRelease.url, currentRelease.apk_url);
  for (const [value, extension] of [[currentRelease.url, 'apk'], [currentRelease.ipaUrl, 'ipa']]) {
    const url = new URL(value);
    assert.equal(url.protocol, 'https:');
    assert.equal(url.pathname, `/v1/download/${extension}`);
    assert.match(url.searchParams.get('v'), /^\d+(?:\.\d+)+\+\d+$/);
    assert.match(currentRelease[`${extension}_sha256`], /^[a-f0-9]{64}$/);
    assert.ok(currentRelease[`${extension}_size`] > 0);
  }
  assert.equal(currentRelease.ipa_unsigned, true);
});

test('downloads show independent versions, sizes, and localized release notes', async () => {
  const manifest = { ...currentRelease, ipaUrl: 'https://api.sunland.dev/v1/download/ipa?v=1.5.2%2B42',
    desc: '## 中文\n- 改善登录恢复\n## English\n- Improved login recovery\n## 日本語\n- ログインの復元を改善しました' };
  await checkPage((document, i18n) => {
    for (const [platform, url, label] of [['android', manifest.url, 'APK'], ['ios', manifest.ipaUrl, 'IPA']]) {
      const button = document.querySelector(`[data-download-button="${platform}"]`);
      assert.equal(button.href, url);
      assert.equal(button.hasAttribute('aria-disabled'), false);
      const card = button.closest('[data-platform]');
      assert.equal(card.querySelector('[data-release-version]').textContent, `${label} · v${new URL(url).searchParams.get('v')}`);
      assert.match(card.querySelector('[data-release-size]').textContent, /MB/);
    }
    const notes = document.querySelector('[data-release-description]');
    assert.equal(notes.lang, 'en');
    assert.equal(notes.querySelector('li').textContent, 'Improved login recovery');
    i18n.setLanguage('ja');
    assert.equal(notes.lang, 'ja');
    assert.equal(document.querySelector('#language-select').value, 'ja');
    assert.match(notes.querySelector('li').textContent, /\p{Script=Hiragana}/u);
  }, manifest);
});

test('plain release descriptions render as text without requiring markdown lists', async () => {
  const desc = 'Release with <literal> text.';
  await checkPage(document => {
    const notes = document.querySelector('[data-release-description]');
    assert.equal(notes.hidden, false);
    assert.equal(notes.querySelector('p').textContent, desc);
    assert.equal(notes.querySelector('literal'), null);
  }, { ...currentRelease, desc });
});

test('failure is isolated from healthy platform links and the Web entry', async () => {
  await checkPage(document => {
    assert.ok(document.querySelector('[data-download-button="android"]').hasAttribute('href'));
    assert.equal(document.querySelector('[data-download-button="ios"]').hasAttribute('href'), false);
    assert.equal(document.querySelector('.release-status').hidden, false);
    assert.equal(document.querySelector('[data-platform="web"] a').getAttribute('href'), 'ai.html');
  }, { ...currentRelease, ipaUrl: 'javascript:void(0)' });
  await checkPage(document => {
    assert.equal(document.querySelector('[data-download-button][href]'), null);
    assert.equal(document.querySelector('.release-status').hidden, false);
  }, null);
});

test('shows the verified date only for its matching release version', async () => {
  const [version, build] = verifiedDate.version.split('+');
  const matching = { ...currentRelease, version, build: Number(build) };
  await checkPage(document => {
    assert.equal(document.querySelector('.release-date').hidden, false);
    assert.equal(document.querySelector('.release-date time').dateTime, new Date(verifiedDate.publishedAt).toISOString());
  }, matching);
  await checkPage(document => {
    assert.equal(document.querySelector('.release-date').hidden, true);
  }, { ...matching, build: matching.build + 1 });
});

test('iOS keeps signing guidance and its separate playable installation video', async () => {
  await checkPage((document, i18n) => {
    const ios = document.querySelector('[data-platform="ios"]');
    assert.match(ios.textContent, /unsigned IPA/i);
    assert.match(ios.textContent, /back up|backup/i);
    i18n.setLanguage('ja');
    assert.match(ios.textContent, /未署名 IPA/);
    const guide = ios.querySelector('.install-guide-link');
    assert.equal(guide.getAttribute('href'), 'p/video/ipa-install-guide.mp4');
    assert.equal(guide.rel, 'noopener');
    assert.equal(read('p/video/ipa-install-guide.mp4').subarray(4, 8).toString('ascii'), 'ftyp');
  });
});

test('the official video is only loaded after interaction', async () => {
  await checkPage(document => {
    const video = document.querySelector('#brand-film');
    const button = document.querySelector('.film-play');
    const path = 'p/video/sunland-next-stop-1080p.mp4';
    assert.equal(video.preload, 'none');
    assert.equal(video.getAttribute('src'), null);
    assert.equal(video.querySelector('source'), null);
    assert.ok(video.hasAttribute('playsinline'));
    assert.equal(video.getAttribute('poster'), 'p/video/sunland-next-stop-poster.webp');
    assert.equal(button.hidden, false);
    assert.equal(document.querySelector('.film-unavailable').hidden, true);
    assert.equal(read(path).subarray(4, 8).toString('ascii'), 'ftyp');
    video.play = async () => {};
    button.click();
    assert.equal(video.getAttribute('src'), path);
    assert.equal(video.hidden, false);
  });
});
