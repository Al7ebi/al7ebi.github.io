// احتفال بالقصاصات الملونة — lightweight canvas confetti

export function confetti(duration = 3500) {
  const cv = document.createElement('canvas');
  cv.className = 'confetti-canvas';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const resize = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; };
  resize();
  const colors = ['#ffc94d', '#35e0ff', '#ff6b9a', '#7cf29c', '#b48cff', '#ffffff'];
  const parts = [];
  const burst = (x) => {
    for (let i = 0; i < 90; i++) {
      parts.push({
        x: x * cv.width, y: cv.height * 0.95,
        vx: (Math.random() - 0.5) * 18 * devicePixelRatio,
        vy: -(Math.random() * 22 + 14) * devicePixelRatio,
        s: (Math.random() * 8 + 5) * devicePixelRatio,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        c: colors[(Math.random() * colors.length) | 0],
      });
    }
  };
  burst(0.15); burst(0.85);
  setTimeout(() => burst(0.5), 500);
  const start = performance.now();
  (function frame(now) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (const p of parts) {
      p.vy += 0.5 * devicePixelRatio; p.vx *= 0.99; p.vy *= 0.99;
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    }
    if (now - start < duration) requestAnimationFrame(frame);
    else cv.remove();
  })(start);
}
