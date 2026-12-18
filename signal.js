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
  let paused=preference.matches,frame=0,last=0,t=0,aim=null,focusX,focusY,w,h;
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
    const x=box.left+box.width*434/1254,y=box.top+box.height*421/1254;
    if(y>-w && y<h+w*.4){
      c.save();c.translate(x,y);
      const dx=focusX-x,dy=focusY-y;
      const reach=Math.max(1,Math.hypot(dx,dy));
      const nx=-dy/reach,ny=dx/reach;
      const width=clamp(reach*.24,22,175);
      const bend=width*(.23*Math.sin(t*.81)+.14*Math.sin(t*1.29+.7));
      // Use a shared, gently wandering spine. The strands narrow at both
      // ends, then disperse again on the far side of the pointer.
      const tint=c.createLinearGradient(0,0,dx,dy);
      for(const [at,col] of [[0,'#ff5b18b0'],[.12,'#f8742c75'],[.45,'#e8843736'],[.84,'#e8ad611c'],[1,'#ffbd6529']])tint.addColorStop(at,col);
      const count=w<600?18:28;
      for(let i=0;i<count;i++){
        const lane=(i/(count-1)-.5)*2,phase=i*2.39996;
        const flutter=Math.sin(t*.93+phase);
        const spread=width*(lane*.68+flutter*.17);
        const offset=u=>{
          const envelope=Math.sin(Math.PI*u);
          const wave=Math.sin(5*u-t*1.55+phase);
          return envelope*(bend+spread+width*.13*wave)+u*flutter*4;
        };
        const strand=new Path2D();
        strand.moveTo(0,0);
        for(let j=1;j<=40;j++){
          const u=j/40,v=offset(u);
          strand.lineTo(u*dx+nx*v,u*dy+ny*v);
        }
        stroke(strand,tint,.6+(i%4)*.19);
        // Let the light escape past the focus, without a hard endpoint.
        const tail=new Path2D(),v=offset(1),len=Math.min(300,reach*.52);
        tail.moveTo(dx+nx*v,dy+ny*v);
        const endX=dx+dx/reach*len-nx*spread;
        const endY=dy+dy/reach*len-ny*spread;
        tail.quadraticCurveTo(dx+dx/reach*len*.45-nx*spread*.8,dy+dy/reach*len*.45-ny*spread*.8,endX,endY);
        const fade=c.createLinearGradient(dx,dy,endX,endY);
        fade.addColorStop(0,'#f9b15025');fade.addColorStop(1,'#ffdb9400');
        stroke(tail,fade,.85);
        for(let j=0;j<4;j++){
          const travel=(t*(.142+.009*(i%9))+i*.618034+j*.25)%1;
          const u=.5-.5*Math.cos(travel*Math.PI);
          const a=offset(u),b=offset(u+.005)-a;
          const alpha=Math.min(1,travel*12,(1-travel)*12);
          const px=dx*u+nx*a,py=dy*u+ny*a;
          const theta=Math.atan2(dy*.005+ny*b,dx*.005+nx*b);
          packet(px,py,theta,alpha*(.62-.46*u),2+4*(1-u));
          if(i%4===0 && u>.1 && u<.89 && reach>180 && j%2===0){
            c.fillStyle='rgba(148,61,24,'+(.55*Math.sin((u-.1)*Math.PI/.79)*(1-u*.67))+')';
            c.font='10px monospace';c.fillText(words[(i/4+j)%8],px+4,py-5);
          }
        }
      }
      function light(cx,cy,r,core,mid){
        const glow=c.createRadialGradient(cx,cy,0,cx,cy,r);
        glow.addColorStop(0,core);glow.addColorStop(.29,mid);glow.addColorStop(1,'#ff932000');
        c.fillStyle=glow;c.fillRect(cx-r,cy-r,r*2,r*2);
      }
      light(0,0,clamp(box.width*.058,14,48),'#fff9d7','#ff632ab0');
      if(aim){
        light(dx,dy,34,'#fffddca6','#ffbf5345');
        for(let j=0;j<24;j++){
          const a=j*2.4+t*.8,r=3+13*(.5+.5*Math.sin(j+t*1.6));
          c.fillStyle=j%2?'#df772478':'#ffc066ac';
          c.beginPath();c.arc(dx+r*Math.cos(a),dy+r*Math.sin(a),.6+j%3*.33,0,2*Math.PI);c.fill();
        }
      }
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
        if(!aim || y>=0)return base;
        const distance=(y+d-focusY)/Math.max(w*.19,210);
        const pull=Math.exp(-distance*distance)*clamp(-y/300,0,1)*.97;
        return base+(focusX-base)*pull;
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
    const box=portrait.getBoundingClientRect();
    const tx=aim?.x??(-35+w*.052*Math.sin(.44*t));
    const ty=aim?.y??(box.top+box.height*(.45+.20*Math.sin(t*.55)+.08*Math.sin(t*.93)));
    const ease=1-Math.exp(-dt*8);
    focusX=focusX===undefined?tx:focusX+(tx-focusX)*ease;
    focusY=focusY===undefined?ty:focusY+(ty-focusY)*ease;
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
    if(focusX!==undefined)paint();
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
