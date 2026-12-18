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

  const root = document.documentElement;
  const switcher = document.querySelector('.brand');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let dark = root.dataset.theme === 'dark';

  function showTheme() {
    root.dataset.theme = dark ? 'dark' : 'light';
    themeColor.content = dark ? '#101115' : '#f6efdf';
    switcher.setAttribute('aria-pressed', String(dark));
    switcher.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
  }
  showTheme();
  switcher.addEventListener('click', () => {
    dark = !dark;
    showTheme();
    if (c) paint();
    try { localStorage.setItem('portfolio.theme', root.dataset.theme); } catch {}
  });

  const portrait=document.querySelector('.signal img');
  const canvas=document.querySelector('#rays');
  const c=canvas.getContext('2d');
  if(!c)return;
  const button=document.querySelector('#motion');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=preference.matches,frame=0,last=0,t=0,aim=null,w,h;
  const words=['π ≈ 3.14159','6.022×10²³','2.998×10⁸','λ = 532 nm','101101','Δt = 8 ms','e ≈ 2.71828','1.602×10⁻¹⁹','√2 ≈ 1.414','0xAF','θ = π/4','9.81 m/s²','ħ ≈ 1.055×10⁻³⁴','2¹⁰ = 1024','f = 440 Hz','φ ≈ 1.618','1.38×10⁻²³','v = λf','μ = 0.5','σ²','FFT[64]','10⁻⁹ s','2π rad','0b110010'];
  function attract(px,py){
    if(!aim)return [px,py];
    const dx=aim.x-px,dy=aim.y-py;
    const proximity=Math.max(0,1-Math.hypot(dx,dy)/96);
    const weight=.94*proximity**2*(3-2*proximity);
    return [px+dx*weight,py+dy*weight];
  }
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function stroke(path,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke(path);
  }
  function packet(x,y,angle,opacity,size,word){
    c.save();
    c.translate(x,y);c.rotate(angle);c.globalAlpha=opacity;
    c.fillStyle=dark ? '#ff514b' : '#379bd4';c.fillRect(-size,0,size,1.6);
    c.fillStyle=dark ? '#ffb0a5' : '#a2e4ff';c.fillRect(-2,-1,3,3);
    if(word){
      c.fillStyle=dark ? '#ff958e' : '#276f96';c.font='11px monospace';
      c.fillText(word,4,-4);
    }
    c.restore();
  }
  function paint(){
    c.clearRect(0,0,w,h);
    const box=portrait.getBoundingClientRect();
    // Pupil coordinates in the transparent 1254 x 1254 artwork.
    const x=box.left+box.width*403/1254,y=box.top+box.height*408/1254;
    if(y>-w && y<h+w*.4){
      c.save();c.translate(x,y);
      const dx=-x-80,dy=box.height*(.14+.18*Math.sin(.53*t)+.05*Math.sin(.87*t));
      const reach=Math.max(1,Math.hypot(dx,dy));
      const nx=-dy/reach,ny=dx/reach;
      const width=clamp(reach*.24,22,175);
      const bend=width*(.23*Math.sin(t*.81)+.14*Math.sin(t*1.29+.7));
      // The drifting strands start together at
      // the source and spread as they move across the page.
      const tint=c.createLinearGradient(0,0,dx,dy);
      const colors = dark
        ? ['#ff261fff', '#ff3936bb', '#ff444888', '#ff61635e', '#ff646428']
        : ['#67ccfbd9', '#54b7edaa', '#64b7e478', '#94d3f45e', '#c2e9ff2a'];
      [0, .12, .45, .84, 1].forEach((stop, index) => tint.addColorStop(stop, colors[index]));
      const count=w<600?18:28;
      for(let i=0;i<count;i++){
        const lane=(i/(count-1)-.5)*2,phase=i*2.39996;
        const flutter=Math.sin(t*.93+phase);
        const spread=width*(lane*.68+flutter*.17);
        const offset=u=>{
          const envelope=Math.sin(Math.PI*u*.68);
          const wave=Math.sin(5*u-t*1.55+phase);
          return envelope*(bend+spread+width*.13*wave)+u*flutter*4;
        };
        function point(u){
          const deviation=offset(u);
          const [px,py]=attract(x+dx*u+nx*deviation,y+dy*u+ny*deviation);
          return [px-x,py-y];
        }
        const strand=new Path2D();
        strand.moveTo(0,0);
        for(let j=1;j<=56;j++)strand.lineTo(...point(j/56));
        stroke(strand,tint,.65+(i%4)*.19);
        for(let j=0;j<4;j++){
          const travel=(t*(.142+.009*(i%9))+i*.618034+j*.25)%1;
          const u=.5-.5*Math.cos(travel*Math.PI);
          const [px,py]=point(u),[nextX,nextY]=point(u+.005);
          const alpha=Math.min(1,travel*12,(1-travel)*12);
          const theta=Math.atan2(nextY-py,nextX-px);
          packet(px,py,theta,alpha*(.62-.46*u),2+4*(1-u));
          if(i%3===0 && u>.1 && u<.94 && reach>180 && (j+i)%2===0){
            c.fillStyle=(dark ? 'rgba(255,136,127,' : 'rgba(33,101,144,')+(.55*Math.sin((u-.1)*Math.PI/.79)*(1-u*.67))+')';
            c.font='10px monospace';c.fillText(words[(i+j+Math.floor(t/7))%words.length],px+4,py-5);
          }
        }
      }
      function light(cx,cy,r,core,mid){
        const glow=c.createRadialGradient(cx,cy,0,cx,cy,r);
        glow.addColorStop(0,core);glow.addColorStop(.29,mid);glow.addColorStop(1,dark ? '#ff130000' : '#7fd8ff00');
        c.fillStyle=glow;c.fillRect(cx-r,cy-r,r*2,r*2);
      }
            const radius = clamp(box.width * .058, 14, 48);
      if (dark) light(0, 0, radius, '#fff3df', '#ff1515fa');
      else light(0, 0, radius, '#f7fdff', '#67cbffc4');
      c.restore();
    }
    // The long, diverging trails stay attached to the eye in document space.
    // Only sample the portion crossing the viewport, even on a long page.
    const start=Math.max(0,Math.floor((-y-50)/12)*12);
    const stop=h-y+60;
    for(let k=0;k<3;k++){
      const track=d=>{
        const f=1-Math.exp(-d/Math.max(180,w*.42));
        const side=[.07,.54,.94][k];
        const wave=Math.sin(d/410+k*3+t*.32)*w*.115;
        const base=x+(w*side+wave-x)*f-100*(1-Math.exp(-d/75))*(1-f);
        return attract(base,y+d);
      };
      const trail=new Path2D();
      for(let d=start;d<=stop;d+=12)trail.lineTo(...track(d));
      stroke(trail,dark ? '#ff45465e' : '#55afe54d',.9);
      const speed=132+34*k;
      const spacing=158+k*43;
      for(let d=start+((t*speed+spacing-start%spacing)%spacing);d<stop;d+=spacing){
        const [px,py]=track(d),[nextX,nextY]=track(d+1);
        const theta=Math.atan2(nextY-py,nextX-px);
        packet(px,py,theta,.42,12);
        if(k!==1){
          c.fillStyle=dark ? '#ff8179b0' : '#265b80a0';c.font='10px monospace';
          c.fillText(words[(Math.floor((t*speed-d)/spacing+.5)+8000)%words.length],px+8,py);
        }
      }
    }
  }
  function tick(now){
    const dt=last?Math.min(.06,(now-last)/1000):0;
    last=now;t+=dt;
    paint();
    if(!paused && !document.hidden)frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    button.textContent=paused?'Motion off':'Motion on';
    button.setAttribute('aria-label','Laser motion');
    button.setAttribute('aria-pressed',String(!paused));
    tick(performance.now());
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,1.6);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    paint();
  }
  window.addEventListener('pointermove',e=>{
    if(paused||e.pointerType==='touch')return;
    aim={x:e.clientX,y:e.clientY};
  },{passive:true});
  document.addEventListener('pointerleave',()=>aim=null);
  window.addEventListener('scroll',()=>{aim=null;if(paused)paint()},{passive:true});
  button.hidden=false;
  button.onclick=()=>{paused=!paused;sync()};
  preference.addEventListener('change',()=>{paused=preference.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize',resize);
  resize();sync();
})();
