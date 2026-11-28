// Blog helpers: table of contents, reading progress, play-when-visible videos.
(function () {
  const post = document.querySelector('article.post');
  const toc = document.querySelector('.toc ol');

  // Table of contents from h2 / h3 with ids.
  if (post && toc) {
    const heads = [...post.querySelectorAll('h2[id], h3[id]')];
    heads.forEach((h) => {
      const li = document.createElement('li');
      if (h.tagName === 'H3') li.className = 'sub';
      const a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.dataset.toc || h.textContent.replace(/^\s*\d+\s*/, '');
      li.appendChild(a);
      toc.appendChild(li);
    });
    const links = [...toc.querySelectorAll('a')];
    const onScroll = () => {
      let current = heads[0];
      for (const h of heads) {
        if (h.getBoundingClientRect().top < 120) current = h;
      }
      links.forEach((a) => a.classList.toggle('active', current && a.hash === '#' + current.id));
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Reading progress bar.
  const bar = document.querySelector('.progress');
  if (bar && post) {
    const update = () => {
      const r = post.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      bar.style.width = (p * 100).toFixed(2) + '%';
    };
    document.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Videos: load and play only while on screen.
  const vids = [...document.querySelectorAll('video[data-autoplay]')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          const p = v.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    vids.forEach((v) => io.observe(v));
  } else {
    vids.forEach((v) => { v.preload = 'auto'; v.play(); });
  }

  // Keep side-by-side panels in sync: restart them together when the first loops.
  document.querySelectorAll('[data-sync]').forEach((group) => {
    const vs = [...group.querySelectorAll('video')];
    if (vs.length < 2) return;
    const lead = vs[0];
    lead.addEventListener('seeked', () => vs.slice(1).forEach((v) => { v.currentTime = lead.currentTime; }));
    lead.addEventListener('play', () => vs.slice(1).forEach((v) => { v.currentTime = lead.currentTime; v.play().catch(() => {}); }));
    lead.addEventListener('pause', () => vs.slice(1).forEach((v) => v.pause()));
  });

  // Copy buttons for <pre data-copy>.
  document.querySelectorAll('pre[data-copy]').forEach((pre) => {
    const b = document.createElement('button');
    b.textContent = 'Copy';
    b.className = 'copy-btn';
    b.addEventListener('click', () => {
      navigator.clipboard.writeText(pre.innerText.replace(/\nCopy$/, '')).then(() => {
        b.textContent = 'Copied';
        setTimeout(() => (b.textContent = 'Copy'), 1400);
      });
    });
    pre.style.position = 'relative';
    pre.appendChild(b);
  });
})();
