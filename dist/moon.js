// Paint a crater map around a sphere and keep its light source fixed as it turns.
(() => {
  const canvas = document.querySelector('#lunar-globe');
  const button = canvas.closest('button');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = 768, height = 384;
  const terrain = new Float32Array(width * height);
  let seed = 221;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Periodic noise keeps the surface continuous across the longitude seam.
  for (const scale of [8, 24, 64, 192]) {
    const rows = scale / 2;
    const noise = Float32Array.from({length:scale * (rows + 1)}, random);
    for (let y = 0; y < height; y++) {
      const v = y * rows / height, j = Math.floor(v), fy = v - j;
      for (let x = 0; x < width; x++) {
        const u = x * scale / width, i = Math.floor(u), fx = u - i;
        const left = j * scale + i, right = j * scale + (i + 1) % scale;
        const top = noise[left] * (1-fx) + noise[right] * fx;
        const bottom = noise[left+scale] * (1-fx) + noise[right+scale] * fx;
        terrain[y*width+x] += (top*(1-fy) + bottom*fy - .5) * 130 / Math.sqrt(scale/8);
      }
    }
  }
  for (let crater = 0; crater < 1300; crater++) {
    const cx = random()*width, cy = Math.acos(2*random()-1) * height / Math.PI;
    const ry = 1.4 + 12 * random() ** 5;
    const rx = ry / Math.max(.16, Math.sin(cy*Math.PI/height));
    for (let y=Math.max(0,Math.floor(cy-ry*1.2)); y<Math.min(height,cy+ry*1.2); y++) {
      for (let x=Math.floor(cx-rx*1.2); x<cx+rx*1.2; x++) {
        const dx=(x-cx)/rx, dy=(y-cy)/ry, r=Math.hypot(dx,dy);
        if (r>1.2) continue;
        const rim=Math.exp(-((r-.87)**2)/.026);
        terrain[y*width+(x+width)%width] += rim*(26+19*(dx+dy)) - 24*Math.max(0,1-r*r);
      }
    }
  }

  const size = canvas.width, pixels = ctx.createImageData(size,size);
  const normals = new Float32Array(size*size*3);
  const lighting = new Float32Array(size*size);
  for (let i=0; i<size*size; i++) {
    const x=((i%size)+.5-size/2)/(size/2-1), y=(Math.floor(i/size)+.5-size/2)/(size/2-1);
    const radius=Math.hypot(x,y);
    if (radius>=1) continue;
    const z=Math.sqrt(1-radius**2);
    normals.set([x,y,z],i*3);
    lighting[i]=.18+.82*Math.max(0,-.64*x-.44*y+.62*z);
    pixels.data[i*4+3]=255*Math.min(1,(1-radius)*size/2);
  }
  let yaw=.4, pitch=.12, queued=false;
  function render() {
    queued=false;
    const cos=Math.cos(pitch), sin=Math.sin(pitch);
    for (let i=0;i<lighting.length;i++) {
      if (!lighting[i]) continue;
      const x=normals[i*3], y=normals[i*3+1], z=normals[i*3+2];
      const lat=Math.asin(Math.max(-1,Math.min(1,y*cos+z*sin)));
      const lon=Math.atan2(x,z*cos-y*sin)-yaw;
      const col=((Math.floor((lon/(2*Math.PI)+.5)*width)%width)+width)%width;
      const row=Math.min(height-1,Math.floor((lat/Math.PI+.5)*height));
      const tone=(192+terrain[row*width+col])*lighting[i];
      pixels.data[i*4]=13+tone;
      pixels.data[i*4+1]=14+tone;
      pixels.data[i*4+2]=17+tone;
    }
    ctx.putImageData(pixels,0,0);
  }
  render();
  button.querySelector('img').hidden=true;
  canvas.hidden=false;
  let start, dragged=false;
  button.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button!==0) return;
    dragged=false;
    start={id:event.pointerId,x:event.clientX,y:event.clientY,yaw,pitch};
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove',event=>{
    if (start?.id!==event.pointerId) return;
    const dx=event.clientX-start.x, dy=event.clientY-start.y;
    if (!dragged && Math.hypot(dx,dy)<5) return;
    dragged=true;
    const sensitivity=Math.PI/button.clientWidth;
    yaw=start.yaw+dx*sensitivity;
    pitch=start.pitch-dy*sensitivity;
    if (!queued) {queued=true;requestAnimationFrame(render);}
  });
  button.addEventListener('lostpointercapture',()=>{start=null;});
  button.addEventListener('click',event=>{
    if (dragged && event.detail>0) event.stopImmediatePropagation();
    dragged=false;
  });
})();
