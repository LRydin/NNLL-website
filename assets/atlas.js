(() => {
  const page = document.documentElement;
  const canvas = document.querySelector('[data-atlas]');
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const locations = [
    { x: .369, y: .485 },
    { x: .615, y: .535 },
    { x: .428, y: .833 },
  ];
  const [oslo, stockholm, copenhagen] = locations;
  const routes = [
    [oslo, [.475, .378], stockholm],
    [stockholm, [.65, .71], copenhagen],
    [copenhagen, [.315, .662], oslo],
  ];
  const countryLabels = [
    ['NORWAY', .31, .322],
    ['SWEDEN', .56, .28],
    ['FINLAND', .793, .135],
    ['DENMARK', .26, .911],
  ];
  const memberCountries = new Set(['Denmark', 'Norway', 'Sweden']);
  let frame = 0;
  let routeOffset = 0;

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const density = Math.min(devicePixelRatio || 1, 2);
    const bitmapWidth = Math.round(width * density);
    const bitmapHeight = Math.round(height * density);
    if (canvas.width !== bitmapWidth || canvas.height !== bitmapHeight) {
      canvas.width = bitmapWidth;
      canvas.height = bitmapHeight;
    }
    context.setTransform(bitmapWidth / width, 0, 0, bitmapHeight / height, 0, 0);

    const style = getComputedStyle(page);
    const colour = (name) => style.getPropertyValue(name);
    context.fillStyle = colour('--map-water');
    context.fillRect(0, 0, width, height);

    context.strokeStyle = colour('--map-edge');
    context.lineWidth = .7;
    for (const [country, boundaries] of nordicLand) {
      context.fillStyle = colour(memberCountries.has(country) ? '--map-network' : '--map-land');
      for (const boundary of boundaries) {
        context.beginPath();
        for (const [x, y] of boundary) context.lineTo(x * width, y * height);
        context.closePath();
        context.fill();
        context.stroke();
      }
    }

    context.strokeStyle = colour('--map-grid');
    context.lineWidth = .6;
    context.beginPath();
    for (let step = 1; step <= 8; step += 1) {
      const x = width * step / 9;
      context.moveTo(x, 0);
      context.lineTo(x, height);
    }
    for (let step = 1; step <= 5; step += 1) {
      const y = height * step / 6;
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.stroke();

    context.fillStyle = colour('--muted');
    context.font = (width > 420 ? '11px ' : '9px ') + 'Consolas, monospace';
    for (const [label, x, y] of countryLabels) context.fillText(label, width * x, height * y);

    context.strokeStyle = colour('--map-route');
    context.lineWidth = 1.55;
    context.setLineDash([3, 5]);
    context.lineDashOffset = routeOffset;
    for (const [start, [x, y], end] of routes) {
      context.beginPath();
      context.moveTo(start.x * width, start.y * height);
      context.quadraticCurveTo(x * width, y * height, end.x * width, end.y * height);
      context.stroke();
    }
    context.setLineDash([]);
  }

  function animateRoutes() {
    cancelAnimationFrame(frame);
    if (motion.matches) return;
    const then = performance.now();
    function advance(now) {
      const progress = Math.min((now - then) / 800, 1);
      routeOffset = -24 * (1 - (1 - progress) ** 2);
      draw();
      if (progress < 1) frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }

  new ResizeObserver(draw).observe(canvas);
  page.addEventListener('nnll-theme-change', draw);
  canvas.closest('figure').addEventListener('nnll-location-change', animateRoutes);
  motion.addEventListener('change', () => {
    if (motion.matches) cancelAnimationFrame(frame);
  });
})();
