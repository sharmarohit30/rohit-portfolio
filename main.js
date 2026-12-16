'use strict';
const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const github = 'https://github.com/sharmarohit30/';
const email = $('#email').textContent;
const projects = [
  {
    name:'Vision Studio', art:'vision', role:'Computer vision', categories:['AI/ML','Web engineering'],
    problem:'Getting a subject out of a photo used to mean switching tools to identify it, trace its outline and edit the background.',
    process:'I put classification, detection and segmentation in one editor. The browser loads pretrained models on demand. I use test photos to check the full path from file upload to a visible prediction.',
    tags:{'Transformers.js':'Runs pretrained models in the browser.',PyTorch:'I used PyTorch to fine-tune a separate pet breed classifier.',Playwright:'Checks detection, classification and segmentation on sample photos.'},
    links:[['Live demo','https://sharmarohit30.github.io/vision-studio/'],['GitHub',github+'vision-studio']]
  },
  {
    name:'Data Analyst AI Agent',art:'analyst',role:'AI & data engineering',categories:['AI/ML','Experiments'],
    problem:'A revenue chart can look convincing even when it groups the wrong rows. I wanted to see exactly how an answer was calculated.',
    process:'Upload a CSV or workbook, inspect the columns and ask a question. FastAPI serves the interface and DuckDB runs the query locally. The result includes a chart, a table and the SQL. The sample sales walkthrough works without an API key.',
    tags:{FastAPI:'Serves the interface and handles dataset requests.',DuckDB:'Aggregates records in a local database.',SQL:'Shows the grouping and totals behind each result.',pandas:'Reads uploaded files and profiles columns.'},
    links:[['Sales walkthrough',github+'data-analyst-ai-agent#try-the-sales-demo'],['GitHub',github+'data-analyst-ai-agent']]
  },
  {
    name:'Planning Intelligence',art:'planning',role:'Analytics & web development',categories:['Web engineering'],
    problem:'One rough diamond can have dozens of cutting plans. The highest dollar value may leave an urgent order unfilled.',
    process:'I built a browser dashboard that checks stone measurements against open orders and ranks plans by yield, value and demand. Planners can override a selection, review its allocation and export a workbook with their final choices.',
    tags:{JavaScript:'Calculates matches and rankings in the browser.',CSV:'Groups exported stone rows into cutting plans.',Excel:'Keeps order numbers and highlights selected plans for review.'},
    links:[['Request a demo','mailto:'+email+'?subject=Planning%20Intelligence%20demo']]
  }
];
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function tick(){document.querySelectorAll('time').forEach(el=>el.textContent=clock.format(new Date()))}
tick();
setInterval(tick,1000);

const lenis = !reduced && window.Lenis ? new Lenis({autoRaf:true,anchors:true}) : null;
if(!reduced && window.gsap){
  gsap.from('h1 span',{clipPath:'inset(0 0 100% 0)',y:30,duration:.85,stagger:.1,ease:'power3.out'});
  const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    observer.unobserve(entry.target);
    gsap.from(entry.target,{clipPath:'inset(0 0 100% 0)',y:35,duration:.85,ease:'power3.out'});
  }));
  document.querySelectorAll('.block h2,article').forEach(el=>observer.observe(el));
}
if(!reduced){
  const picture=$('.arch img');
  function parallax(){
    const progress=Math.min(scrollY/innerHeight,1);
    picture.style.transform='translateY('+progress*3+'%) scale('+(1.04+progress*.09)+')';
  }
  addEventListener('scroll',parallax,{passive:true});
  parallax();
}
function choices(container,labels,select){
  labels.forEach((label,index)=>{
    const button=document.createElement('button');
    button.textContent=label;
    button.onclick=()=>{
      for(const item of container.children)item.setAttribute('aria-pressed',String(item===button));
      select(label);
    };
    container.append(button);
    button.setAttribute('aria-pressed',String(!index));
  });
  select(labels[0]);
}

const dialog=$('dialog'), preview=$('#preview');
function openProject(p){
  preview.hidden=true;
  $('#ring').style.display=$('#dot').style.display='none';
  $('#study').innerHTML=`<div class="mono">2026 / ${p.role}</div><h2 id="title">${p.name}</h2>
  <img src="assets/${p.art}.svg" alt=""><h3>The problem</h3><p>${p.problem}</p>
  <h3>How I built it</h3><p>${p.process}</p>
  <div id="tags" class="group" aria-label="Technology details"></div><small aria-live="polite"></small>
  <div class="actions">${p.links.map(([label,url],i)=>`<a class="${i?'under':'solid'}" href="${url}">${label} ↗</a>`).join('')}</div>`;
  choices($('#tags'),Object.keys(p.tags),tag=>$('#study small').textContent=p.tags[tag]);
  lenis?.stop();
  dialog.showModal();
  dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.clientX<dialog.getBoundingClientRect().left)dialog.close()};
dialog.onclose=()=>lenis?.start();

