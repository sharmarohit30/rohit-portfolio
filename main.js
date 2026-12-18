'use strict';
const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const github = 'https://github.com/sharmarohit30/';
const email = $('#email').textContent;
const projects = [
  {
    name:'Vision Studio', art:'vision',
    summary:'Identify objects, isolate a subject and replace the background in one browser editor.',
    steps:'Open the live demo, choose a photo and try Detection. Switch to Segmentation to isolate the subject.',
    faq:['Why does the first image take longer?','The browser downloads the model on first use. Keep the page open until it finishes, then try a smaller photo if your device is short on memory.'],
     image:'assets/camera.svg', firstLine:'Vision', role:'Computer vision', categories:['AI/ML','Web engineering'],
    problem:'Getting a subject out of a photo used to mean switching tools to identify it, trace its outline and edit the background.',
    process:'I put classification, detection and segmentation in one editor. The browser loads pretrained models on demand. I use test photos to check the full path from file upload to a visible prediction.',
    tags:{'Transformers.js':'Runs pretrained models in the browser.',PyTorch:'I used PyTorch to fine-tune a separate pet breed classifier.',Playwright:'Checks detection, classification and segmentation on sample photos.'},
    links:[['Live demo','https://sharmarohit30.github.io/vision-studio/'],['GitHub',github+'vision-studio'],['Model results',github+'vision-studio/blob/main/results/oxford-pets-test.json']]
  },
  {
    name:'Data Analyst AI Agent',art:'analyst',
    summary:'Ask a question about a spreadsheet and check the answer against the chart, table and SQL.',
    steps:'Follow the GitHub setup steps. Choose Explore sample data, then ask “Which category had the most revenue?”',
    faq:['Do I need an API key?','The sample sales walkthrough runs locally without a key. Model-driven questions require your own key in the local app.'],
     image:'assets/terminal.svg', firstLine:'Data Analyst',role:'AI & data engineering',categories:['AI/ML','Experiments'],
    problem:'A revenue chart can look convincing even when it groups the wrong rows. I wanted to see exactly how an answer was calculated.',
    process:'Upload a CSV or workbook, inspect the columns and ask a question. FastAPI serves the interface and DuckDB runs the query locally. The result includes a chart, a table and the SQL. The sample sales walkthrough works without an API key.',
    tags:{FastAPI:'Serves the interface and handles dataset requests.',DuckDB:'Aggregates records in a local database.',SQL:'Shows the grouping and totals behind each result.',pandas:'Reads uploaded files and profiles columns.'},
    links:[['Sales walkthrough',github+'data-analyst-ai-agent#try-the-sales-demo'],['GitHub',github+'data-analyst-ai-agent'],['Browser test',github+'data-analyst-ai-agent/actions/runs/49743272149']]
  },
  {
    name:'Planning Intelligence',art:'planning',
    summary:'Compare diamond cutting plans by yield, value and open orders, then export the final choices.',
    steps:'Request a walkthrough by email. Mention whether you want to see order matching, plan selection or the Excel export.',
    faq:['Which files does the dashboard use?','A CSV of cutting plans and an Excel order summary. The project is available by request. Please keep customer data out of your enquiry.'],
     image:'assets/gem.svg', firstLine:'Planning',role:'Analytics & web development',categories:['Web engineering'],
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

const dialog=$('dialog');
const resetSweep=installSweep($('.sweep'));
function openProject(p){
  resetSweep();
  $('#study').innerHTML=`<div class="mono">2026 / ${p.role}</div><h2 id="title">${p.name}</h2>
  <img src="assets/${p.art}.svg" alt=""><h3>The problem</h3><p>${p.problem}</p>
  <h3>How I built it</h3><p>${p.process}</p>
  <div id="tags" class="group" aria-label="Technology details"></div><small aria-live="polite"></small>
  <div class="actions">${p.links.map(([label,url],i)=>`<a class="${i?'under':'solid'}" href="${url}">${label} ↗</a>`).join('')}</div>`;
  choices($('#tags'),Object.keys(p.tags),tag=>$('#study small').textContent=p.tags[tag]);
  // Include local resources only for the project being viewed.
  for(const item of readLinks(p)) $('#study .actions').append(resourceLink(item));
  lenis?.stop();
  dialog.showModal();
  dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  if(e.target!==dialog||e.detail===0)return;
  const {left,right,top,bottom}=dialog.getBoundingClientRect();
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)dialog.close();
};
dialog.onclose=()=>lenis?.start();

document.querySelectorAll('.skills [data-project]').forEach(button=>{
  const project=projects.find(item=>item.art===button.dataset.project);
  button.onclick=()=>openProject(project);
});

const rows=$('#rows');
for(const [index,p] of projects.entries()){
  const row=document.createElement('button');
  p.row=row;
  row.className='row';
  row.dataset.image=p.image;
  row.setAttribute('aria-haspopup','dialog');
  row.setAttribute('aria-label',p.name+' — '+p.summary+' Open case study');
  const background=p.art==='vision'?'assets/jaipur.webp':'assets/'+p.art+'.svg';
  row.innerHTML=`<span class="poster ${p.art}">
    <img class="scene" src="${background}" alt="">
    <span class="serial">Fig. 0${index+1}</span><span class="frame"></span>
    <img class="object" src="${p.image}" alt="">
    <span class="type">${p.role}</span>
    <span class="detail"><strong>${p.name}</strong>
      <span class="summary">${p.summary}</span>
      <span class="mono">${Object.keys(p.tags).join(' · ')}</span>
      <span class="read">View case study ↗</span>
    </span>
  </span>
  <span class="caption"><span class="name">${p.name}</span><b>↗</b></span>
  <span class="mono">${p.categories.join(' / ')}</span>`;
  row.onclick=()=>openProject(p);
}
let active;
function render(category){
  active=category;
  resetSweep();
  const previous=new Map(Array.from(rows.children,row=>[row,row.getBoundingClientRect()]));
  const list=projects.filter(p=>category==='All'||p.categories.includes(category));
  if($('#sort').value!=='featured')list.sort((a,b)=>a.name.localeCompare(b.name)*($('#sort').value==='reverse'?-1:1));
  rows.replaceChildren(...list.map(p=>p.row));
  if(reduced)return;
  for(const {row} of list){
    // Animate both axes so sorting also works in the horizontal layout.
    const before=previous.get(row), after=row.getBoundingClientRect();
    const dx=before ? before.left-after.left : 0;
    const dy=before ? before.top-after.top : 18;
    row.animate([{transform:'translate('+dx+'px,'+dy+'px)',opacity:previous.has(row)?1:0},{transform:'translateY(0)',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});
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

// Public links come from projects above. Visitor bookmarks stay on this device.
// Render visitor-supplied values with DOM properties, never as HTML.
const bookmark=$('#bookmark'), feedback=$('#saveStatus');
let selectedProject, bookmarks=[];
function saveLinks(next){
  try{
    localStorage.setItem('portfolio.links.'+selectedProject.art,JSON.stringify(next));
    bookmarks=next;
    showLinks();
    return true;
  }catch{
    feedback.textContent='Browser storage is unavailable. Enable site storage to save links.';
    return false;
  }
}
function safeURL(value){
  try{
    const url=new URL(value);
    if(url.protocol==='https:' && !url.username && !url.password)return url.href;
  }catch{}
  return null;
}
function readLinks(p){
  try{
    const saved=JSON.parse(localStorage.getItem('portfolio.links.'+p.art)||'[]');
    return saved.filter(item=>typeof item?.label==='string' && safeURL(item.url));
  }catch{return []}
}
function resourceLink({label,url}){
  const link=document.createElement('a');
  link.href=url;
  link.target='_blank';
  link.className='under';
  link.rel='noopener noreferrer';
  link.textContent=label+' ↗';
  link.title=url;
  return link;
}
function showLinks(){
  const list=$('#saved');
  list.replaceChildren();
  bookmarks.forEach(({label,url},index)=>{
    const item=document.createElement('li');
    const link=resourceLink({label,url});
    const remove=document.createElement('button');
    remove.textContent='Remove';
    remove.setAttribute('aria-label','Remove '+label);
    remove.onclick=()=>{
      if(saveLinks(bookmarks.filter((_,i)=>i!==index)))feedback.textContent='Link removed.';
    };
    item.append(link,remove);
    list.append(item);
  });
}
function showGuide(name){
  const p=projects.find(project=>project.name===name);
  selectedProject=p;
  $('#guide').innerHTML=`<h3>${p.name}</h3><p>${p.steps}</p>
    <div class="group">${p.links.map(([label,url])=>`<a class="under" href="${url}">${label} ↗</a>`).join('')}</div>
    <details><summary>${p.faq[0]}</summary><p>${p.faq[1]}</p></details>
    <button class="under">Full case study ↗</button>`;
  $('#guide button').onclick=()=>openProject(p);
  bookmark.reset();
  feedback.textContent='';
  bookmarks=readLinks(p);
  showLinks();
}
choices($('#helpTabs'),projects.map(p=>p.name),showGuide);
bookmark.onsubmit=event=>{
  event.preventDefault();
  const label=bookmark.elements.label.value.trim();
  const url=safeURL(bookmark.elements.url.value.trim());
  if(!label||!url){feedback.textContent='Enter a name and a valid HTTPS address.';return}
  if(bookmarks.some(item=>item.url===url)){feedback.textContent='Already saved for this project.';return}
  if(saveLinks([...bookmarks,{label,url}])){
    bookmark.reset();
    feedback.textContent='Saved for '+selectedProject.name+'.';
  }
};
