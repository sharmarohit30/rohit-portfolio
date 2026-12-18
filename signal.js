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

  const portrait=document.querySelector('.signal img');
  const canvas=document.querySelector('#rays');
  const c=canvas.getContext('2d');
  if(!c)return;
  const button=document.querySelector('#motion');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=preference.matches,frame=0,last=0,t=0,aim=null,slope=.08,w,h;
  const words=['0101','0x2F','1010','[128]','0110','0xA4','1101','0011'];
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function stroke(path,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke(path);
  }
  function packet(x,y,angle,opacity,size,word){
    c.save();
    c.translate(x,y);c.rotate(angle);c.globalAlpha=opacity;
    c.fillStyle='#cf5414';c.fillRect(-size,0,size,1.6);
    c.fillStyle='#ffbf57';c.fillRect(-2,-1,3,3);
    if(word){
      c.fillStyle='#973709';c.font='11px monospace';
      c.fillText(word,4,-4);
    }
    c.restore();
  }
  function paint(){
    c.clearRect(0,0,w,h);
    const box=portrait.getBoundingClientRect();
    // Pupil coordinates in the transparent 1254 x 1254 artwork.
    const x=box.left+box.width*464/1254,y=box.top+box.height*450/1254;
    if(y>-w && y<h+w*.4){
      c.save();c.translate(x,y);
      const reach=x+60;
      const beam=c.createLinearGradient(0,0,-reach,0);
      for(const [at,color] of [[0,'#fffbd9'],[.08,'#ffac36'],[.24,'#f27414'],[.55,'#ca4a0a85'],[1,'#b9491122']])beam.addColorStop(at,color);
      for(let lane=-2;lane<=2;lane++){
        const m=slope+lane*(.115+.025*Math.sin(t*.8))+Math.sin(t+lane)*lane*.018;
        const line=new Path2D();
        line.moveTo(0,0);line.lineTo(-reach,reach*m);
        if(!lane){
          c.globalAlpha=.09;stroke(line,beam,17);
          c.globalAlpha=.27;stroke(line,beam,5);
        }
        c.globalAlpha=lane ? .48 : 1;stroke(line,beam,lane ? .8 : 1.7);
        for(let j=0;j<8;j++){
          const u=(t*(.17+.022*lane)+j/8+.087*(lane+2))%1;
          const d=u*reach;
          if(d<16)continue;
          const alpha=clamp(d/75,0,1)*(u < .38 ? .86 : .32);
          packet(-d,d*m,-Math.atan(m),alpha,4+j%4*3,
            j%3===1 && d>65 && lane!==0 ?words[(j+lane+3)%8]:null);
        }
      }
      c.globalAlpha=1;
      const r=clamp(box.width*.064,14,52);
      const glow=c.createRadialGradient(0,0,0,0,0,r);
      glow.addColorStop(0,'#ffffed');glow.addColorStop(.16,'#ffdf89');
      glow.addColorStop(.42,'#ff8f2f99');glow.addColorStop(1,'#ff6b0000');
      c.fillStyle=glow;c.fillRect(-r,-r,r*2,r*2);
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
        return x+(w*side+wave-x)*f-100*(1-Math.exp(-d/75))*(1-f);
      };
      const trail=new Path2D();
      for(let d=start;d<=stop;d+=12)trail.lineTo(track(d),y+d);
      stroke(trail,'#bb551226',.9);
      const speed=132+34*k;
      const spacing=158+k*43;
      for(let d=start+((t*speed+spacing-start%spacing)%spacing);d<stop;d+=spacing){
        const theta=Math.atan2(1,track(d+1)-track(d));
        packet(track(d),y+d,theta,.42,12);
        if(k!==1){
          c.fillStyle='#913c125e';c.font='10px monospace';
          c.fillText(words[(Math.floor((t*speed-d)/spacing+.5)+8000)%8],track(d)+8,y+d);
        }
      }
    }
  }
  function tick(now){
    const dt=last?Math.min(.06,(now-last)/1000):0;
    last=now;t+=dt;
    slope+=((aim??(.08+.22*Math.sin(t*.67)))-slope)*(1-Math.exp(-dt*5));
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
    const b=portrait.getBoundingClientRect();
    aim=clamp((e.clientY-b.top-b.height*.359)/Math.max(w*.4,b.left+b.width*.37-e.clientX),-.55,.65);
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
