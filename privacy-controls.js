(() => {
  'use strict';
  const id = 'G-HBB9DMR437';
  const storeKey = 'fuxin.analytics-choice.v1';
  const optOut = 'ga-disable-' + id;
  const isPolicy = location.pathname === '/privacy.html';
  const valid = value => value === 'allow' || value === 'decline' ? value : null;
  function saved() {
    try { return valid(localStorage.getItem(storeKey)); } catch { return null; }
  }
  let choice = saved();
  let started = false;
  const english = /^\/en(?:-|\.html)/.test(location.pathname) ||
    /^en\b/i.test(document.documentElement.lang) || (isPolicy && location.hash === '#english');
  const words = english ? {
    heading: 'Analytics cookies', desc: 'Analytics is on by default to help us see which guides people read. You can turn it off.',
    allow: 'Agree', decline: 'Decline', settings: 'Cookie settings', allowed: 'Analytics stays on.',
    declined: 'Analytics is off.', privacy: 'Privacy Policy',
  } : {
    heading: '分析用 Cookie', desc: '本站預設開啟分析，幫助福心了解哪些文章有人閱讀。你可以關閉。',
    allow: '同意', decline: '不同意', settings: 'Cookie 設定', allowed: '分析維持開啟。',
    declined: '已關閉分析。', privacy: '隱私權政策',
  };

  function clearCookies() {
    const domains = [null, location.hostname, 'fuxincare.com.tw'];
    document.cookie.split(';').map(s => s.split('=')[0].trim())
      .filter(s => s === '_ga' || /^_ga_[A-Z0-9_]+$/i.test(s))
      .forEach(name => domains.forEach(domain => {
        document.cookie = name + '=; Max-Age=0; Path=/' + (domain ? '; Domain=' + domain : '');
      }));
  }
  function pageUrl() {
    const url = new URL(location.href);
    const kept = new URLSearchParams();
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term']) {
      const value = url.searchParams.get(key);
      if (value && /^[a-z\d_.-]{1,80}$/i.test(value)) kept.set(key, value);
    }
    return url.origin + url.pathname + (kept.size ? '?' + kept.toString() : '');
  }
  function referrerUrl() {
    if (!document.referrer) return '';
    try { return new URL(document.referrer).origin + '/'; } catch { return ''; }
  }
  function apply() {
    const declined = choice === 'decline';
    window[optOut] = declined;
    if (declined) {
      clearCookies();
      return;
    }
    if (started || isPolicy) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    const tag = function () { window.dataLayer.push(arguments); };
    tag('js', new Date());
    tag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: pageUrl(),
      page_referrer: referrerUrl(),
    });
    const loader = document.createElement('script');
    loader.async = true;
    loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(loader);
  }
  apply();

  function setup() {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const group = footer.querySelector('[data-fuxin-privacy]');
    if (!group) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fx-cookie-link';
    button.textContent = words.settings;
    button.setAttribute('aria-controls', 'fx-cookie-box');
    group.append(' · ', button);

    const panel = document.createElement('section');
    panel.id = 'fx-cookie-box';
    panel.className = 'fx-cookie-box';
    panel.setAttribute('aria-label', words.heading);
    const text = document.createElement('p');
    const privacy = document.createElement('a');
    privacy.href = '/privacy.html' + (english ? '#english' : '');
    privacy.textContent = words.privacy;
    text.append(words.desc + ' ', privacy);
    const actions = document.createElement('div');
    actions.className = 'fx-cookie-actions';
    const status = document.createElement('span');
    status.className = 'fx-cookie-status';
    status.setAttribute('role','status');
    group.append(status);
    function paint(open) {
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    }
    for (const [value, title] of [['allow', words.allow], ['decline', words.decline]]) {
      const control = document.createElement('button');
      control.type = 'button';
      control.textContent = title;
      control.addEventListener('click', () => {
        choice = value;
        try { localStorage.setItem(storeKey, value); } catch {}
        apply();
        paint(false);
        button.focus({preventScroll:true});
        status.textContent = choice === 'allow' ? words.allowed : words.declined;
      });
      actions.append(control);
    }
    panel.append(text, actions);
    group.parentNode.insertBefore(panel, group.nextSibling);
    paint(!choice && !isPolicy);
    button.addEventListener('click', () => {
      paint(panel.hidden);
    });
    window.addEventListener('storage', event => {
      if (event.key !== storeKey && event.key !== null) return;
      choice = saved();
      apply();
      paint(!choice && !isPolicy);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup, {once:true});
  else setup();
})();
