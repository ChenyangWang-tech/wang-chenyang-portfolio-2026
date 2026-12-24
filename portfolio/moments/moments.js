(() => {
  'use strict';
  const box = document.getElementById('moments');
  if (!box) return;
  const base = new URL('.',document.currentScript.src);
  const url = file => new URL(file,base).href;
  // Photos keep the original framing in the viewer. The percentage sets the thumbnail focus.
  const items = [
    {file:'cliffs.jpg', zh:'白崖海岸', en:'Chalk cliffs', focus:54},
    {id:'game', zh:'游戏场景实录', en:'Gameplay recording', length:'02:04'},
    {file:'canal.jpg', zh:'雨前的威尼斯', en:'Venice before the rain', focus:58},
    {file:'aurora.jpg', zh:'极光之夜', en:'A night under the aurora', focus:55},
    {id:'unity', zh:'Unity 场景搭建', en:'Unity scene building', length:'00:16'},
    {file:'spring.jpg', zh:'波提切利《春》', en:'Botticelli’s Primavera', focus:53},
    {file:'ceiling.jpg', zh:'圣家堂的光', en:'Light in the Sagrada Família', focus:49},
    {id:'particles', zh:'手势与粒子', en:'Gesture particles', length:'00:34'},
    {file:'lake.jpg', zh:'雪山与湖', en:'Snow peaks by the water', focus:43},
    {file:'cheesecake.jpg', zh:'巴斯克芝士蛋糕', en:'Basque cheesecake', focus:56},
    {id:'gesture', zh:'体感交互实验', en:'Motion experiments', length:'00:40'},
    {file:'colosseum.jpg', zh:'罗马斗兽场', en:'The Colosseum', focus:55}
  ];
  const photos=items.filter(item=>item.file);
  const icon = d => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
  const pauseIcon = icon('M8 5v14M16 5v14');
  const playIcon = icon('M6 4l13 8-13 8z');
  box.innerHTML = '<div class="m-bar"><h3 id="m-title"></h3><div class="m-tools">'+
    '<button type="button">'+icon('M20 12H4m7-7-7 7 7 7')+'</button>'+
    '<button type="button"></button>'+
    '<button type="button">'+icon('M4 12h16m-7-7 7 7-7 7')+'</button></div></div>'+
    '<div class="m-belt"></div>';
  const belt = box.querySelector('.m-belt');
  const [prev,toggle,next] = box.querySelectorAll('.m-tools button');
  const viewer = document.createElement('dialog');
  viewer.id='m-view';
  viewer.setAttribute('aria-labelledby','m-caption');
  viewer.innerHTML='<div class="m-toolbar"><span id="m-caption"></span><button type="button" autofocus>'+icon('M5 5l14 14M19 5 5 19')+'</button></div>';
  document.body.append(viewer);
  const close = viewer.querySelector('button');
  const paging=document.createElement('div');
  paging.className='m-pages';
  paging.innerHTML='<button type="button">'+icon('M20 12H4m7-7-7 7 7 7')+'</button><small></small><button type="button">'+icon('M4 12h16m-7-7 7 7-7 7')+'</button>';
  close.before(paging);
  const [back,forward]=paging.querySelectorAll('button');
  let photoIndex=-1,touch=null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType);
  let nearby=false;
  let step=0,offset=0,glide=0,visible=false,hover=false,focus=false,drag=null;
  let paused=reduced.matches,hold=0,blocked=false,active=null,raf=0,last=0;
  const cards=items.map((item,i)=>{
    const card=document.createElement('button');
    card.className='m-card';
    const art=document.createElement('span');
    art.className='m-art';
    const media=document.createElement(item.id?'video':'img');
    if(item.id){
      media.defaultMuted=true;
      media.muted=true;
      media.loop=true;
      media.playsInline=true;
      media.preload='none';
      media.disablePictureInPicture=true;
    }else{
      media.alt='';
      media.decoding='async';
      media.style.objectPosition='50% '+item.focus+'%';
      media.draggable=false;
    }
    media.setAttribute('aria-hidden','true');
    art.append(media);
    card.append(art);
    card.insertAdjacentHTML('beforeend','<span class="m-meta"><span class="m-title"></span><span class="m-length"></span></span>');
    card.type='button';
    card.onclick=e=>{if(!blocked||!e.detail) openItem(item)};
    card.onfocus=()=>{
      if(!card.matches(':focus-visible'))return;
      focus=true;
      offset=i*step;glide=0;paint();sync();
    };
    card.onblur=()=>{focus=false;sync()};
    belt.append(card);
    return {item,card,media,inView:false};
  });
  function lang(){return document.documentElement.lang==='en'?'en':'zh'}
  function label(button,name){button.title=name;button.setAttribute('aria-label',name)}
  function translate(){
    const en=lang()==='en';
    box.querySelector('h3').textContent=en?'Beyond work':'工作之外';
    label(prev,en?'Previous':'上一项');label(next,en?'Next':'下一项');
    label(close,en?'Close':'关闭');
    label(back,en?'Previous photo':'上一张照片');label(forward,en?'Next photo':'下一张照片');
    label(toggle,paused?(en?'Resume scrolling':'继续滚动'):(en?'Pause scrolling':'暂停滚动'));
    toggle.innerHTML=paused?playIcon:pauseIcon;
    for(const {item,card} of cards){
      card.querySelector('.m-title').textContent=item[lang()];
      const meta=card.querySelector('.m-length');
      if(item.id)meta.innerHTML=playIcon+item.length;
      else meta.innerHTML=icon('M6 18 18 6M7 6h11v11');
      card.setAttribute('aria-label',(item.id?(en?'Play · ':'播放 · '):(en?'View · ':'查看 · '))+item[lang()]);
    }
  }
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
  function showPhoto(index){
    photoIndex=(index+photos.length)%photos.length;
    const photo=photos[photoIndex];
    viewer.querySelector('#m-caption').textContent=photo[lang()];
    paging.querySelector('small').textContent=(photoIndex+1)+' / '+photos.length;
    active.alt=photo[lang()];
    active.src=url(photo.file);
  }
  back.onclick=()=>showPhoto(photoIndex-1);
  forward.onclick=()=>showPhoto(photoIndex+1);
  viewer.onkeydown=e=>{
    if(paging.hidden || !['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    showPhoto(photoIndex+(e.key==='ArrowLeft'?-1:1));
  };
  viewer.ontouchstart=e=>{
    touch=e.touches.length===1 && e.target===active && !paging.hidden ? e.touches[0] : null;
  };
  viewer.ontouchend=e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy))showPhoto(photoIndex+(dx<0?1:-1));
    touch=null;
  };
  function openItem(item){
    if(viewer.open)return;
    paging.hidden=!!item.id;
    viewer.querySelector('#m-caption').textContent=item[lang()];
    active=document.createElement(item.id?'video':'img');
    if(item.id){
      active.controls=true;active.muted=true;active.defaultMuted=true;active.playsInline=true;
      active.poster=url(item.id+'.jpg');
      active.src=url(item.id+'.mp4');
    }else showPhoto(photos.indexOf(item));
    viewer.append(active);viewer.showModal();sync();
    if(item.id)active.play().catch(()=>{});
  }
  close.onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  viewer.onclose=()=>{
    if(active?.tagName==='VIDEO'){active.pause();active.removeAttribute('src');active.load()}
    active?.remove();active=null;hold=performance.now()+700;sync();
  };
  // Wrap each card just off-screen. No duplicated players or reset at the seam.
  const mod=(n,m)=>((n%m)+m)%m;
  function paint(){
    if(!step)return;
    const span=step*items.length;
    offset=mod(offset,span);
    for(let i=0;i<cards.length;i++){
      const x=mod(i*step-offset+step,span)-step;
      cards[i].card.style.transform='translate3d('+x+'px,0,0)';
    }
  }
  function measure(){
    const progress=step?offset/step:-.28;
    step=cards[0].card.getBoundingClientRect().width+Math.min(22,Math.max(12,belt.clientWidth*.012));
    offset=progress*step;
    paint();
  }
  new ResizeObserver(measure).observe(belt);
  measure();
  function running(){return visible&&!document.hidden&&!viewer.open}
  function tick(now){
    raf=0;
    if(!running()||drag)return;
    const dt=Math.min(60,now-last);last=now;
    if(glide){
      const delta=Math.abs(glide)<.4?glide:glide*(1-Math.exp(-dt/88));
      offset+=delta;glide-=delta;
    }else if(!paused&&!hover&&!focus&&now>=hold){
      offset+=dt*(belt.clientWidth < 700 ? .026 : .036);
    }
    paint();
    if(glide||(!paused&&!hover&&!focus))raf=requestAnimationFrame(tick);
  }
  function preview(entry){
    const {media,item,inView}=entry;
    if(!item.id)return;
    if(paused||!running()||!inView||saveData){media.pause();return}
    if(!media.src)media.src=url(item.id+'-loop.mp4');
    if(media.paused)media.play().catch(()=>{});
  }
  function sync(){
    cancelAnimationFrame(raf);last=performance.now();
    if(running()&&!drag)raf=requestAnimationFrame(tick);
    cards.forEach(preview);
  }
  const tiles=new IntersectionObserver(entries=>{
    for(const row of entries){
      const entry=cards.find(c=>c.card===row.target);
      entry.inView=row.isIntersecting;
      if(entry.inView&&entry.item.file&&nearby&&!entry.media.src)entry.media.src=url(entry.item.file);
      preview(entry);
    }
  },{root:belt,rootMargin:'0px 320px'});
  for(const {card} of cards)tiles.observe(card);
  new IntersectionObserver(([row],observer)=>{
    if(!row.isIntersecting)return;
    nearby=true;
    for(const {media,item,inView} of cards){
      if(item.id)media.poster=url(item.id+'.jpg');
      else if(!media.src && inView)media.src=url(item.file);
    }
    observer.disconnect();
  },{rootMargin:'340px 0px'}).observe(box);
  new IntersectionObserver(([row])=>{visible=row.isIntersecting;sync()}).observe(belt);
  document.addEventListener('visibilitychange',sync);
  function advance(dir){
    hold=performance.now()+1800;
    const target=(Math.round((offset+glide)/step)+dir)*step;
    if(reduced.matches){offset=target;glide=0;paint()}else glide=target-offset;
    sync();
  }
  prev.onclick=()=>advance(-1);next.onclick=()=>advance(1);
  toggle.onclick=()=>{paused=!paused;hold=0;hover=false;glide=0;translate();sync()};
  reduced.onchange=()=>{paused=reduced.matches;translate();sync()};
  belt.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;sync()}};
  belt.onpointerleave=e=>{if(e.pointerType==='mouse'){hover=false;sync()}};
  belt.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,offset};glide=0;blocked=false;
  };
  belt.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=drag.x-e.clientX;
    if(!blocked&&Math.abs(dx)<6)return;
    if(!blocked)belt.setPointerCapture(e.pointerId);
    blocked=true;
    offset=drag.offset+dx;
    paint();
  };
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    drag=null;hold=performance.now()+1100;sync();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  belt.onlostpointercapture=release;
})();
