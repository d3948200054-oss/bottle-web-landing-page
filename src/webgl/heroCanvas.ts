// Procedural WebGL2 Tidal Caustics & Concentric Ripple Shader
// Coastal limestone + deep cobalt in light mode; abyssal navy + sapphire in dark mode.
export function initHeroCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return () => {};

  const vsSource = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const fsSource = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;

  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec2 u_res;
  uniform float u_isDark;

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mPos = (u_mouse - 0.5) * vec2(aspect, 1.0);

    // Smooth intersecting water caustic wave interference
    float d1 = length(p - mPos);
    float d2 = length(p - vec2(-0.42 * aspect, 0.25));
    float d3 = length(p - vec2(0.38 * aspect, -0.32));

    float ripple1 = sin(d1 * 18.0 - u_time * 0.9) * exp(-d1 * 1.45);
    float ripple2 = sin(d2 * 11.0 - u_time * 0.55);
    float ripple3 = sin(d3 * 9.5 + u_time * 0.45);

    float wave = (ripple2 * 0.45 + ripple3 * 0.35 + ripple1 * 0.65);
    float caustic = pow(max(0.0, 0.5 + 0.5 * wave), 6.0);
    float ringLine = smoothstep(0.92, 0.985, abs(sin(d1 * 14.0 - u_time * 0.6))) * exp(-d1 * 1.8);

    float halo = exp(-d1 * d1 * 2.2);

    vec3 lightBg = vec3(0.945, 0.957, 0.973);
    vec3 lightAccent = vec3(0.094, 0.290, 0.525);
    vec3 lightMist = vec3(0.76, 0.84, 0.94);

    vec3 darkBg = vec3(0.031, 0.051, 0.086);
    vec3 darkAccent = vec3(0.298, 0.561, 0.820);
    vec3 darkMist = vec3(0.08, 0.16, 0.29);

    vec3 baseCol = mix(lightBg, darkBg, u_isDark);
    vec3 accentCol = mix(lightAccent, darkAccent, u_isDark);
    vec3 mistCol = mix(lightMist, darkMist, u_isDark);

    vec3 col = baseCol;
    col = mix(col, mistCol, caustic * (u_isDark > 0.5 ? 0.55 : 0.32));
    col = mix(col, accentCol, halo * (u_isDark > 0.5 ? 0.2 : 0.09));
    col += accentCol * ringLine * (u_isDark > 0.5 ? 0.16 : 0.075);

    outColor = vec4(col, 1.0);
  }`;

  const compile = (type: number, src: string): WebGLShader | null => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const prog = gl.createProgram();
  if (!prog) return () => {};
  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    gl.deleteProgram(prog);
    return () => {};
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(prog);
    return () => {};
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(prog, 'a_pos');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uIsDark = gl.getUniformLocation(prog, 'u_isDark');

  let mouseX = 0.7;
  let mouseY = 0.5;
  let targetX = 0.7;
  let targetY = 0.5;
  let rafId = 0;
  let isVisible = true;
  let isTabVisible = !document.hidden;
  let disposed = false;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();

  const drawFrame = (now: number) => {
    if (disposed) return;
    resize();
    mouseX += (targetX - mouseX) * 0.07;
    mouseY += (targetY - mouseY) * 0.07;

    const isDark =
      document.documentElement.getAttribute('data-theme') !== 'light' ? 1.0 : 0.0;
    const t = prefersReduced ? 0.0 : (now - start) * 0.001;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);
    gl.enableVertexAttribArray(aPos);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uIsDark, isDark);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const stopLoop = () => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const render = (now: number) => {
    rafId = 0;
    if (disposed || !isVisible || !isTabVisible) return;
    drawFrame(now);
    if (!prefersReduced) {
      rafId = requestAnimationFrame(render);
    }
  };

  const scheduleFrame = () => {
    if (disposed || !isVisible || !isTabVisible) return;
    if (prefersReduced) {
      drawFrame(performance.now());
      return;
    }
    if (rafId === 0) {
      rafId = requestAnimationFrame(render);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isVisible || e.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = (e.clientX - rect.left) / rect.width;
    targetY = 1.0 - (e.clientY - rect.top) / rect.height;
  };

  const onVisibilityChange = () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) scheduleFrame();
    else stopLoop();
  };

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) scheduleFrame();
      else stopLoop();
    },
    { threshold: 0.01 }
  );
  io.observe(canvas);

  const ro = new ResizeObserver(() => {
    resize();
    if (prefersReduced) drawFrame(performance.now());
  });
  ro.observe(canvas);

  const mo = new MutationObserver(() => {
    if (prefersReduced) drawFrame(performance.now());
  });
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  resize();
  scheduleFrame();

  return () => {
    disposed = true;
    stopLoop();
    io.disconnect();
    ro.disconnect();
    mo.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    gl.deleteBuffer(buf);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(prog);
  };
}
