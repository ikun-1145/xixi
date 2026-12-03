import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const projectRequire = createRequire(new URL('../package.json', import.meta.url));
const { JSDOM } = projectRequire('jsdom');
const createDOMPurify = projectRequire('dompurify');
const markedEntry = projectRequire.resolve('marked');
const { marked } = await import(pathToFileURL(markedEntry).href);
const safeMarkdownSource = fs.readFileSync(new URL('../ai/safe-markdown.js', import.meta.url), 'utf8');
const safeMarkdownModuleUrl = `data:text/javascript;base64,${Buffer.from(safeMarkdownSource).toString('base64')}`;
const { renderSafeMarkdown } = await import(safeMarkdownModuleUrl);

const aiApp = fs.readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');

function createPage() {
  const dom = new JSDOM('<!doctype html><div id="target"></div>', {
    url: 'https://sunland.example/ai.html',
  });

  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.NodeFilter = dom.window.NodeFilter;
  dom.window.marked = marked;
  dom.window.DOMPurify = createDOMPurify(dom.window);

  return {
    dom,
    target: dom.window.document.getElementById('target'),
  };
}

test('keeps long Markdown prose in text nodes without per-character animation', () => {
  const { target } = createPage();
  const prose = 'Plain text stays selectable. '.repeat(100);

  renderSafeMarkdown(target, `${prose}**important**`, { animateText: true });

  const paragraph = target.querySelector('p');
  assert.equal(paragraph.firstChild.nodeType, 3);
  assert.equal(paragraph.firstChild.data, prose);
  assert.equal(paragraph.querySelector('strong').textContent, 'important');
  assert.equal(target.querySelector('span'), null);
  assert.equal(target.classList.contains('typing'), false);
});

test('removes img onerror payloads', () => {
  const { dom, target } = createPage();

  renderSafeMarkdown(target, '<img src=x onerror="window.__xss = true">');

  assert.equal(target.querySelector('img'), null);
  assert.equal(target.querySelector('[onerror]'), null);
  assert.equal(dom.window.__xss, undefined);
});

test('removes script tags and their executable surface', () => {
  const { dom, target } = createPage();

  renderSafeMarkdown(target, '<script>window.__xss = true</script>安全文本');

  assert.equal(target.querySelector('script'), null);
  assert.doesNotMatch(target.innerHTML, /<script/i);
  assert.equal(dom.window.__xss, undefined);
  assert.match(target.textContent, /安全文本/);
});

test('removes javascript URLs while retaining link text', () => {
  const { target } = createPage();

  renderSafeMarkdown(target, '[危险链接](javascript:alert(1))');

  const link = target.querySelector('a');
  assert.ok(link);
  assert.equal(link.textContent, '危险链接');
  assert.equal(link.hasAttribute('href'), false);
  assert.doesNotMatch(target.innerHTML, /javascript:/i);
});

test('removes SVG and MathML executable content', () => {
  const { dom, target } = createPage();

  renderSafeMarkdown(
    target,
    '<svg onload="window.__svgXss = true"><script>window.__svgXss = true</script></svg>' +
      '<math><mtext onclick="window.__mathXss = true">x</mtext></math>',
  );

  assert.equal(target.querySelector('svg'), null);
  assert.equal(target.querySelector('math'), null);
  assert.equal(target.querySelector('[onload], [onclick]'), null);
  assert.equal(dom.window.__svgXss, undefined);
  assert.equal(dom.window.__mathXss, undefined);
});

test('removes embedded documents, plugins, and event handler attributes', () => {
  const { target } = createPage();

  renderSafeMarkdown(
    target,
    '<iframe src="https://example.org"></iframe>' +
      '<object data="https://example.org/payload"></object>' +
      '<embed src="https://example.org/payload">' +
      '<a href="https://example.org" onclick="alert(1)">安全链接</a>',
  );

  assert.equal(target.querySelector('iframe, object, embed'), null);
  assert.equal(target.querySelector('a, [onclick]'), null);
  assert.match(target.textContent, /安全链接/);
});

test('sanitizes malicious assistant content again after history reload', () => {
  const firstPage = createPage();
  const storedConversation = JSON.stringify({
    id: 42,
    history: [
      { role: 'system', content: 'system' },
      {
        role: 'assistant',
        content: '<img src=x onerror="window.__historyXss = true"><svg onload="window.__historyXss = true"></svg>已恢复',
      },
    ],
  });
  firstPage.dom.window.localStorage.setItem('conversation', storedConversation);

  const restoredRaw = firstPage.dom.window.localStorage.getItem('conversation');
  const secondPage = createPage();
  secondPage.dom.window.localStorage.setItem('conversation', restoredRaw);
  const restored = JSON.parse(secondPage.dom.window.localStorage.getItem('conversation'));

  renderSafeMarkdown(secondPage.target, restored.history[1].content);

  assert.equal(secondPage.target.querySelector('img, svg'), null);
  assert.equal(secondPage.target.querySelector('[onerror], [onload]'), null);
  assert.equal(secondPage.dom.window.__historyXss, undefined);
  assert.match(secondPage.target.textContent, /已恢复/);
});

