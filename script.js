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

  // Source figures in the same order as each paper's PDF.
  const figures = {
    DocGallery: [
      ['docgallery', 1, 'Examples from ten document domains', '十个领域的文档示例'],
      ['docgallery-rendering', 4, 'From source data to handwritten records, maps, instrument panels and 3D models', '从原始数据生成手写记录、地质图、仪表盘和三维模型'],
      ['docgallery-questions', 5, 'Eight reasoning steps to calculate a metro fare', '用八步推理计算地铁票价']
    ],
    PureDocBench: [
      ['puredocbench', 1, 'Ten document domains and three versions of the same invoice', '十个文档领域与同一张发票的三种图像版本'],
      ['puredocbench-sources', 3, 'How source documents yield matched images and annotations', '从源文档生成配对图像和标注']
    ]
  };
  const viewer = $('.viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    const image = $('.full-image img');
    const source = $('.figure-source');
    let paper, index;
    function showFigure(position) {
      const name = paper.dataset.paper;
      const items = figures[name];
      index = (position + items.length) % items.length;
      const [file, page, en, zh] = items[index];
      const label = isChinese() ? zh : en;
      $('#viewer-title').textContent = name + ' · ' + (index + 1) + ' / ' + items.length;
      image.alt = label;
      image.src = file + '.webp';
      $('.full-image').href = image.src;
      $('.full-image').title = isChinese() ? '在新标签页查看原图' : 'Open full-size image in a new tab';
      source.href = paper.querySelector('.paper-title').href.replace('/abs/', '/pdf/') + '#page=' + page;
      source.textContent = (isChinese() ? '图 ' : 'Figure ') + (index + 1) + ' ↗';
      $('.figure-summary').textContent = label;
    }
    document.querySelectorAll('.paper-cover, .figure-count').forEach(cover => {
      cover.setAttribute('aria-haspopup', 'dialog');
      cover.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        paper = cover.closest('[data-paper]');
        showFigure(Number(paper.dataset.cover || 1) - 1);
        viewer.showModal();
      });
    });
    $('.papers').classList.add('has-viewer');
    $('.close-viewer').addEventListener('click', () => viewer.close());
    $('.previous').addEventListener('click', () => showFigure(index - 1));
    $('.next').addEventListener('click', () => showFigure(index + 1));
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') showFigure(index + 1);
      if (event.key === 'ArrowLeft') showFigure(index - 1);
    });
    viewer.addEventListener('click', event => {
      if (event.target !== viewer) return;
      const box = viewer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) viewer.close();
    });
  }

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
