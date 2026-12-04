import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = readFileSync(new URL('../gift/yong2027.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../gift/yong2027-assets/keepsake.js', import.meta.url), 'utf8');
const midnight = Date.UTC(2026, 11, 31, 16);

test('北京时间零点切换成常驻祝福，只庆祝加载后跨过的零点', () => {
  for (const openBeforeMidnight of [true, false]) {
    const dom = new JSDOM(html, {
      url: 'https://sunland.dev/gift/yong2027#preview-only',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const { window } = dom;
    try {
      let now = midnight + (openBeforeMidnight ? -1000 : 1000);
      let update;
      let animations = 0;
      window.Date.now = () => now;
      window.setTimeout = (callback) => { update = callback; };
      window.matchMedia = () => ({ matches: false });
      window.Element.prototype.animate = () => { animations++; return {}; };
      window.eval(script);

      const document = window.document;
      const digits = document.getElementById('clock-digits');
      const title = document.querySelector('#clock-title');
      if (openBeforeMidnight) {
        assert.equal(title.textContent, '距新年还有');
        assert.equal(digits.hidden, false);
        assert.equal(digits.textContent.replace(/\s+/g, ' '), '0 天 00 时 00 分 01 秒');
        now = midnight;
        update();
      }

      assert.equal(title.textContent, '2027，新年快乐！');
      assert.equal(digits.hidden, true);
      assert.equal(document.getElementById('clock-zone').hidden, true);
      const firstAnimationCount = animations;
      assert.equal(firstAnimationCount > 0, openBeforeMidnight);
      document.dispatchEvent(new window.Event('visibilitychange'));
      assert.equal(animations, firstAnimationCount);
      assert.deepEqual(Array.from(document.links, (link) => link.href), [
        'https://sunland.dev/download', 'https://sunland.dev/download',
      ]);
      assert.ok(!document.body.textContent.includes('preview-only'));
    } finally {
      window.close();
    }
  }
});