test('preserves ordinary Markdown and hardens external links', () => {
  const { target } = createPage();

  renderSafeMarkdown(
    target,
    '**加粗** *斜体*\n\n- 第一项\n- 第二项\n\n```js\nconst answer = 42;\n```\n\n[安全链接](https://example.org/docs)',
  );

  assert.equal(target.querySelector('strong')?.textContent, '加粗');
  assert.equal(target.querySelector('em')?.textContent, '斜体');
  assert.equal(target.querySelectorAll('ul li').length, 2);
  assert.match(target.querySelector('pre code')?.textContent || '', /const answer = 42/);

  const link = target.querySelector('a');
  assert.equal(link?.getAttribute('href'), 'https://example.org/docs');
  assert.equal(link?.getAttribute('target'), '_blank');
  assert.equal(link?.getAttribute('rel'), 'noopener noreferrer');
});

test('fails closed to plain text if the sanitizer is unavailable', () => {
  const { dom, target } = createPage();
  delete dom.window.DOMPurify;

  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    renderSafeMarkdown(target, '<img src=x onerror=alert(1)>**文本**');
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(target.children.length, 0);
  assert.equal(target.textContent, '<img src=x onerror=alert(1)>**文本**');
});

test('keeps unfinished code visible and resolves only structured sources', () => {
  const { target } = createPage();
  const activity = [{type: 'search_result', source: {id: 1, site: 'Node.js', url: 'https://nodejs.org/learn'}}];
  const markdown = '[1](sunland-source:1) [2](sunland-source:2)\n\n```js\nconst value = 42;';
  renderSafeMarkdown(target, markdown, {activity, streaming: true});
  assert.equal(target.querySelector('pre code').textContent.trimEnd(), 'const value = 42;');
  assert.equal(target.querySelectorAll('a[href]').length, 1);
  assert.equal(target.querySelector('.markdown-sources'), null);

  renderSafeMarkdown(target, `${markdown}\n\`\`\``, {activity});
  assert.equal(target.querySelector('.markdown-code-toolbar span').textContent, 'js');
  assert.equal(target.querySelector('.markdown-sources a').href, 'https://nodejs.org/learn');
});

test('loads only safe Markdown images without cross-origin credentials or referrers', () => {
  const { target } = createPage();
  renderSafeMarkdown(target, '![logo](https://example.org/logo.png) ![私有](/private.png) ![非法](data:image/png;base64,AA)');
  const images = target.querySelectorAll('img');
  assert.equal(images.length, 1);
  assert.equal(images[0].src, 'https://example.org/logo.png');
  assert.equal(images[0].crossOrigin, 'anonymous');
  assert.equal(images[0].referrerPolicy, 'no-referrer');
  assert.match(target.textContent, /私有.*非法/);
});

test('a completed code block is highlighted when the deferred library loads', () => {
  const { dom, target } = createPage();
  const script = dom.window.document.createElement('script');
  script.id = 'ai-highlight-dart';
  dom.window.document.head.append(script);
  renderSafeMarkdown(target, '```dart\nfinal value = 42;\n```');
  const code = target.querySelector('code');
  dom.window.hljs = {
    getLanguage: language => language === 'dart',
    highlightElement(element) { element.classList.add('hljs'); },
  };
  script.dispatchEvent(new dom.window.Event('load'));
  assert.equal(code.classList.contains('hljs'), true);
  assert.equal(code.textContent, 'final value = 42;\n');
});

test('all dynamic AI and history Markdown paths use the shared renderer', () => {
  assert.doesNotMatch(aiApp, /marked\.parse/);
  assert.match(aiApp, /renderHistory\.filter\(message => message\.role !== "system"\)[\s\S]*?addMessage\(m\.content/);
  assert.match(aiApp, /renderRequestMarkdown\(requestContext, requestContext\.bubble, text/);
  assert.match(aiApp, /renderSafeMarkdown\(view\.content, reasoningContent\)/);
  assert.match(aiApp, /renderSafeMarkdown\(contentTarget, fullText, [^\n]*streaming: true/);
  assert.match(aiApp, /options\.thinking === true/);
  assert.doesNotMatch(aiApp, /reasoningDiv\.style\.cssText/);
  assert.doesNotMatch(aiApp, /title\.replace\([^\n]+<mark/);
  assert.doesNotMatch(aiApp, /wrapper\.innerHTML = text/);
});
