/* Shared upper-right lighting for the activity page and the game. */
(()=>{
  const LIGHT={x:-1.48,y:.90};
  const STYLE={resolution:1.5,nearBlur:2.4,middleBlur:5.2,farBlur:8.6,color:'9,62,29',actorLength:.48};
  const masks=new Map();
  function canvasFor(bounds){
    const canvas=document.createElement('canvas');
    canvas.width=Math.ceil(bounds.width*STYLE.resolution);canvas.height=Math.ceil(bounds.height*STYLE.resolution);
    const ctx=canvas.getContext('2d');
    ctx.setTransform(STYLE.resolution,0,0,STYLE.resolution,-bounds.left*STYLE.resolution,-bounds.top*STYLE.resolution);
    return {canvas,ctx};
  }
  function boundsOf(points,pad){
    const left=Math.floor(Math.min(...points.map(p=>p[0]))-pad),top=Math.floor(Math.min(...points.map(p=>p[1]))-pad);
    return {left,top,width:Math.ceil(Math.max(...points.map(p=>p[0]))+pad-left),height:Math.ceil(Math.max(...points.map(p=>p[1]))+pad-top)};
  }
  function gradient(ctx,direction,from,to,stops){
    const g=ctx.createLinearGradient(direction[0]*from,direction[1]*from,direction[0]*to,direction[1]*to);
    stops.forEach(([at,color])=>g.addColorStop(at,color));return g;
  }
  function soften(raw,bounds,vector,points,{blur=0,strength=1,radii=[STYLE.nearBlur,STYLE.middleBlur,STYLE.farBlur]}={}){
    const length=Math.hypot(...vector)||1,direction=vector.map(v=>v/length);
    const projections=points.map(([x,y])=>x*direction[0]+y*direction[1]);
    const from=Math.min(...projections),to=Math.max(from+1,...projections);
    const output=canvasFor(bounds);
    // Weighted near/middle/far layers: the far end is softer and completely transparent.
    const bands=[[[0,1],[.5,0],[1,0]],[[0,0],[.5,1],[1,0]],[[0,0],[.5,0],[1,1]]];
    radii.forEach((radius,index)=>{
      const layer=canvasFor(bounds),c=layer.ctx;
      c.filter=`blur(${(radius+blur)*STYLE.resolution}px)`;
      c.drawImage(raw,bounds.left,bounds.top,bounds.width,bounds.height);c.filter='none';
      c.globalCompositeOperation='source-in';
      c.fillStyle=gradient(c,direction,from,to,[[0,.44],[.25,.40],[.55,.27],[.8,.11],[1,0]].map(([at,alpha])=>[at,`rgba(${STYLE.color},${alpha*strength})`]));
      c.fillRect(bounds.left,bounds.top,bounds.width,bounds.height);
      c.globalCompositeOperation='destination-in';
      c.fillStyle=gradient(c,direction,from,to,bands[index].map(([at,alpha])=>[at,`rgba(0,0,0,${alpha})`]));
      c.fillRect(bounds.left,bounds.top,bounds.width,bounds.height);
      output.ctx.drawImage(layer.canvas,bounds.left,bounds.top,bounds.width,bounds.height);
    });
    return {...bounds,canvas:output.canvas};
  }
  function footprint(outlines,vector,blur=0){
    const points=outlines.flat(),bounds=boundsOf(points,(STYLE.farBlur+blur)*3+4),raw=canvasFor(bounds);
    raw.ctx.fillStyle='#000';raw.ctx.beginPath();
    outlines.forEach(polygon=>{polygon.forEach(([x,y],i)=>i?raw.ctx.lineTo(x,y):raw.ctx.moveTo(x,y));raw.ctx.closePath()});raw.ctx.fill();
    return soften(raw.canvas,bounds,vector,points,{blur});
  }
  function actor(image,frame,unit,extraBlur=0){
    const blur=Math.round(extraBlur),key=[image.src,frame.x,frame.y,frame.w,frame.h,frame.cx,frame.foot,!!frame.mirror,JSON.stringify(frame.groundLine||null),unit.toFixed(5),blur].join(':');
    if(masks.has(key)){const value=masks.get(key);masks.delete(key);masks.set(key,value);return value}
    const vx=LIGHT.x*STYLE.actorLength,vy=LIGHT.y*STYLE.actorLength,width=frame.groundLine?1:(frame.mirror?-.78:.78);
    const line=frame.groundLine,slope=line?(line[1][1]-line[0][1])/(line[1][0]-line[0][0]):0;
    const intercept=line?line[0][1]-slope*line[0][0]:frame.foot;
    const project=(x,y)=>[((x-frame.cx)*width+(slope*x+intercept-y)*vx)*unit,
      (slope*x+intercept-frame.foot+(slope*x+intercept-y)*vy)*unit];
    const corners=[[frame.x,frame.y],[frame.x+frame.w,frame.y],[frame.x+frame.w,frame.y+frame.h],[frame.x,frame.y+frame.h]].map(([x,y])=>project(x,y));
    const bounds=boundsOf(corners,(STYLE.farBlur+blur)*3+4),raw=canvasFor(bounds),c=raw.ctx;
    c.transform(unit*(width+slope*vx),unit*slope*(1+vy),-unit*vx,-unit*vy,(-frame.cx*width+intercept*vx)*unit,(intercept-frame.foot+intercept*vy)*unit);
    c.drawImage(image,frame.x,frame.y,frame.w,frame.h,frame.x,frame.y,frame.w,frame.h);
    const vector=[vx*frame.h*unit,vy*frame.h*unit],mask=soften(raw.canvas,bounds,vector,corners,{blur,strength:1.02,radii:[1.1,2.8,5.5]});
    masks.set(key,mask);if(masks.size>96)masks.delete(masks.keys().next().value);return mask;
  }
  function draw(ctx,mask){ctx.drawImage(mask.canvas,mask.left,mask.top,mask.width,mask.height)}
  function contact(ctx,points,opacity){
    if(opacity<.005)return;
    ctx.save();ctx.filter='blur(1.1px)';ctx.fillStyle=`rgba(${STYLE.color},${.37*opacity})`;
    points.forEach(([x,y])=>{ctx.beginPath();ctx.ellipse(x,y,4.8,2.1,0,0,Math.PI*2);ctx.fill()});ctx.restore();
  }
  window.HopegooShadows={LIGHT,STYLE,footprint,actor,draw,contact};
})();
