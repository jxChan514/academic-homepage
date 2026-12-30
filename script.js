(() => {
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const menu = $('.menu-toggle');
  const nav = $('#navigation');
  const lang = $('.language');
  const englishTitle = document.title;
  const previews = [...document.querySelectorAll('.paper-cover img')].map(img => ({ img, en: img.alt, zh: img.dataset.zh }));
  const isChinese = () => root.lang === 'zh-CN';
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(a => $(a.hash));
  root.classList.add('js');
  [menu, lang].forEach(el => { el.hidden = false; });

  function setLanguage(zh) {
    root.lang = zh ? 'zh-CN' : 'en';
    document.title = zh ? '陈稼先 Jiaxian Chen' : englishTitle;
    $('#language-name').textContent = zh ? 'English' : '中文';
    $('#language-name').lang = zh ? 'en-US' : 'zh-Hans';
    nav.setAttribute('aria-label', zh ? '导航' : 'Sections');
    for (const preview of previews) preview.img.alt = zh ? preview.zh : preview.en;
    activeSection();
  }
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    setMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) links[0].focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.header-inner')) setMenu(false);
  });
  lang.addEventListener('click', () => {
    const url = new URL(location.href);
    if (isChinese()) url.searchParams.delete('lang');
    else url.searchParams.set('lang', 'zh');
    history.replaceState(null, '', url);
    setLanguage(!isChinese());
  });

  function activeSection() {
    const end = root.scrollHeight - innerHeight;
    const bottom = end > 1 && scrollY >= end - 2;
    const target = sections.find(section => '#' + section.id === location.hash);
    let active = sections.filter(s => s.getBoundingClientRect().top <= 134).pop() || sections[0];
    if (bottom) active = target && target.getBoundingClientRect().top >= 50 ? target : sections.at(-1);
    if (end <= 1) active = target || sections[0];
    if (scrollY < 2 && end > 1) active = sections[0];
    for (const a of links) {
      if (a.hash === '#' + active.id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  setLanguage(new URLSearchParams(location.search).get('lang') === 'zh');
  ['scroll', 'resize', 'hashchange', 'load'].forEach(type =>
    window.addEventListener(type, activeSection, { passive: true }));
})();
