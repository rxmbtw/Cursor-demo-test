(() => {
  const bg = document.getElementById('bg');
  const fx = document.getElementById('fx');
  const bgCtx = bg.getContext('2d');
  const fxCtx = fx.getContext('2d');

  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  let vw = 0, vh = 0;

  function resize() {
    vw = Math.floor(window.innerWidth);
    vh = Math.floor(window.innerHeight);
    for (const c of [bg, fx]) {
      c.width = Math.floor(vw * dpr);
      c.height = Math.floor(vh * dpr);
      c.style.width = vw + 'px';
      c.style.height = vh + 'px';
    }
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // Starfield (3D projection toward viewer)
  const starCount = 550;
  const stars = [];
  const fov = 300; // focal length for perspective

  function resetStar(s) {
    s.x = (Math.random() * 2 - 1) * vw;
    s.y = (Math.random() * 2 - 1) * vh;
    s.z = Math.random() * fov + 50;
    s.speed = 0.5 + Math.random() * 2.2;
    s.hue = 200 + Math.random() * 40; // blue-ish
  }

  for (let i = 0; i < starCount; i++) {
    const s = {};
    resetStar(s);
    stars.push(s);
  }

  function drawStarfield() {
    bgCtx.clearRect(0, 0, vw, vh);
    bgCtx.fillStyle = '#000';
    bgCtx.fillRect(0, 0, vw, vh);

    const cx = vw / 2;
    const cy = vh / 2;

    for (const s of stars) {
      s.z -= s.speed;
      if (s.z <= 1) resetStar(s);

      const k = fov / s.z;
      const px = cx + s.x * k * 0.5;
      const py = cy + s.y * k * 0.5;
      const size = Math.max(0.6, 2.5 - s.z / 120);

      if (px < -50 || px > vw + 50 || py < -50 || py > vh + 50) {
        resetStar(s);
        continue;
      }

      const grad = bgCtx.createRadialGradient(px, py, 0, px, py, size * 3);
      grad.addColorStop(0, `hsla(${s.hue}, 90%, 80%, 1)`);
      grad.addColorStop(1, `hsla(${s.hue}, 90%, 60%, 0)`);
      bgCtx.fillStyle = grad;
      bgCtx.beginPath();
      bgCtx.arc(px, py, size * 3, 0, Math.PI * 2);
      bgCtx.fill();

      bgCtx.fillStyle = `hsla(${s.hue}, 100%, 80%, 0.85)`;
      bgCtx.fillRect(px - size * 0.5, py - size * 0.5, size, size);
    }
  }

  // Neon cursor trail
  const trail = [];
  const maxTrail = 40;
  window.addEventListener('mousemove', (e) => {
    trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (trail.length > maxTrail) trail.shift();
  });

  function drawTrail() {
    fxCtx.clearRect(0, 0, vw, vh);
    if (trail.length < 2) return;

    fxCtx.globalCompositeOperation = 'lighter';
    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';

    for (let i = 1; i < trail.length; i++) {
      const p0 = trail[i - 1];
      const p1 = trail[i];
      const a = i / trail.length;
      const w = 10 * a + 2;
      const hue = 200 + a * 70;
      fxCtx.strokeStyle = `hsla(${hue}, 100%, 70%, ${0.15 + a * 0.35})`;
      fxCtx.lineWidth = w;
      fxCtx.beginPath();
      fxCtx.moveTo(p0.x, p0.y);
      fxCtx.lineTo(p1.x, p1.y);
      fxCtx.stroke();
    }

    fxCtx.globalCompositeOperation = 'source-over';
  }

  function loop() {
    drawStarfield();
    drawTrail();
    requestAnimationFrame(loop);
  }

  loop();
})();
