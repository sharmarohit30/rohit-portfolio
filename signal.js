'use strict';
(() => {
  const nav=document.querySelector('header nav');
  const groups=[...nav.querySelectorAll('details')];
  function dismiss(except){
    for(const group of groups) if(group!==except)group.open=false;
  }
  nav.addEventListener('click',event=>{
    const group=event.target.closest('details');
    if(event.target.closest('summary'))return dismiss(group);
    const item=event.target.closest('a, button');
    if(!item)return;
    const {note,guide}=item.dataset;
    if(note!==undefined)document.querySelector('#tabs').children[note].click();
    if(guide!==undefined)document.querySelector('#helpTabs').children[guide].click();
    if(item.matches('button')){
      const summary=group.querySelector('summary');
      document.querySelector('dialog').addEventListener('close',()=>summary.focus({preventScroll:true}),{once:true});
    }
    dismiss();
  });
  for(const type of ['pointerdown','focusin']){
    document.addEventListener(type,event=>{
      if(!nav.contains(event.target))dismiss();
      else if(type==='focusin')dismiss(event.target.closest('details'));
    });
  }
  document.addEventListener('keydown',event=>{
    const open=groups.find(group=>group.open);
    if(event.key==='Escape' && open){
      dismiss();
      open.querySelector('summary').focus();
    }
  });

  const panel=document.querySelector('.signal');
  const canvas=panel.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const button=panel.querySelector('button');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=preference.matches,visible=true,frame=0,previous=0,time=0,aim=null,angle=.12;
  // The eye is at (942,425) in the 1254px square portrait.
  const x=751,y=339;
  function paint(){
    const c=ctx;
    c.clearRect(0,0,1000,1000);
    c.save();
    c.translate(x,y);
    c.rotate(-angle);
    c.globalCompositeOperation='lighter';
    const glow=c.createRadialGradient(0,0,0,0,0,100);
    glow.addColorStop(0,'#fff8bd');glow.addColorStop(.14,'#ff8525cc');glow.addColorStop(1,'#ff490000');
    c.fillStyle=glow;c.fillRect(-100,-100,200,200);
    function ray(width,slope,color){
      c.beginPath();c.moveTo(0,0);c.lineTo(-980,980*slope);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    ray(36,0,'#ff470010');ray(15,0,'#ff50002b');ray(6,0,'#ff640099');ray(2,0,'#fff9cc');
    for(const slope of [-.26,-.13,.13,.26])ray(1,slope,'#ffa34c62');
    // All packets use the beam's local coordinate system, including during a turn.
    for(let i=0;i<70;i++){
      const u=(time*(.22+(i%7)*.027)+i*.618034)%1;
      const d=930*u;
      c.globalAlpha=Math.min(1,u*7,(1-u)*6);
      c.fillStyle=i%3?'#ff9943':'#fff6b2';
      c.fillRect(-d,d*((i%13)-6)*.043,3+u*13,1.5+u*1.7);
    }
    const words=['0101','0x2F','1010','[128]','0110','0xA4','1101','0011'];
    for(let lane=0;lane<4;lane++){
      const slope=[-.24,-.1,.1,.24][lane];
      for(let j=0;j<3;j++){
        const u=(time*(.20+.026*lane)+j/3+lane*.19)%1;
        const d=830*u;
        c.globalAlpha=Math.max(0,Math.min(.94,(u-.13)*5,(1-u)*6));
        c.font='500 '+(14+u*17)+'px monospace';
        c.fillStyle=lane%2?'#ffc778':'#ffe7ac';
        c.fillText(words[(lane*3+j)%words.length],-d,slope*d+(slope>0?25:-7));
      }
    }
    c.restore();
  }
  function resize(){
    const size=Math.max(1,Math.min(1800,Math.round(panel.clientWidth*devicePixelRatio)));
    canvas.width=canvas.height=size;
    ctx.setTransform(size/1000,0,0,size/1000,0,0);
    paint();
  }
  function animate(now){
    const dt=previous?Math.min(.05,(now-previous)/1000):0;
    previous=now;time+=dt;
    angle+=((aim??(.13+.17*Math.sin(time*.68)))-angle)*(1-Math.exp(-dt*6));
    paint();
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);previous=0;
    button.textContent=paused?'Play ▶':'Pause Ⅱ';
    button.setAttribute('aria-label',paused?'Play laser animation':'Pause laser animation');
    if(!paused && visible && !document.hidden)frame=requestAnimationFrame(animate);
  }
  panel.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||paused)return;
    const rect=panel.getBoundingClientRect();
    aim=Math.max(-.23,Math.min(.52,((e.clientY-rect.top)/rect.height-.339)*1.15));
  });
  panel.addEventListener('pointerleave',()=>aim=null);
  button.hidden=false;
  button.onclick=()=>{paused=!paused;sync()};
  preference.addEventListener('change',()=>{paused=preference.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new ResizeObserver(resize).observe(panel);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(panel);
  resize();sync();
})();
