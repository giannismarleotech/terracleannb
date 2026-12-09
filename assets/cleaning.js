(() => {
  const canvas = document.getElementById('cleaning-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const W = 695, H = 440;
  const left = 22, top = 68, width = 651, rowHeight = 82;
  const clean = document.createElement('canvas');
  const dirty = document.createElement('canvas');
  clean.width = dirty.width = W;
  clean.height = dirty.height = H;
  let seed = 41;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function surface(target, stained) {
    const c = target.getContext('2d');
    c.fillStyle = stained ? '#3d493e' : '#6e7775';
    c.fillRect(left,top,width,328);
    for (let row=0; row<4; row++) {
      for (let col=0; col<6; col++) {
        const x=left+col*108.5+3, y=top+row*rowHeight+3;
        const g=c.createLinearGradient(x,y,x+90,y+76);
        g.addColorStop(0,stained?'#667059':'#dddcd3');
        g.addColorStop(1,stained?'#4c5848':'#b3b7b2');
        c.fillStyle=g;
        c.beginPath();c.roundRect(x,y,102.5,76,1.5);c.fill();
        c.strokeStyle=stained?'#7b836230':'#ffffff65';c.lineWidth=1;c.stroke();
        for (let n=0;n<230;n++) {
          const px=x+random()*101,py=y+random()*75;
          c.fillStyle=stained?(n%2?'#8c99653b':'#273b3028'):'#66726b22';
          c.beginPath();c.arc(px,py,stained?.5+random()*2.5:.3+random()*.9,0,Math.PI*2);c.fill();
        }
      }
    }
  }
  surface(clean,false);surface(dirty,true);
  let frame=0, elapsed=0, previous=0, visible=false;
  const cycle=11500, pass=2100;
  function render(time) {
    ctx.clearRect(0,0,W,H);
    const background=ctx.createLinearGradient(0,0,W,H);
    background.addColorStop(0,'#213e57');background.addColorStop(1,'#0d2441');
    ctx.fillStyle=background;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.shadowColor='#06172c88';ctx.shadowBlur=18;ctx.shadowOffsetY=10;ctx.drawImage(clean,0,0);ctx.restore();
    const t=time%cycle;
    const cleaningTime=Math.max(0,Math.min(t-600,pass*4));
    const row=Math.min(3,Math.floor(cleaningTime/pass));
    const phase=(cleaningTime-row*pass)/pass;
    const travel=Math.min(1,phase/.88);
    const progress=travel*travel*(3-2*travel);
    const reverse=row%2===1;
    const x=left+width*(reverse?1-progress:progress);
    const turn=Math.max(0,(phase-.88)/.12);
    const y=top+rowHeight*row+rowHeight/2+(row<3?rowHeight*turn*turn*(3-2*turn):0);
    const done=t>=9000 || reduced.matches;
    const reset=t>10300?(t-10300)/1200:0;
    ctx.save();ctx.beginPath();
    if (!done) {
      for (let r=0;r<4;r++) {
        if (r<row) continue;
        if (r>row) ctx.rect(left,top+r*rowHeight,width,rowHeight);
        else ctx.rect(reverse?left:x,top+r*rowHeight,reverse?x-left:left+width-x,rowHeight);
      }
      ctx.clip();ctx.drawImage(dirty,0,0);
    }
    ctx.restore();
    if(reset>0 && !reduced.matches){ctx.globalAlpha=reset;ctx.drawImage(dirty,0,0);ctx.globalAlpha=1;}
    // A soft wet reflection follows the cleaned surface.
    if(!reduced.matches && t>600 && t<9300) {
      ctx.save();ctx.beginPath();ctx.rect(left,top,width,328);ctx.clip();
      const wet=ctx.createLinearGradient(x-40,0,x+40,0);
      wet.addColorStop(0,'#b4edff00');wet.addColorStop(.5,'#c7efff32');wet.addColorStop(1,'#b4edff00');
      ctx.fillStyle=wet;ctx.fillRect(x-40,top+row*rowHeight,80,rowHeight);
      ctx.restore();
    }
    if(t>600 && t<9000 && !reduced.matches) {
      const fade=Math.min(1,(t-600)/150,(9000-t)/200);
      ctx.save();ctx.globalAlpha=fade;
      const nozzleX=x+55,nozzleY=y-68;
      const fan=ctx.createLinearGradient(nozzleX,nozzleY,x,y);
      fan.addColorStop(0,'#e8fbffcc');fan.addColorStop(.7,'#8bdcff88');fan.addColorStop(1,'#e3faff18');
      ctx.fillStyle=fan;ctx.beginPath();ctx.moveTo(nozzleX,nozzleY);ctx.lineTo(x-7,y-rowHeight/2);ctx.quadraticCurveTo(x-19,y,x-7,y+rowHeight/2);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#d3f5ff80';ctx.lineWidth=1.2;
      for(let i=0;i<8;i++){const dy=-36+i*10;ctx.beginPath();ctx.moveTo(nozzleX,nozzleY);ctx.lineTo(x-6,y+dy);ctx.stroke();}
      // Fine spray stays close to the impact point.
      for(let i=0;i<24;i++){
        const life=(t/380+i*.618)%1;
        const direction=i*2.399;
        const px=x+Math.cos(direction)*life*21;
        const py=y+Math.sin(direction)*life*47;
        ctx.globalAlpha=fade*(1-life)*.65;ctx.fillStyle='#dff7ff';
        ctx.beginPath();ctx.arc(px,py,.8+life,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=fade;
      ctx.lineCap='round';
      ctx.strokeStyle='#06152b66';ctx.lineWidth=15;
      ctx.beginPath();ctx.moveTo(nozzleX+110,nozzleY-105);ctx.lineTo(nozzleX+5,nozzleY+4);ctx.stroke();
      ctx.strokeStyle='#b8cbd8';ctx.lineWidth=7;
      ctx.beginPath();ctx.moveTo(nozzleX+106,nozzleY-110);ctx.lineTo(nozzleX,nozzleY);ctx.stroke();
      ctx.strokeStyle='#edf6fc';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(nozzleX+105,nozzleY-111);ctx.lineTo(nozzleX-1,nozzleY-2);ctx.stroke();
      ctx.strokeStyle='#10233d';ctx.lineWidth=13;
      ctx.beginPath();ctx.moveTo(nozzleX+10,nozzleY-10);ctx.lineTo(nozzleX,nozzleY);ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle='#c1d7e9';ctx.font='500 13px Arial';ctx.textAlign='left';
    ctx.fillText('TERRASREINIGING',left,34);
    ctx.textAlign='right';ctx.fillStyle='#89d7f4';
    ctx.fillText(done && reset===0?'Een fris resultaat':'Grondig, strook voor strook',W-left,34);
  }
  function tick(now) {
    if(previous) elapsed+=Math.min(now-previous,50);
    previous=now;render(elapsed);
    frame=requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);frame=0;previous=0;
    if(reduced.matches){render(9300);return;}
    if(visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    render(reduced.matches?9300:elapsed);
  }).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:.05}).observe(canvas);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',update);
  render(0);
})();

