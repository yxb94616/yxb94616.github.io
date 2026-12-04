(() => {
  /* 鼠标聚光 */
  const spot = document.querySelector('.spotlight');
  if (spot && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', e => {
      spot.style.setProperty('--x', e.clientX + 'px');
      spot.style.setProperty('--y', e.clientY + 'px');
    }, { passive: true });
  }

  /* 左栏导航高亮（大节 + 项目） */
  const links = [...document.querySelectorAll('.toc a')];
  const targets = links.map(a => document.querySelector(a.getAttribute('href')));
  const main = links.filter(a => !a.closest('.sub'));
  const sub = links.filter(a => a.closest('.sub'));
  const pick = group => {
    let cur = null;
    for (const a of group) {
      const t = document.querySelector(a.getAttribute('href'));
      if (t && t.getBoundingClientRect().top <= innerHeight * 0.4) cur = a;
    }
    return cur;
  };
  const update = () => {
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const m = atEnd ? main[main.length - 1] : (pick(main) || main[0]);
    let s = pick(sub);
    const exp = document.getElementById('experience').getBoundingClientRect();
    if (atEnd || exp.bottom < innerHeight * 0.4) s = null;
    links.forEach(a => {
      const on = a === m || a === s;
      a.classList.toggle('active', on);
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  /* 项目截图：缩略图切换主图，点主图放大 */
  const dlg = document.getElementById('viewer');
  const vImg = document.getElementById('v-img');
  const vTitle = document.getElementById('v-title');
  const vCap = document.getElementById('v-cap');
  const vIdx = document.getElementById('v-idx');
  const prev = document.getElementById('v-prev');
  const next = document.getElementById('v-next');
  let list = [], i = 0, opener = null;

  const show = n => {
    i = (n + list.length) % list.length;
    const b = list[i];
    vImg.src = b.dataset.src; vImg.alt = b.dataset.title;
    vTitle.textContent = b.dataset.title; vCap.textContent = b.dataset.cap;
    vIdx.textContent = `${i + 1} / ${list.length}`;
    prev.hidden = next.hidden = list.length < 2;
  };

  document.querySelectorAll('.gallery').forEach(g => {
    const thumbs = [...g.querySelectorAll('.g-thumbs button')];
    const mainBtn = g.querySelector('.g-main');
    const mainImg = mainBtn.querySelector('img');
    const capB = g.querySelector('.g-cap b');
    const capS = g.querySelector('.g-cap span');
    let cur = 0;
    const select = k => {
      cur = k;
      const b = thumbs[k];
      thumbs.forEach(t => t.classList.toggle('on', t === b));
      mainImg.src = b.dataset.src; mainImg.alt = b.dataset.title;
      capB.textContent = b.dataset.title; capS.textContent = b.dataset.cap;
    };
    thumbs.forEach((t, k) => t.addEventListener('click', () => select(k)));
    mainBtn.addEventListener('click', () => {
      if (typeof dlg.showModal !== 'function') return;
      list = thumbs; opener = mainBtn;
      show(cur); dlg.showModal(); document.body.classList.add('lock');
    });
  });

  prev.addEventListener('click', () => show(i - 1));
  next.addEventListener('click', () => show(i + 1));
  document.getElementById('v-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  dlg.addEventListener('close', () => {
    document.body.classList.remove('lock');
    vImg.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });
})();
