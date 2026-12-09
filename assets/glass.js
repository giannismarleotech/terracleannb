(() => {
  const tabs = document.querySelectorAll('[data-cleaning]');
  tabs.forEach(button => button.addEventListener('click', () => {
    tabs.forEach(tab => tab.setAttribute('aria-pressed',String(tab===button)));
    document.querySelectorAll('[data-cleaning-pane]').forEach(pane => {
      pane.hidden = pane.dataset.cleaningPane !== button.dataset.cleaning;
    });
    document.getElementById('cleaning-caption').textContent = button.dataset.cleaning === 'glass'
      ? 'Heldere ramen. Een verzorgd resultaat.'
      : 'Van groene aanslag naar een fris terras.';
  }));
  const canvas = document.getElementById('glass-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const photo = new Image();
  photo.src = 'assets/coffee-facade.webp';
  const W=960,H=720;
  const foam=document.createElement('canvas');
  foam.width=W;foam.height=H;
  const f=foam.getContext('2d');
  const haze=f.createLinearGradient(0,0,W,H);
  haze.addColorStop(0,'rgba(226,244,251,.72)');
  haze.addColorStop(.55,'rgba(181,212,227,.54)');
  haze.addColorStop(1,'rgba(231,246,251,.76)');
  f.fillStyle=haze;f.fillRect(0,0,W,H);
  let seed=92;
  function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  // Small highlights and shadows give each droplet a rounded edge.
  for(let i=0;i<580;i++){
    const x=random()*W,y=random()*H,r=1.5+random()*5;
    f.fillStyle='#15364b23';f.beginPath();f.ellipse(x+1,y+2,r,r*1.35,0,0,Math.PI*2);f.fill();
    f.strokeStyle='#ffffff75';f.lineWidth=.8;f.beginPath();f.ellipse(x,y,r*.75,r,0,Math.PI,Math.PI*1.8);f.stroke();
  }
  for(let i=0;i<20;i++){
    f.strokeStyle='#f1fcff30';f.lineWidth=7+random()*18;
    f.beginPath();f.moveTo(-60,i*45);f.bezierCurveTo(250,i*45-70,680,i*45+100,1040,i*45-20);f.stroke();
  }
  let elapsed=0,previous=0,frame=0,visible=false;
  function render(time){
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#184376';ctx.fillRect(0,0,W,H);
    if(photo.complete && photo.naturalWidth){
      // Crop the supplied facade photograph without stretching.
      const scale=Math.max(W/photo.naturalWidth,H/photo.naturalHeight);
      const dw=photo.naturalWidth*scale,dh=photo.naturalHeight*scale;
      ctx.drawImage(photo,(W-dw)/2,(H-dh)*.64,dw,dh);
    }
    const t=time%9200;
    const raw=Math.max(0,Math.min(1,(t-600)/4900));
    const progress=raw*raw*(3-2*raw);
    const x=-35+progress*(W+70);
    const clean=reduced.matches;
    if(!clean){
      ctx.save();ctx.beginPath();ctx.rect(Math.max(0,x),0,W,H);ctx.clip();ctx.drawImage(foam,0,0);ctx.restore();
      if(t>7600){ctx.globalAlpha=(t-7600)/1600;ctx.drawImage(foam,0,0);ctx.globalAlpha=1;}
    }
    const reflection=ctx.createLinearGradient(0,0,W,H);
    reflection.addColorStop(0,'#e5faff22');reflection.addColorStop(.35,'#ffffff00');reflection.addColorStop(.55,'#8bcaff0c');reflection.addColorStop(1,'#ffffff00');
    ctx.fillStyle=reflection;ctx.fillRect(0,0,W,H);
    if(t>600 && t<5500 && !clean){
      ctx.save();
      // Water gathers immediately in front of the rubber edge.
      const water=ctx.createLinearGradient(x-18,0,x+28,0);
      water.addColorStop(0,'#c9efff00');water.addColorStop(.4,'#e7faff95');water.addColorStop(.7,'#abd9ed55');water.addColorStop(1,'#ffffff00');
      ctx.fillStyle=water;ctx.fillRect(x-18,0,46,H);
      for(let i=0;i<26;i++){
        const life=(t/900+i*.618)%1;
        ctx.fillStyle='#e7faff85';
        ctx.beginPath();ctx.ellipse(x+8+Math.sin(i*9)*8,(i*39+life*70)%H,1.4,3+life*7,0,0,Math.PI*2);ctx.fill();
      }
      ctx.shadowColor='#081b3980';ctx.shadowBlur=15;ctx.shadowOffsetX=8;
      ctx.fillStyle='#0c1925';ctx.fillRect(x-5,-12,8,H+24);
      ctx.shadowBlur=0;ctx.shadowOffsetX=0;
      const steel=ctx.createLinearGradient(x,0,x+18,0);
      steel.addColorStop(0,'#536979');steel.addColorStop(.25,'#eff7fc');steel.addColorStop(.48,'#9bafbd');steel.addColorStop(.8,'#e1ebf2');steel.addColorStop(1,'#526776');
      ctx.fillStyle=steel;ctx.fillRect(x+3,-12,14,H+24);
      ctx.save();ctx.translate(x+12,H*.57);ctx.rotate(-.30);
      ctx.shadowColor='#00142980';ctx.shadowBlur=16;ctx.shadowOffsetY=9;
      ctx.fillStyle='#b9ccdb';ctx.beginPath();ctx.roundRect(-6,-18,65,36,7);ctx.fill();
      const grip=ctx.createLinearGradient(0,-25,0,25);
      grip.addColorStop(0,'#398dce');grip.addColorStop(.35,'#1c5f9a');grip.addColorStop(1,'#0a284e');
      ctx.fillStyle=grip;ctx.beginPath();ctx.roundRect(45,-25,122,50,16);ctx.fill();
      ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#8cc6ed50';ctx.lineWidth=2;
      for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(70+i*14,-15);ctx.lineTo(70+i*14,15);ctx.stroke();}
      ctx.restore();ctx.restore();
    }
    // A restrained frame keeps the photographic scene legible.
    ctx.strokeStyle='#d5efff40';ctx.lineWidth=2;ctx.strokeRect(1,1,W-2,H-2);
  }
  function tick(now){if(previous)elapsed+=Math.min(now-previous,50);previous=now;render(elapsed);frame=requestAnimationFrame(tick);}
  function update(){cancelAnimationFrame(frame);frame=0;previous=0;if(reduced.matches){render(6000);return;}if(visible&&!document.hidden)frame=requestAnimationFrame(tick);}
  new ResizeObserver(()=>{
    if(!canvas.clientWidth)return;
    const ratio=Math.min(devicePixelRatio||1,3);
    canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);render(elapsed);
  }).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:.05}).observe(canvas);
  photo.onload=()=>render(elapsed);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',update);
  render(0);
})();
