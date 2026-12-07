const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const names = ['Inputs','Processes','Outputs','Outcomes','Impact'];
let slides, canvas;
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
let page = 0, step = 0, openingMotion, activeTimeline;

function imagePath(n) {
  const file = {2: 'slide-02-name-fixed', 5: 'slide-05-labels', 8: 'slide-08-ppt-original'}[n]
    || 'slide-' + String(n).padStart(2, '0');
  return './assets/v22/' + file + '.webp';
}
function image(n, className, description = '') {
  const node = new Image();
  node.className = className;
  node.alt = description;
  node.draggable = false;
  node.src = imagePath(n);
  return node;
}
function sizeStage() {
  const scale = Math.min(innerWidth / 1600, stage.clientHeight / 900);
  stage.style.setProperty('--scale',scale);
}
function limit(n) { return n===layout.cover.page ? 2 : layout.timelines[n]?.stages.length-1 || 0; }
function go(n,k) {
  const hash = '#/'+n+(k?'?clicks='+k:'');
  if(location.hash!==hash) location.hash=hash;
  render();
}
function next(dir) {
  if(dir>0 && step<limit(page)) go(page,step+1);
  else if(dir<0 && step>0) go(page,step-1);
  else if(page+dir>=1 && page+dir<=layout.pages) go(page+dir,dir<0?limit(page-1):0);
}
function box(node,[x,y,w,h]) {
  Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
}
function makeCover() {
  const layer = document.createElement('div');
  layer.className='cover-layer';
  const title=document.createElement('div');
  title.className='cover-title';
  title.textContent=slides[page-1].text.split('\n')[0].trim();
  layer.append(logoTemplate.content.cloneNode(true),title);
  canvas.append(layer);
  openingMotion=drawSchneiderMark(layer.querySelector('.se-mark'),gsap,DrawSVGPlugin);
}
function makeTimeline(config) {
  const component=document.createElement('impact-timeline');
  component.setAttribute('orientation',config.orientation);
  const pane=document.createElement('div');
  pane.className='event-window';
  component.className='model';
  const label=document.createElement('div');
  label.className='model-label';label.textContent=config.label;
  const heading=document.createElement('h1');
  heading.className='model-title';heading.textContent=config.title;
  component.append(label,heading);
  for (const [name,date,narrative,measure] of config.stages) {
    const card=document.createElement('section');card.className='event-detail';
    const sub=document.createElement('div');sub.className='stage-label';sub.textContent=name+' · '+date;
    const copy=document.createElement('div');copy.className='stage-copy';
    for(const text of [narrative,measure]){const para=document.createElement('p');para.textContent=text;copy.append(para)}
    card.append(sub,copy);pane.append(card);
  }
  const rail=document.createElement('nav');
  rail.className='event-track';rail.setAttribute('aria-label','Select a Theory of Change stage');
  rail.innerHTML='<svg aria-hidden="true"><line x1="10%" x2="90%" y1="10" y2="10" stroke="#41634e" stroke-width="2"/><line class="event-ink" x1="10%" x2="10%" y1="10" y2="10" stroke="#9eeab4" stroke-width="2"/><circle class="event-marker" cx="10%" cy="10" r="5" fill="#a1f2b8"/></svg>';
  names.forEach((n,i)=>{const b=document.createElement('button');b.className='event-stop';b.type='button';b.value=i;b.textContent=n;rail.append(b)});
  const summary=document.createElement('div');
  summary.className='timeline-summary';
  for (const [name,date,narrative,measure] of config.stages) {
    const column=document.createElement('article');
    for (const [tag,text] of [['h2',name],['time',date],['p',narrative],['p',measure]]) {
      const line=document.createElement(tag);
      line.textContent=text;
      column.append(line);
    }
    summary.append(column);
  }
  component.append(pane,summary,rail);
  canvas.append(component);
  // Keep the overview at the same final stop as the original animation.
  const finish = () => {
    const last = config.stages.length-1;
    component.classList.toggle('overview', component.position === component.pageSize*last);
  };
  pane.addEventListener('scroll',finish);
  return component;
}
function referencePage(n) {
  const sheet = document.createElement('section');
  sheet.className = 'citations';
  const heading = document.createElement('h1');
  heading.textContent = 'References';
  const list = document.createElement('ul');
  list.setAttribute('aria-label', 'APA 7 references');
  for (const id of references[n]) {
    const entry = referenceEntries[id];
    const item = document.createElement('li');
    item.append(entry.author + ' ');
    const title = document.createElement('em');
    title.textContent = entry.title;
    item.append(title, entry.type ? ' [' + entry.type + ']. ' : '. ', sourceLink(entry, entry.url));
    list.append(item);
  }
  sheet.append(heading, list);
  return sheet;
}

