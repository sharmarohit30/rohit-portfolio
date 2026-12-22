/**
 * Reusable image sweep. Put data-image on each link or button inside the
 * stage. The preview is a sibling of the text so blending works across links.
 * Returns a reset function for filters, dialogs and other layout changes.
 */
function installSweep(stage) {
  const card = stage.querySelector('.sweep-card');
  const subject = card.querySelector('img');
  const motion = matchMedia('(hover:hover) and (pointer:fine)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let current, frame, lastTime, x, y, targetX, targetY, tilt = 0;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  function reset(){
    cancelAnimationFrame(frame);
    frame = 0;
    current?.classList.remove('tracking');
    current = null;
    card.classList.remove('show');
  }

  function draw(time){
    // Normalize the damping so 60 Hz and high-refresh displays feel alike.
    const dt = clamp((time - lastTime) / 16.67, .2, 3);
    lastTime = time;
    const amount = 1 - Math.pow(.82, dt);
    const dx = (targetX - x) * amount;
    x += dx;
    y += (targetY - y) * amount;
    // Tilt follows signed horizontal velocity, returning to level at rest.
    const angle = clamp(dx / dt * .72, -13, 13);
    tilt += (angle - tilt) * (1 - Math.pow(.76, dt));
    card.style.transform = 'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+tilt+'deg)';
    const moving = Math.abs(targetX-x) + Math.abs(targetY-y) + Math.abs(tilt) > .04;
    frame = moving ? requestAnimationFrame(draw) : 0;
  }

  function track(event){
    if(!motion.matches || reduced.matches || event.pointerType === 'touch') return reset();
    const link = event.target.closest('[data-image]');
    if(!link) return reset();
    const bounds = stage.getBoundingClientRect();
    targetX = clamp(event.clientX - bounds.left, 85, bounds.width-85);
    targetY = clamp(event.clientY - bounds.top, 88, bounds.height - 88);
    if(!current){
      x = targetX;
      y = targetY;
      tilt = 0;
    }
    if(current !== link){
      current?.classList.remove('tracking');
      current = link;
      current.classList.add('tracking');
      subject.src = current.dataset.image;
      // Replay the short entrance once per project, then leave its text clear.
      card.classList.remove('show');
      void card.offsetWidth;
      card.classList.add('show');
    }
    if(!frame){
      lastTime = performance.now() - 16.67;
      draw(performance.now());
    }
  }

  stage.addEventListener('pointerover', track);
  stage.addEventListener('pointermove', track);
  stage.addEventListener('pointerleave', reset);
  stage.addEventListener('pointercancel', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('resize', reset);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape') reset();
  });
  // A stationary pointer can leave a project when the page scrolls.
  window.addEventListener('scroll', reset, {passive:true, capture:true});
  reduced.addEventListener('change', reset);
  motion.addEventListener('change', reset);
  return reset;
}
