// Each instrument shares a small, normalized drawing space. Active routes
// brighten on pointer or keyboard interaction, with one packet in flight.
(() => {
  const diagrams = {
    orbit: {
      points: [[5,61],[18,49],[30,54],[21,77],[40,86],[65,82],[79,64],[92,70],[95,33],[77,21],[67,11],[36,14],[21,29]],
      edges: [[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[11,12]],
      color: '#ceac79'
    },
    ai: {
      points: [[15,29],[15,71],[38,15],[38,50],[38,85],[62,25],[62,73],[85,49]],
      edges: [[0,2],[0,3],[1,3],[1,4],[2,5],[3,5],[3,6],[4,6],[5,7],[6,7]],
      color: '#d4b585'
    },
    net: {
      points: [[9,51],[25,51],[40,28],[40,74],[62,28],[62,74],[76,51],[91,51]],
      edges: [[0,1],[1,2],[1,3],[2,4],[3,5],[4,5],[4,6],[5,6],[6,7]],
      color: '#a9cec5'
    },
    security: {
      points: [[10,24],[22,24],[34,49],[46,49],[56,24],[69,49],[56,74],[81,49],[91,30]],
      edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3],[5,7],[7,8]],
      color: '#bfb3d4'
    }
  };
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  document.querySelectorAll('.instrument').forEach(canvas => {
    const {points,edges,color} = diagrams[canvas.dataset.map];
    const host = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0, active = false, offsetX = 0, offsetY = 0;
    function draw(time = 0) {
      frame = 0;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio,2);
      if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
        canvas.width = Math.round(w*dpr);
        canvas.height = Math.round(h*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      if (active && motion.matches) ctx.translate(offsetX,offsetY);
      const nodes = points.map(([x,y]) => [w*x/100,h*y/100]);
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = active ? .72 : .36;
      ctx.beginPath();
      for (const [a,b] of edges) {
        ctx.moveTo(...nodes[a]);
        ctx.lineTo(...nodes[b]);
      }
      ctx.stroke();
      if (active) {
        ctx.setLineDash([2,4]);
        ctx.beginPath();
        ctx.moveTo(...nodes[1]);
        ctx.lineTo(...nodes[4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = .9;
      for (const [x,y] of nodes) {
        ctx.beginPath();
        ctx.arc(x,y,2.5,0,Math.PI*2);
        ctx.fill();
      }
      if (canvas.dataset.map === 'security') {
        ctx.setLineDash([3,5]);
        ctx.globalAlpha = .6;
        ctx.strokeRect(w*.29,h*.09,w*.44,h*.82);
        ctx.setLineDash([]);
      }
      if (active && motion.matches) {
        const t = time / 1200;
        const [a,b] = edges[Math.floor(t)%edges.length];
        const f = t % 1;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(nodes[a][0]*(1-f)+nodes[b][0]*f,nodes[a][1]*(1-f)+nodes[b][1]*f,3.2,0,Math.PI*2);
        ctx.fill();
        frame = requestAnimationFrame(draw);
      }
    }
    function refresh() {
      cancelAnimationFrame(frame);
      active = !document.hidden && (host.matches(':hover') || host.matches(':focus-within'));
      frame = requestAnimationFrame(draw);
    }
    host.addEventListener('pointermove', event => {
      const rect = host.getBoundingClientRect();
      offsetX = ((event.clientX-rect.left)/rect.width-.5)*5;
      offsetY = ((event.clientY-rect.top)/rect.height-.5)*5;
    }, {passive:true});
    for (const event of ['pointerenter','pointerleave','focusin','focusout']) host.addEventListener(event, refresh);
    document.addEventListener('visibilitychange',refresh);
    motion.addEventListener('change',refresh);
    new ResizeObserver(refresh).observe(canvas);
  });
})();
