export function rotateHero(root, assets, standalone) {
  const original = root.querySelector('.banner');
  const picture = original.querySelector('img');
  const slides = [
    [picture.src, picture.alt, original.getAttribute('href')],
    [assets['liprone-feature'], 'Liprone Drops campaign', 'liprone-drops-30ml-1'],
    [assets['kids-appetite-feature'], 'Kids Appetite Syrup campaign', 'kids-appetite-syrup-125-ml'],
    [assets['melatonin-feature'], 'Melatonin Drops campaign', 'melatonin-1'],
    [assets['double-care-feature'], 'Double Care Skin Gel campaign', 'double-care-skin-gel-50gm']
  ];
  const frame = document.createElement('div');
  frame.className = 'slide-window';
  const track = document.createElement('div');
  track.className = 'slide-track';
  frame.append(track);
  original.replaceWith(frame);
  const panels = [...slides, slides[0]].map(([src, alt, target], i) => {
    const link = document.createElement('a');
    link.className = 'slide-panel';
    link.href = i % slides.length === 0 ? target : standalone ? '#products-' + target : '/products/' + target + '/';
    const backdrop = new Image();
    backdrop.className = 'slide-backdrop'; backdrop.src = src; backdrop.alt = '';
    const image = new Image();
    image.className = 'slide-art'; image.src = src; image.alt = alt;
    link.append(backdrop, image); track.append(link);
    return link;
  });
  const controls = document.createElement('div');
  controls.className = 'slide-controls';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, paused = reduced.matches, timer;
  function move(position, animate) {
    track.style.transition = animate && !reduced.matches ? 'transform 850ms cubic-bezier(.32,.02,.18,1)' : 'none';
    track.style.transform = 'translate3d(-' + position * 100 + '%,0,0)';
    index = position % slides.length;
    buttons.forEach((btn, n) => btn.setAttribute('aria-pressed', String(n === index)));
    panels.forEach((el,n) => { el.tabIndex = n === index ? 0 : -1; });
    if(position === slides.length && reduced.matches) move(0,false);
  }
  track.addEventListener('transitionend', e => {
    if(e.target === track && index === 0) move(0,false);
  });
  function restart() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!paused && !document.hidden && frame.getClientRects().length && !frame.contains(document.activeElement)) move(index+1,true);
    }, 3000);
  }
  const buttons = slides.map((slide,i) => {
    const btn = document.createElement('button'); btn.setAttribute('aria-label','Show slide ' + (i+1));
    btn.onclick = () => { move(i,true); restart(); };
    controls.append(btn); return btn;
  });
  const pause = document.createElement('button');
  function setPauseLabel(){ pause.textContent = paused ? 'Play' : 'Pause'; pause.setAttribute('aria-label', pause.textContent + ' slideshow'); }
  pause.onclick = () => { paused = !paused; setPauseLabel(); restart(); };
  controls.append(pause); root.append(controls); root.classList.add('rotating-hero');
  setPauseLabel(); move(0,false); restart();
  return () => { clearInterval(timer); frame.replaceWith(original); controls.remove(); root.classList.remove('rotating-hero'); };
}