// Interactive 3D Rotating Wireframe for Onda Wide-Shouldered Titanium Vessel & Flat Disc Cap
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0;
  const targetSpeed = 0.007;
  let hoverBoost = 0;
  let rafId = 0;
  let isVisible = false;
  let isTabVisible = !document.hidden;
  let disposed = false;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  // Wide-shouldered cylindrical Onda profile with recessed neck & flat knurled disc cap
  const outerRings = [
    { y: -0.9, r: 0.48 },
    { y: -0.82, r: 0.54 },
    { y: 0.36, r: 0.54 },
    { y: 0.56, r: 0.49 },
    { y: 0.66, r: 0.4 },
    { y: 0.72, r: 0.4 },
    { y: 0.74, r: 0.44 },
    { y: 0.94, r: 0.44 },
  ];

  // Inner vacuum liner silhouette
  const innerRings = [
    { y: -0.78, r: 0.43 },
    { y: 0.36, r: 0.43 },
    { y: 0.58, r: 0.35 },
  ];

  const drawFrame = () => {
    if (disposed) return;
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(238, 243, 250, 0.25)'
      : 'rgba(13, 21, 34, 0.2)';
    const strokeAccent = isDark
      ? 'rgba(76, 143, 209, 0.92)'
      : 'rgba(24, 74, 134, 0.88)';
    const strokeInner = isDark
      ? 'rgba(76, 143, 209, 0.38)'
      : 'rgba(24, 74, 134, 0.32)';

    const cx = w * 0.74;
    const cy = h * 0.48;
    const scaleY = Math.min(w, h) * 0.37;
    const scaleX = scaleY * 0.84;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    // Inner vacuum chamber dashed ring
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = Math.max(1.0, w / 480);
    ctx.strokeStyle = strokeInner;
    for (let i = 0; i < innerRings.length; i++) {
      const { y, r } = innerRings[i];
      ctx.beginPath();
      ctx.ellipse(cx, cy - y * scaleY, r * scaleX, r * scaleX * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Outer vessel rings
    ctx.lineWidth = Math.max(1.2, w / 420);
    for (let i = 0; i < outerRings.length; i++) {
      const { y, r } = outerRings[i];
      ctx.beginPath();
      ctx.strokeStyle = i >= 6 ? strokeAccent : strokeMain;
      const rx = r * scaleX;
      const ry = r * scaleX * 0.22;
      ctx.ellipse(cx, cy - y * scaleY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Knurled cap ticks on top band
    const capTicks = 24;
    const capBottom = outerRings[6];
    const capTop = outerRings[7];
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = Math.max(1.0, w / 520);
    for (let k = 0; k < capTicks; k++) {
      const theta = angle * 1.4 + (k * Math.PI * 2) / capTicks;
      if (Math.sin(theta) < -0.1) continue;
      const px = cx + Math.cos(theta) * capTop.r * scaleX;
      const y1 = cy - capBottom.y * scaleY + Math.sin(theta) * capBottom.r * scaleX * 0.22;
      const y2 = cy - capTop.y * scaleY + Math.sin(theta) * capTop.r * scaleX * 0.22;
      ctx.beginPath();
      ctx.moveTo(px, y1);
      ctx.lineTo(px, y2);
      ctx.stroke();
    }

    // Meridians
    const meridians = 10;
    ctx.lineWidth = Math.max(1.1, w / 450);
    for (let m = 0; m < meridians; m++) {
      const theta = angle + (m * Math.PI * 2) / meridians;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 2 === 0 ? strokeAccent : strokeMain;
      for (let i = 0; i < outerRings.length; i++) {
        const { y, r } = outerRings[i];
        const px = cx + cosT * r * scaleX;
        const py = cy - y * scaleY + sinT * r * scaleX * 0.22;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  };

  const stopLoop = () => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const loop = () => {
    rafId = 0;
    if (disposed || !isVisible || !isTabVisible) return;
    drawFrame();
    if (!prefersReduced) {
      rafId = requestAnimationFrame(loop);
    }
  };

  const scheduleFrame = () => {
    if (disposed || !isVisible || !isTabVisible) return;
    if (prefersReduced) {
      drawFrame();
      return;
    }
    if (rafId === 0) {
      rafId = requestAnimationFrame(loop);
    }
  };

  const onEnter = () => {
    hoverBoost = 0.018;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const onVisibilityChange = () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) scheduleFrame();
    else stopLoop();
  };

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
      if (isVisible) scheduleFrame();
      else stopLoop();
    },
    { threshold: 0.01 }
  );
  io.observe(canvas);

  const ro = new ResizeObserver(() => {
    resize();
    if (prefersReduced && isVisible) drawFrame();
  });
  ro.observe(canvas);

  const mo = new MutationObserver(() => {
    if (prefersReduced) drawFrame();
  });
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisibilityChange);

  resize();
  drawFrame();

  return () => {
    disposed = true;
    stopLoop();
    io.disconnect();
    ro.disconnect();
    mo.disconnect();
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
