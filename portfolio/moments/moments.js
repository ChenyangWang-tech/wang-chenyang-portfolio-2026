(() => {
  'use strict';
  const box=document.getElementById('moments');
  if(!box)return;
  const base=new URL('.', document.currentScript.src);
  const url=name=>new URL(name,base).href;
  const items=[
    ['cliffs.jpg',54],['game'],['canal.jpg',58],['aurora.jpg',55],
    ['unity'],['spring.jpg',53],['ceiling.jpg',49],['particles'],
    ['lake.jpg',43],['cheesecake.jpg',56],['gesture'],['colosseum.jpg',55]
  ];
  const belt=document.createElement('div');
  belt.className='m-belt';
  box.append(belt);
  let visible=false,offset=0,width=0,raf=0,last=0;
  const videos=[];
  const running=()=>visible&&!document.hidden;
  function syncVideo(v){
    if(!running()||!v.near){v.pause();return}
    if(!v.src)v.src=url(v.dataset.clip+'-loop.mp4');
    if(v.paused)v.play().catch(()=>{});
  }
  const near=new IntersectionObserver(rows=>{
    for(const row of rows){
      const tile=row.target;
      if(tile.tagName==='VIDEO'){
        tile.near=row.isIntersecting;
        if(tile.near&&!tile.poster)tile.poster=url(tile.dataset.clip+'.jpg');
        syncVideo(tile);
      }else if(row.isIntersecting){
        tile.src=url(tile.dataset.photo);
        near.unobserve(tile);
      }
    }
  },{root:box,rootMargin:'0px 480px'});
  for(const [name,focus] of items){
    const tile=document.createElement(focus?'img':'video');
    tile.className='m-tile';
    tile.draggable=false;
    if(focus){
      tile.alt='';tile.decoding='async';tile.dataset.photo=name;
      tile.style.objectPosition='50% '+focus+'%';
    }else{
      tile.dataset.clip=name;
      tile.defaultMuted=tile.muted=tile.loop=tile.playsInline=true;
      tile.disablePictureInPicture=true;
      tile.preload='none';
      videos.push(tile);
    }
    belt.append(tile);
  }
  // Transform the entire row so neighboring frames always share a pixel edge.
  function draw(){belt.style.transform='translate3d('+(-offset)+'px,0,0)'}
  function measure(){
    const next=belt.children[1].getBoundingClientRect().left-belt.children[0].getBoundingClientRect().left;
    if(width)offset*=next/width;
    width=next;draw();
  }
  new ResizeObserver(measure).observe(belt);
  measure();
  function tick(now){
    if(!running())return;
    offset+=Math.min(60,now-last)*(innerWidth<700 ? .026 : .036);
    last=now;
    if(width && offset>=width){
      offset-=width;
      belt.append(belt.firstElementChild);
    }
    draw();
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);
    videos.forEach(syncVideo);
    if(running()){last=performance.now();raf=requestAnimationFrame(tick)}
  }
  new IntersectionObserver(([row],observer)=>{
    if(!row.isIntersecting)return;
    for(const tile of belt.children)near.observe(tile);
    observer.disconnect();
  },{rootMargin:'400px 0px'}).observe(box);
  new IntersectionObserver(([row])=>{visible=row.isIntersecting;sync()}).observe(box);
  document.addEventListener('visibilitychange',sync);
})();