const rows=$('#rows'), fine=matchMedia('(pointer:fine) and (hover:hover)').matches && !reduced;
for(const p of projects){
  const row=document.createElement('button');
  p.row=row;
  row.className='row';
  row.setAttribute('aria-haspopup','dialog');
  row.innerHTML=`<span class="mono">2026</span><span class="name">${p.name}</span><span class="mono">${p.role}</span><span class="arrow">↗</span>`;
  row.onclick=()=>openProject(p);
  if(fine){
    row.onpointerenter=()=>{preview.src='assets/'+p.art+'.svg';preview.hidden=false};
    row.onpointerleave=()=>preview.hidden=true;
  }
}
let active;
function render(category){
  active=category;
  preview.hidden=true;
  const previous=new Map(Array.from(rows.children,row=>[row,row.getBoundingClientRect().top]));
  const list=projects.filter(p=>category==='All'||p.categories.includes(category));
  if($('#sort').value!=='featured')list.sort((a,b)=>a.name.localeCompare(b.name)*($('#sort').value==='reverse'?-1:1));
  rows.replaceChildren(...list.map(p=>p.row));
  if(reduced)return;
  for(const {row} of list){
    const dy=previous.has(row)?previous.get(row)-row.getBoundingClientRect().top:18;
    row.animate([{transform:'translateY('+dy+'px)',opacity:previous.has(row)?1:0},{transform:'translateY(0)',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
}
choices($('#filters'),['All','AI/ML','Web engineering','Experiments'],render);
$('#sort').onchange=()=>render(active);
const notes={
  'TL;DR':'I’m looking for my first AI engineering role or internship. I like taking a model all the way to a screen where someone can try it with their own files.',
  'Technical stack':'Python and PyTorch for models, DuckDB and SQL for data, FastAPI for the connection to the browser. I use JavaScript and Playwright to build and test the interface.',
  'Current obsessions':'What makes a detector miss a small object? How much of a model can I run in a browser? And how do I show someone why a particular plan ranked first?'
};
choices($('#tabs'),Object.keys(notes),label=>$('#answer').textContent=notes[label]);

if(fine){
  const dot=$('#dot'), ring=$('#ring');
  let x=0,y=0,rx=0,ry=0,px=0,py=0,frame,over;
  const transform=(a,b)=>'translate3d('+a+'px,'+b+'px,0)';
  function follow(){
    const box=over?.getBoundingClientRect();
    const tx=box?x+(box.left+box.width/2-x)*.18:x;
    const ty=box?y+(box.top+box.height/2-y)*.18:y;
    rx+=(tx-rx)*.23;ry+=(ty-ry)*.23;
    ring.style.transform=transform(rx,ry)+' scale('+(box?1.6:1)+')';
    const ax=Math.max(0,Math.min(innerWidth-324,x+25)),ay=y>245?y-240:y+22;
    px+=(ax-px)*.17;py+=(ay-py)*.17;
    preview.style.transform=transform(px,py)+' rotate(-4deg)';
    frame=Math.abs(rx-tx)+Math.abs(ry-ty)+Math.abs(px-ax)+Math.abs(py-ay)>.4?requestAnimationFrame(follow):null;
  }
  document.addEventListener('pointermove',e=>{
    document.body.classList.add('custom');
    x=e.clientX;y=e.clientY;
    over=e.target.closest('a,button,select');
    if(over?.classList.contains('row'))over=null;
    dot.style.display=ring.style.display=dialog.open?'none':'block';
    dot.style.transform=transform(x,y);
    if(!frame)follow();
  });
  document.documentElement.onpointerleave=()=>{dot.style.display=ring.style.display='none';preview.hidden=true};
}
let toastTimer;
$('#copy').onclick=async()=>{
  const toast=$('#toast');
  try{await navigator.clipboard.writeText(email);toast.textContent='Email copied'}
  catch{
    const range=document.createRange();
    range.selectNodeContents($('#email'));
    const selection=getSelection();
    selection.removeAllRanges();selection.addRange(range);
    toast.textContent='Email selected. Use Copy to save it.';
  }
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('show'),3000);
};
const form=$('#message'), submit=form.querySelector('button'), result=$('#result');
const remote=form.action.startsWith('https://formspree.io/f/');
if(remote)submit.textContent='Send message ↗';
const message=form.elements.message;
message.oninput=()=>message.setCustomValidity(message.value.trim().length<10?'Please write at least 10 characters.':'');
form.onsubmit=async e=>{
  e.preventDefault();
  message.oninput();
  if(!form.reportValidity()||submit.disabled)return;
  const data=new FormData(form);
  if(!remote){
    const body=data.get('message')+'\n\n'+data.get('name')+'\n'+data.get('email');
    result.textContent='Send the draft in your email app. If it didn’t open, use the email address above.';
    location.href='mailto:'+email+'?subject=Portfolio%20enquiry&body='+encodeURIComponent(body);
    return;
  }
  submit.disabled=true;
  submit.textContent='Sending…';
  result.textContent='';
  try{
    const response=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw Error();
    form.reset();
    result.textContent='Message sent. Thanks for getting in touch!';
  }catch{
    result.textContent='Delivery couldn’t be confirmed. Please email me directly or try again.';
  }finally{
    submit.disabled=false;
    submit.textContent='Send message ↗';
  }
};