function sourceLink(entry, text) {
  const link = document.createElement('a');
  link.href = entry.url;
  link.textContent = text;
  link.title = entry.title;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function updateSlideSources(n) {
  const strip = document.getElementById('slide-sources');
  const ids = slideSources[n] || [];
  strip.hidden = !ids.length;
  document.body.classList.toggle('has-slide-sources', !!ids.length);
  strip.replaceChildren();
  if (ids.length) {
    // All entries on a given slide currently share one group author.
    const first = referenceEntries[ids[0]].author.match(/^(.*?)\. \(/);
    strip.append('(' + first[1] + ', ');
    ids.forEach((id, i) => {
      const entry = referenceEntries[id];
      const year = entry.author.match(/\((n\.d\.|\d{4}[a-z]?)(?:, .*?)?\)\.$/)[1];
      if (i) strip.append(', ');
      strip.append(sourceLink(entry, year));
    });
    strip.append(')');
  }
  sizeStage();
}

// Bounds of the original title or chart in the 1600 × 900 export.
const reveals={
  4:[40,266,1330,155],7:[34,282,1450,260],14:[35,350,1080,160],17:[35,352,1510,226],
  8:[650,250,930,575],9:[820,230,750,555],11:[20,110,775,555],18:[65,165,1465,622]
};
function startPage(n) {
  // Remove an interrupted exit before starting another. The active page alone
  // handles controls even while the preceding page is still visible.
  stage.querySelector('.leaving')?.remove();
  const previous=stage.querySelector('.frame');
  const frame=document.createElement('div');
  frame.className='frame';
  canvas=document.createElement('div');canvas.className='canvas';
  if(references[n])canvas.classList.add('reference-canvas');
  frame.append(canvas);stage.append(frame);
  if(previous && !reduceMotion.matches) {
    previous.inert=true;previous.setAttribute('aria-hidden','true');
    previous.classList.add('leaving');frame.classList.add('entering');
    previous.addEventListener('animationend',e=>{if(e.target===previous)previous.remove()});
    // Switching reduced-motion on mid-transition cancels CSS animations.
    previous.addEventListener('animationcancel',e=>{if(e.target===previous && e.animationName==='page-out')previous.remove()});
  } else previous?.remove();
}
function addReveal(n) {
  if(!reveals[n] || reduceMotion.matches)return;
  const veil=document.createElement('div');veil.className='region-reveal';
  veil.setAttribute('aria-hidden','true');box(veil,reveals[n]);canvas.append(veil);
  veil.addEventListener('animationend',()=>veil.remove(),{once:true});
}
function render() {
  if(!slides)return;
  const match=location.hash.match(/^#\/(\d+)(?:\?(?:clicks=)?(\d+))?$/);
  const n=Math.max(1,Math.min(layout.pages,Number(match?.[1])||1));
  const k=Math.max(0,Math.min(limit(n),Number(match?.[2])||0));
  const changed=n!==page;
  if(changed){
    openingMotion?.kill();
    page=n;activeTimeline=null;
    updateSlideSources(n);
    startPage(n);
    const sheet=document.getElementById('sheet-'+n);
    if(sheet) {
      canvas.classList.add('reading-canvas');
      canvas.append(sheet.content.cloneNode(true));
      addReveal(n);
    } else if(layout.timelines[n]) {
      canvas.classList.add('timeline-canvas');
      activeTimeline=makeTimeline(layout.timelines[n]);
    } else if(references[n])canvas.append(referencePage(n));
    else {
      const base=image(n,'slide-image',slides[n-1].text.replace('77th December','7th December') || 'Presentation slide '+n);
      base.addEventListener('error',()=>{if(!base.isConnected)return;const msg=document.createElement('p');msg.className='load-error';msg.textContent='Slide '+n+' could not be loaded.';base.parentElement.append(msg)});
      canvas.append(base);
      for (const ref of slides[n-1].links) {
        const href=new URL(ref.url);
        if(!['http:','https:'].includes(href.protocol))continue;
        const link=document.createElement('a');link.className='ref-link';
        link.href=href.href;link.target='_blank';link.rel='noopener noreferrer';
        link.setAttribute('aria-label',href.href);
        const [x,y,w,h]=ref.rect;box(link,[1600*x,900*y,1600*w,900*h]);canvas.append(link);
      }
      addReveal(n);
    }
    if(n===layout.cover.page) makeCover();
  }
  if(changed || k!==step){
    step=k;
    if(activeTimeline)activeTimeline.select(k,changed);
    const layer=canvas.querySelector('.cover-layer');
    if(layer){layer.classList.toggle('speaking',k>0);layer.classList.toggle('cover-complete',k===2);}
    status.textContent='Slide '+n+' of '+layout.pages+(activeTimeline?', '+names[k]:'');
  }
}
stage.addEventListener('timeline-select',e=>{
  // From the full model, select Impact again to read its narrative at speaking size.
  if(activeTimeline && step===limit(page) && e.detail===step){
    activeTimeline.classList.toggle('overview');
  } else go(page,e.detail);
});
let pointer,skipClick=false;
stage.addEventListener('pointerdown',e=>{
  skipClick=false;
  if(e.isPrimary && e.button===0 && !e.target.closest('.event-track'))pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
});
stage.addEventListener('pointercancel',()=>{pointer=null;});
stage.addEventListener('pointerup',e=>{
  if(pointer?.id!==e.pointerId)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
  if(Math.abs(dx)>Math.max(32,stage.getBoundingClientRect().width*.05) && Math.abs(dx)>Math.abs(dy)*1.25){
    skipClick=true;next(dx<0?1:-1);
  }
});
stage.addEventListener('click',e=>{if(!skipClick && !e.target.closest('a,button,.event-track'))next(1);skipClick=false;});
addEventListener('keydown',e=>{
  if(e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey)return;
  if(e.key===' ' && e.target.closest?.('button'))return;
  if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();next(1);}
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();next(-1);}
  else if(e.key==='Home')go(1,0);else if(e.key==='End')go(layout.pages,0);
});
addEventListener('resize',sizeStage);
addEventListener('hashchange',render);
sizeStage();
fetch('./assets/v22/slides.json?v=ppt-original-2222ec3')
  .then(response=>{if(!response.ok)throw new Error();return response.json()})
  .then(data=>{if(data.length!==layout.pages)throw new Error();slides=data;render()})
  .catch(()=>{status.removeAttribute('id');status.className='load-error';status.textContent='The presentation could not be loaded. Please reload.'});
