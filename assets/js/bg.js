// Fond animé : réseau de points (la donnée) attiré par la souris (l'humain). Désactivable : <body data-bg="none">
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.dataset.bg === 'none') return;
  const c = document.createElement('canvas'); c.id = 'bg'; document.body.prepend(c); const x = c.getContext('2d');
  let W, H, m = { x: -999, y: -999 }, pts = [], A = '#5eead4', B = '#a78bfa', n = 0;
  const cs = () => { const s = getComputedStyle(document.body); A = s.getPropertyValue('--a').trim() || A; B = s.getPropertyValue('--b').trim() || B; };
  const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight;
    pts = Array.from({ length: Math.min(90, W / 14) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 })); };
  addEventListener('resize', resize); addEventListener('mousemove', e => m = { x: e.clientX, y: e.clientY }); resize(); cs();
  (function loop() {
    if (++n % 40 === 0) cs();
    x.clearRect(0, 0, W, H);
    pts.forEach((p, i) => {
      p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
      x.globalAlpha = .5; x.fillStyle = A; x.beginPath(); x.arc(p.x, p.y, 2, 0, 7); x.fill();
      for (let j = i + 1; j < pts.length; j++) { const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) { x.globalAlpha = .25 * (1 - d / 120); x.strokeStyle = B; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); } }
      const dm = Math.hypot(p.x - m.x, p.y - m.y);
      if (dm < 160) { x.globalAlpha = .5 * (1 - dm / 160); x.strokeStyle = A; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(m.x, m.y); x.stroke(); }
    });
    requestAnimationFrame(loop);
  })();
})();