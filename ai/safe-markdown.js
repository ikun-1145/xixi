const ALLOWED_MARKDOWN_TAGS = [
  "a", "blockquote", "br", "code", "del", "em", "h1", "h2", "h3",
  "h4", "h5", "h6", "hr", "img", "li", "ol", "p", "pre", "s", "span", "strong",
  "table", "tbody", "td", "th", "thead", "tr", "ul",
];

const ALLOWED_MARKDOWN_ATTRIBUTES = [
  "align", "alt", "class", "colspan", "data-markdown-image", "href", "rowspan", "start", "title",
];

const FORBIDDEN_EXECUTABLE_TAGS = [
  "base", "button", "canvas", "embed", "form", "iframe", "input", "link",
  "math", "meta", "object", "script", "select", "style", "svg", "textarea",
];

function getRendererDependencies() {
  const markdownParser = window.marked;
  const sanitizer = window.DOMPurify;

  if (!markdownParser?.parse || !sanitizer?.sanitize) {
    console.error("安全 Markdown 渲染器未能初始化，已降级为纯文本显示");
    return null;
  }

  return { markdownParser, sanitizer };
}

function isSafeLink(href) {
  if (!href) return false;

  try {
    const url = new URL(href, window.location.href);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function externalImageUrl(href) {
  try {
    const url = new URL(href);
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== window.location.origin &&
        !url.username && !url.password) return url.href;
  } catch {}
  return '';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => (
    {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]
  ));
}

function webSources(activity) {
  const sources = new Map();
  for (const frame of Array.isArray(activity) ? activity : []) {
    const source = frame?.source;
    if (frame?.type !== 'search_result' || !Number.isInteger(source?.id) || !isSafeLink(source.url)) continue;
    if (/^https?:\/\//i.test(source.url)) sources.set(`sunland-source:${source.id}`, source);
  }
  return sources;
}

function decorateMarkdown(fragment, {streaming, translate}) {
  for (const image of fragment.querySelectorAll('img')) {
    const url = externalImageUrl(image.getAttribute('data-markdown-image'));
    image.removeAttribute('data-markdown-image');
    if (!url) {
      image.replaceWith(document.createTextNode(image.alt));
      continue;
    }
    image.crossOrigin = 'anonymous';
    image.referrerPolicy = 'no-referrer';
    image.loading = 'lazy';
    image.src = url;
  }
  for (const code of fragment.querySelectorAll('pre > code')) {
    const raw = code.textContent;
    const language = [...code.classList].find(name => name.startsWith('language-'))?.slice(9);
    if (!streaming && raw.length <= 20000 && language) {
      const highlight = () => {
        if (!window.hljs?.getLanguage(language)) return;
        try { window.hljs.highlightElement(code); } catch { code.textContent = raw; }
      };
      if (window.hljs?.getLanguage(language)) highlight();
      else {
        const ready = language === 'dart' ? window.aiHighlightDartReady : window.aiHighlightReady;
        ready?.then(() => {
          if (code.isConnected) highlight();
        });
      }
    }
    const pre = code.parentNode;
    const block = document.createElement('div');
    block.className = 'markdown-code-block';
    const toolbar = document.createElement('div');
    toolbar.className = 'markdown-code-toolbar';
    const label = document.createElement('span');
    label.textContent = language || translate('代码');
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = translate('复制');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(raw);
        copy.textContent = translate('已复制 ✓');
        setTimeout(() => { copy.textContent = translate('复制'); }, 1500);
      } catch {
        copy.textContent = translate('复制失败');
      }
    };
    pre.replaceWith(block);
    toolbar.append(label, copy);
    block.append(toolbar, pre);
  }
}

function hardenLinks(root) {
  root.querySelectorAll("a").forEach(link => {
    const href = link.getAttribute("href") || "";
    if (!isSafeLink(href)) {
      link.removeAttribute("href");
      link.removeAttribute("target");
      link.removeAttribute("rel");
      return;
    }

    link.setAttribute("rel", "noopener noreferrer");

    const url = new URL(href, window.location.href);
    if (["http:", "https:"].includes(url.protocol) && url.origin !== window.location.origin) {
      link.setAttribute("target", "_blank");
    } else {
      link.removeAttribute("target");
    }
  });
}

/**
 * 所有 AI Markdown（实时流、完整回复与历史恢复）都必须经过此入口。
 * 依赖缺失时安全失败为纯文本，绝不回退到未经清洗的 innerHTML。
 */
export function renderSafeMarkdown(target, markdown, {activity, streaming = false, translate = value => value, allowImages = true} = {}) {
  if (!target) return { animated: false, sanitized: false };

  const source = String(markdown ?? "");
  const dependencies = getRendererDependencies();
  target.classList.remove("typing");

  if (!dependencies) {
    target.textContent = source;
    return { animated: false, sanitized: false };
  }

  let parsed;
  let fragment;
  const sources = webSources(activity);
  try {
    const renderer = new dependencies.markdownParser.Renderer();
    const renderLink = renderer.link.bind(renderer);
    renderer.html = ({text}) => escapeHtml(text);
    renderer.checkbox = ({checked}) => checked ? '[x] ' : '[ ] ';
    renderer.link = token => {
      if (!token.href.startsWith('sunland-source:')) return renderLink(token);
      const reference = sources.get(token.href);
      return reference ? renderLink({...token, href: reference.url}) : renderer.parser.parseInline(token.tokens);
    };
    renderer.image = ({href, text}) => {
      const url = allowImages ? externalImageUrl(href) : '';
      const alt = escapeHtml(text);
      return url ? `<img data-markdown-image="${escapeHtml(url)}" alt="${alt}">` : alt;
    };
    parsed = dependencies.markdownParser.parse(source, {renderer, gfm: true});
    if (typeof parsed !== "string") throw new TypeError("Markdown parser returned a non-string value");

    fragment = dependencies.sanitizer.sanitize(parsed, {
      ALLOWED_TAGS: ALLOWED_MARKDOWN_TAGS,
      ALLOWED_ATTR: ALLOWED_MARKDOWN_ATTRIBUTES,
      ALLOW_ARIA_ATTR: false,
      ALLOW_DATA_ATTR: false,
      FORBID_TAGS: FORBIDDEN_EXECUTABLE_TAGS,
      FORBID_ATTR: ["style", "src", "srcset", "xlink:href"],
      RETURN_DOM_FRAGMENT: true,
      SANITIZE_DOM: true,
    });
    hardenLinks(fragment);
    decorateMarkdown(fragment, {streaming, translate});
  } catch (error) {
    console.error("安全 Markdown 渲染失败，已降级为纯文本显示", error);
    target.textContent = source;
    return { animated: false, sanitized: false };
  }

  if (sources.size && !streaming) {
    const footer = document.createElement('div');
    footer.className = 'markdown-sources';
    for (const {id, title, site, url} of sources.values()) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = `[${id}] ${site || title || new URL(url).hostname}`;
      footer.append(link);
    }
    fragment.append(footer);
  }
  target.replaceChildren(fragment);

  return { animated: false, sanitized: true };
}
