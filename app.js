(() => {
  const viewer = document.getElementById('image-viewer');
  const img = document.getElementById('viewer-img');
  const title = document.getElementById('viewer-title');
  const zoom = document.getElementById('viewer-zoom');
  const imagePane = viewer?.querySelector('.viewer-image');
  const resetZoom = () => {
    imagePane?.classList.remove('is-zoomed');
    zoom?.setAttribute('aria-pressed', 'false');
    if (zoom) zoom.textContent = '查看细节';
  };
  let opener = null;
  if (viewer && typeof viewer.showModal === 'function') {
    document.querySelectorAll('.image-link').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        opener = link;
        img.src = link.getAttribute('href');
        img.alt = `${link.dataset.title}，公开脱敏截图`;
        title.textContent = link.dataset.title;
        resetZoom();
        viewer.showModal();
        viewer.querySelector('.viewer-image').scrollTo(0, 0);
        document.body.classList.add('viewer-open');
      });
    });
    zoom?.addEventListener('click', () => {
      const expanded = imagePane.classList.toggle('is-zoomed');
      zoom.setAttribute('aria-pressed', String(expanded));
      zoom.textContent = expanded ? '适应窗口' : '查看细节';
      imagePane.scrollTo(0, 0);
    });
    document.getElementById('viewer-close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener('close', () => {
      document.body.classList.remove('viewer-open');
      opener?.focus({preventScroll:true});
      img.removeAttribute('src');
    });
  }
  const header = document.querySelector('.site-header');
  const links = [...document.querySelectorAll('.site-header nav a, .site-header .top-link')];
  const sections = [...document.querySelectorAll('.project, #about')];
  let pending = false;
  const updateNavigation = () => {
    pending = false;
    const headerHeight = header?.getBoundingClientRect().height || 80;
    const offset = Math.ceil(headerHeight + 20);
    document.documentElement.style.setProperty('--header-offset', `${offset}px`);
    let current = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset + 24) current = section;
    }
    // The final section can be shorter than the viewport; do not pad it to force alignment.
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    if (atBottom) current = sections[sections.length - 1];
    links.forEach(link => {
      const active = current && link.getAttribute('href') === `#${current.id}`;
      link.classList.toggle('active', Boolean(active));
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const scheduleNavigation = () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateNavigation);
    }
  };
  window.addEventListener('scroll', scheduleNavigation, {passive: true});
  window.addEventListener('resize', scheduleNavigation);
  window.addEventListener('load', scheduleNavigation);
  if ('ResizeObserver' in window && header) new ResizeObserver(scheduleNavigation).observe(header);
  updateNavigation();
})();
