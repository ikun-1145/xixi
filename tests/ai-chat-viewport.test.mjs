import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
const visibleChatItems = runInNewContext(
  source.slice(source.indexOf('function visibleChatItems('), source.indexOf('function clearChatMotion(')) + '\nvisibleChatItems',
);

test('chat transition selects intersecting rows without measuring all preceding messages', () => {
  let reads = 0;
  let y = 0;
  const rows = Array.from({ length: 10000 }, (_, id) => {
    const top = y;
    const height = 40 + id % 90;
    y += height + 18;
    return { id, top, bottom: top + height, getBoundingClientRect() {
      reads++;
      return { top, bottom: top + height, height };
    } };
  });
  for (const top of [0, rows[5123].bottom, rows[7777].top - 600, y - 600, y]) {
    reads = 0;
    const visible = visibleChatItems(rows, { top, bottom: top + 600 });
    const expected = rows.filter(row => row.top < top + 600 && row.bottom > top);
    assert.deepEqual(Array.from(visible, row => row.element.id), expected.map(row => row.id));
    assert.ok(reads <= 40, `measured ${reads} rows`);
  }
});

test('back-to-bottom only changes state at the threshold, including resize without scrolling', () => {
  const chat = { scrollHeight: 1000, scrollTop: 250, clientHeight: 600, addEventListener(_, fn) { this.scroll = fn; } };
  let changes = 0;
  let resize;
  const button = { tabIndex: -1, style: new Proxy({}, { set(target, key, value) {
    changes++;
    target[key] = value;
    return true;
  } }) };
  const observed = [];
  const chatInner = { childElementCount: 1 };
  runInNewContext(source.slice(source.indexOf('const scrollBtn = document.getElementById("scrollBottomBtn")'), source.indexOf('// 前台低频同步')), {
    chat, chatInner, document: { getElementById: () => button },
    ResizeObserver: class {
      constructor(fn) { resize = fn; }
      observe(element) { observed.push(element); }
    },
  });
  chat.scroll();
  assert.equal(button.tabIndex, -1);
  for (let i = 0; i < 200; i++) {
    chat.scrollTop--;
    chat.scroll();
  }
  assert.equal(button.tabIndex, 0);
  assert.equal(button.style.pointerEvents, 'auto');
  assert.equal(changes, 3);
  assert.deepEqual(observed, [chat, chatInner]);
  chat.clientHeight = 810;
  resize();
  assert.equal(button.tabIndex, -1);
  chat.scrollHeight += 200;
  resize();
  assert.equal(button.tabIndex, 0);
  chatInner.childElementCount = 0;
  resize();
  assert.equal(button.tabIndex, -1);
  assert.equal(button.style.pointerEvents, 'none');
});
