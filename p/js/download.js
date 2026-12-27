(() => {
  const html = document.documentElement;
  const i18n = window.SiteI18n;
  const select = document.querySelector('#language-select');
  const theme = document.querySelector('#theme-select');
  select.value = i18n.getLanguage();
  select.addEventListener('change', () => i18n.setLanguage(select.value));
  theme.value = html.dataset.theme || 'system';
  theme.addEventListener('change', () => {
    if (theme.value === 'system') delete html.dataset.theme;
    else html.dataset.theme = theme.value;
    try { localStorage.setItem('sunland-download-theme', theme.value); } catch {}
  });

  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.nav-menu');
  const compact = matchMedia('(max-width: 740px)');
  const updateMenu = () => { menu.open = !compact.matches; };
  const updateHeader = () => header.classList.toggle('scrolled', scrollY > 4);
  updateMenu();
  updateHeader();
  compact.addEventListener('change', updateMenu);
  addEventListener('scroll', updateHeader, { passive: true });
  menu.addEventListener('click', event => {
    if (compact.matches && event.target.closest('a')) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.revealed = '';
        observer.unobserve(entry.target);
      }
    });
    document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
  }

  const preview = document.querySelector('.accent-preview');
  const checkedAccent = preview.querySelector(':checked');
  if (checkedAccent) preview.dataset.accent = checkedAccent.value;
  preview.addEventListener('change', event => { preview.dataset.accent = event.target.value; });

  const agent = navigator.userAgent;
  const isIPad = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const platform = /Android/i.test(agent) ? 'android' : /iPhone|iPad|iPod/i.test(agent) || isIPad ? 'ios' : 'web';
  const recommendation = document.querySelector(`[data-platform="${platform}"]`);
  recommendation.classList.add('is-recommended');
  recommendation.querySelector('.recommended').hidden = false;

  const video = document.querySelector('#brand-film');
  const play = document.querySelector('.film-play');
  const cover = document.querySelector('.film-cover');
  const filmError = document.querySelector('.film-error');
  if (video.dataset.src) {
    video.parentElement.dataset.hasFilm = '';
    if (video.poster) video.parentElement.style.backgroundImage = `url(${JSON.stringify(video.poster)})`;
    play.hidden = false;
    document.querySelector('.film-unavailable').hidden = true;
    function showFilmError() {
      video.hidden = true;
      cover.hidden = false;
      filmError.hidden = false;
      play.focus();
    }
    play.addEventListener('click', () => {
      cover.hidden = true;
      filmError.hidden = true;
      video.hidden = false;
      video.src = video.dataset.src;
      video.focus();
      video.play().catch(error => {
        if (error.name !== 'NotAllowedError') showFilmError();
      });
    });
    video.addEventListener('error', showFilmError);
  }

  const notes = document.querySelector('[data-release-description]');
  const releaseDate = document.querySelector('.release-date');
  const status = document.querySelector('.release-status');
  let manifest;
  let publishedAt;

  function renderRelease() {
    if (!manifest) return;
    const language = i18n.getLanguage();
    const locale = html.lang;
    const sizeFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    document.querySelectorAll('[data-release-size]').forEach(element => {
      const size = element.closest('[data-platform]').dataset.platform === 'android' ? manifest.apk_size : manifest.ipa_size;
      if (Number.isSafeInteger(size) && size > 0) {
        element.textContent = `· ${sizeFormat.format(size / 1_000_000)} MB`;
        element.hidden = false;
      }
    });

    const description = typeof manifest.desc === 'string' ? manifest.desc.trim() : '';
    if (description) {
      const sections = new Map([...description.matchAll(/^##[ \t]+(中文|English|日本語)[ \t]*\r?\n([\s\S]*?)(?=^##[ \t]|$(?![\s\S]))/gm)]
        .map(([, title, content]) => [title, content.trim()]));
      const requested = { zh: '中文', 'zh-Hant': '中文', ja: '日本語' }[language] || 'English';
      const selected = sections.has(requested) ? requested : sections.keys().next().value;
      const content = sections.get(selected) || description;
      notes.lang = { 中文: 'zh-Hans', English: 'en', 日本語: 'ja' }[selected] || locale;
      notes.replaceChildren();
      let list;
      for (const line of content.split('\n').map(line => line.trim()).filter(Boolean)) {
        const bullet = /^[-*]\s/.test(line);
        if (bullet || !sections.size) {
          if (!list) {
            list = document.createElement('ul');
            notes.append(list);
          }
          const item = document.createElement('li');
          const text = bullet ? line.slice(2).trim() : line;
          item.textContent = sections.size ? text : i18n.translate(text);
          list.append(item);
        } else {
          list = null;
          const paragraph = document.createElement('p');
          paragraph.textContent = line;
          notes.append(paragraph);
        }
      }
      notes.hidden = false;
    }
    if (publishedAt) {
      const time = releaseDate.querySelector('time');
      time.dateTime = publishedAt.toISOString();
      time.textContent = new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(publishedAt);
      releaseDate.hidden = false;
    }
  }

  function downloadUrl(value) {
    if (typeof value !== 'string') return null;
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) ? url : null;
    } catch { return null; }
  }

  async function loadPublishedDate(version) {
    try {
      const response = await fetch('p/product/release-date.json', { signal: AbortSignal.timeout?.(2500) });
      if (response.ok) {
        const release = await response.json();
        const date = new Date(release.publishedAt);
        if (release.version === version && Number.isFinite(date.valueOf())) {
          publishedAt = date;
          renderRelease();
          return;
        }
      }
    } catch {}

    try {
      const response = await fetch('https://api.github.com/repos/ikun-1145/xixi/commits?sha=main&path=update.json&per_page=10', {
        signal: AbortSignal.timeout?.(4500), referrerPolicy: 'no-referrer',
      });
      if (!response.ok) return;
      const history = await response.json();
      const release = history.find(entry => entry.commit?.message?.split('\n')[0] === `chore: update app release ${version}`);
      const date = new Date(release?.commit?.committer?.date);
      if (Number.isFinite(date.valueOf())) {
        publishedAt = date;
        renderRelease();
      }
    } catch {}
  }

  async function loadRelease() {
    try {
      const response = await fetch('update.json', { cache: 'no-store', signal: AbortSignal.timeout?.(8000) });
      if (!response.ok) throw new Error('release unavailable');
      const data = await response.json();
      if (typeof data.version !== 'string' || !/^\d+(?:\.\d+)+$/.test(data.version) || !Number.isSafeInteger(data.build)) {
        throw new Error('invalid release version');
      }
      const version = `${data.version}+${data.build}`;
      const urls = { android: downloadUrl(data.url), ios: downloadUrl(data.ipaUrl) };
      document.querySelectorAll('[data-download-button]').forEach(button => {
        const platform = button.dataset.downloadButton;
        const url = urls[platform];
        if (!url) return;
        const ipaVersion = platform === 'ios' && url.searchParams.get('v');
        const labelVersion = ipaVersion && /^\d+(?:\.\d+)+\+\d+$/.test(ipaVersion) ? ipaVersion : version;
        button.closest('[data-platform]').querySelector('[data-release-version]').textContent = `${platform === 'android' ? 'APK' : 'IPA'} · v${labelVersion}`;
        button.href = url.href;
        button.removeAttribute('aria-disabled');
      });
      manifest = data;
      renderRelease();
      status.hidden = Boolean(urls.android && urls.ios);
      void loadPublishedDate(version);
    } catch {
      status.hidden = false;
    }
  }

  addEventListener('site-language-change', () => {
    select.value = i18n.getLanguage();
    renderRelease();
  });
  void loadRelease();
})();
