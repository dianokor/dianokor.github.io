// 입자 하나하나가 목표 자리로 끌려가고, 포인터에는 밀려난다. 장면이 바뀌면 같은 입자가 새 모양으로 옮겨 간다.
const Dust = (() => {
  'use strict';
  const canvas = document.getElementById('dust');
  const ctx = canvas.getContext('2d');
  const small = innerWidth < 760;
  const N = small ? 3600 : 10500;
  const SHAPE = Math.round(N * .82);          // 나머지는 모양 둘레를 도는 띠가 된다
  const f32 = () => new Float32Array(N);
  const x = f32(), y = f32(), vx = f32(), vy = f32(), rx = f32(), ry = f32();
  const k = f32(), size = f32(), ang = f32(), rad = f32(), spin = f32();
  for (let i = 0; i < N; i++) {
    k[i] = .016 + Math.random() * .03;
    size[i] = (small ? .8 : 1) + Math.random() * (i % 19 ? .9 : 2);
    ang[i] = Math.random() * Math.PI * 2;
    rad[i] = Math.min(1.25, Math.sqrt(-2 * Math.log(1 - Math.random())) * .42);   // 가운데가 촘촘한 분포
    spin[i] = .0025 + .004 * Math.random();
  }

  // 셋 중 하나는 점 대신 코드 글자로 그린다. 글자는 미리 그려 두고 옮겨 찍는다.
  const CHARS = '01{}[]()<>/$#;=+*&|x', CELL = small ? 10 : 13, TONES = ['#e3ebf5', '#8da3b8', '#ffffff'];
  const sprite = document.createElement('canvas');
  const glyph = Int8Array.from({ length: N }, (_, i) => i % 3 ? -1 : Math.floor(Math.random() * CHARS.length));
  const loose = new Uint8Array(N);            // 이번 모양에 자리가 없어 띠로 돌아간 입자
  let cell = CELL;
  function drawSprite(dpr) {
    cell = Math.round(CELL * dpr);
    sprite.width = cell * CHARS.length; sprite.height = cell * TONES.length;
    const g = sprite.getContext('2d');
    g.font = '500 ' + cell * .8 + 'px "Geist Mono",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    TONES.forEach((c, n) => { g.fillStyle = c; [...CHARS].forEach((ch, i) => g.fillText(ch, (i + .5) * cell, (n + .5) * cell)); });
  }
  const mark = (i, tone, s) => {
    if (glyph[i] < 0) ctx.fillRect(x[i], y[i], s, s);
    else ctx.drawImage(sprite, glyph[i] * cell, tone * cell, cell, cell, x[i] - CELL / 2, y[i] - CELL / 2, CELL, CELL);
  };

  const scenes = [];
  let W = 0, H = 0, active = null, shape = null, still = false, onscene = () => {};
  let lastT = 0, lastScroll = scrollY, introEnd = 0, raf = 0, queued = false, beam = 0, cut = SHAPE;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;   // 스크롤바를 뺀 폭
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSprite(dpr);
  }

  // 글자를 보이지 않는 캔버스에 그려 테두리와 안쪽의 좌표를 얻는다.
  function letters(str, w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.floor(w)); c.height = Math.max(1, Math.floor(h));
    const g = c.getContext('2d', { willReadFrequently: true });
    const font = px => '800 ' + px + 'px "Pretendard Variable",Pretendard,sans-serif';
    g.font = font(100);
    let m = g.measureText(str);
    const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const px = Math.min(94 * h / tall, 98 * w / m.width);
    g.font = font(px); m = g.measureText(str);
    const base = (h + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    const left = m.actualBoundingBoxLeft + 1;
    g.fillText(str, left, base);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const on = (a, b) => a >= 0 && b >= 0 && a < c.width && b < c.height && d[(b * c.width + a) * 4 + 3] > 110;
    const step = small ? 1 : 2, fill = [], edge = [];
    for (let b = 0; b < c.height; b += step) for (let a = 0; a < c.width; a += step) {
      if (!on(a, b)) continue;
      (on(a - 3, b) && on(a + 3, b) && on(a, b - 3) && on(a, b + 3) ? fill : edge).push(a, b);
    }
    return { fill: fill.length ? fill : edge, edge: edge.length ? edge : fill, font: font(px), left, base, str };
  }

  function assign() {
    if (!active) return;
    const r = active.el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    shape = active.make(r.width, r.height);
    cut = SHAPE; loose.fill(0);
    if (shape.text !== undefined) {
      const l = shape.ghost = letters(shape.text || ' ', r.width, r.height);
      if (!l.fill.length) return;
      const GX = CELL * .72, seen = new Set();
      for (let j = 0; j < l.fill.length; j += 2) seen.add(Math.floor(l.fill[j + 1] / CELL) * 4096 + Math.floor(l.fill[j] / GX));
      const cells = [...seen];
      for (let j = cells.length - 1; j > 0; j--) { const o = Math.floor(Math.random() * (j + 1)); [cells[j], cells[o]] = [cells[o], cells[j]]; }
      for (let i = 0; i < SHAPE; i++) {
        if (glyph[i] >= 0) {
          // 코드 글자는 터미널처럼 칸마다 하나씩 놓는다.
          const spot = cells.pop();
          if (spot === undefined) { loose[i] = 1; continue; }
          rx[i] = (spot % 4096 + .5) * GX; ry[i] = (Math.floor(spot / 4096) + .5) * CELL; continue;
        }
        const from = i % 4 ? l.edge : l.fill;
        const j = Math.floor(Math.random() * from.length / 2) * 2;
        rx[i] = from[j] + Math.random() - .5; ry[i] = from[j + 1] + Math.random() - .5;
      }
    } else if (shape.points) {
      const bag = [];
      const each = SHAPE / 15500;
      shape.points.forEach((p, n) => { for (let c = 0; c < p.r * p.r * each; c++) bag.push(n); });
      cut = Math.min(bag.length, SHAPE);        // 남는 입자는 띠로 돌아간다
      for (let i = 0; i < cut; i++) rx[i] = bag[i];
    }
  }

  function pick() {
    let best = null, far = Infinity;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < 90 || r.top > H - 60) continue;
      const d = Math.abs((Math.max(r.top, 0) + Math.min(r.bottom, H)) / 2 - H * .45);
      if (d < far) { far = d; best = s; }
    }
    if (best && best !== active) { active = best; assign(); onscene(best); }
  }

  function step(now) {
    const dt = still ? 0 : Math.min((now - lastT) / 16.7, 2.5);
    lastT = now;
    const moved = scrollY - lastScroll;
    lastScroll = scrollY;
    pick();
    if (!active) return;
    const r = active.el.getBoundingClientRect();
    const word = shape && shape.text !== undefined, forming = !still && now < introEnd;
    const damp = Math.pow(.84, dt), reach = small ? 70 : 120;
    const push = shape && shape.points && !forming ? .35 : 2.6;   // 풀이 점을 읽을 때는 입자가 점에서 떨어지지 않게 한다
    for (let i = 0; i < N; i++) {
      let tx, ty;
      if (forming || i >= cut || loose[i] || !shape) {
        ang[i] += spin[i] * dt;
        const c = Math.cos(ang[i]) * rad[i], s = Math.sin(ang[i]) * rad[i];
        tx = r.left + r.width * (.5 + c * .6);
        ty = r.top + r.height * (.5 + s * .3 - c * .1);
      } else if (word) {
        tx = r.left + rx[i] + Math.sin(now * .0011 + i) * .7;
        ty = r.top + ry[i] + Math.cos(now * .0013 + i * 1.7) * .7;
      } else {
        const p = shape.points[rx[i]];
        ang[i] += spin[i] * 3 * dt;
        tx = r.left + p.x + Math.cos(ang[i]) * p.r * rad[i];
        ty = r.top + p.y + Math.sin(ang[i]) * p.r * rad[i];
      }
      if (still || x[i] < -90) { x[i] = tx; y[i] = ty; vx[i] = vy[i] = 0; continue; }
      y[i] -= moved * .94;
      vx[i] += (tx - x[i]) * k[i] * dt; vy[i] += (ty - y[i]) * k[i] * dt;
      const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < reach * reach && d2 > .01) {
        const d = Math.sqrt(d2), f = (1 - d / reach) * push * dt / d;
        vx[i] += dx * f; vy[i] += dy * f;
      }
      vx[i] *= damp; vy[i] *= damp;
      x[i] += vx[i] * dt; y[i] += vy[i] * dt;
    }

    ctx.clearRect(0, 0, W, H);
    if (word && shape.ghost && !forming) {
      ctx.globalAlpha = .05; ctx.fillStyle = '#cddae7'; ctx.font = shape.ghost.font;
      ctx.fillText(shape.ghost.str, r.left + shape.ghost.left, r.top + shape.ghost.base);
    }
    if (shape && shape.lines) {
      ctx.globalAlpha = 1; ctx.strokeStyle = '#2a3642'; ctx.lineWidth = 1; ctx.beginPath();
      for (const [a, b] of shape.lines) { ctx.moveTo(r.left + a[0], r.top + a[1]); ctx.lineTo(r.left + b[0], r.top + b[1]); }
      ctx.stroke();
    }
    const band = !word ? .16 : r.height > 250 ? .5 : .26;   // 작은 글자 둘레는 옅게 둔다
    // 글자 위로 빛이 비스듬히 지나간다. 포인터가 글자 위에 있으면 포인터를 따라간다.
    const over = mouse.y > r.top && mouse.y < r.bottom && mouse.x > r.left && mouse.x < r.right;
    const aim = over ? mouse.x + mouse.y * .45 : still ? r.left + r.width * .5 : r.left - 300 + (now * .24 % (r.width + 2600));
    beam += (aim - beam) * (over && !still ? .12 : 1);
    const wide = small ? 60 : 130;
    for (let tone = 0; tone < 2; tone++) {
      ctx.fillStyle = tone ? '#8da3b8' : '#e3ebf5';
      for (let part = 0; part < 2; part++) {
        ctx.globalAlpha = part ? band : .88;
        for (let i = part ? cut : 0, end = part ? N : cut; i < end; i++) {
          if ((i % 6 === 0) !== !!tone || y[i] < 0 || y[i] > H || (loose[i] && i % 5 && !forming)) continue;   // 띠가 너무 짙지 않게 솎는다
          if (!part) ctx.globalAlpha = loose[i] ? band : .88;
          mark(i, tone, size[i]);
        }
      }
    }
    if (word && !forming) {
      ctx.fillStyle = '#fff'; ctx.globalAlpha = 1;
      for (let i = 0; i < SHAPE; i++) {
        const d = Math.abs(x[i] + y[i] * .45 - beam);
        if (d < wide && !loose[i]) mark(i, 2, size[i] * (1 + .9 * (1 - d / wide)));
      }
    }
  }

  function loop(now) { raf = requestAnimationFrame(loop); step(now); }
  // 움직임을 껐을 때는 화면이 바뀔 때만 한 번 그린다.
  function poke() {
    if (!still || queued) return;
    queued = true;
    requestAnimationFrame(now => { queued = false; step(now); });
  }
  function setStill(v) {
    still = v;
    cancelAnimationFrame(raf); raf = 0;
    if (still) poke(); else { lastT = performance.now(); lastScroll = scrollY; raf = requestAnimationFrame(loop); }
  }

  addEventListener('resize', () => { resize(); assign(); poke(); });
  addEventListener('scroll', poke, { passive: true });
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') mouse.x = mouse.y = -9999; }, { passive: true });
  function burst(px, py, power, range) {
    for (let i = 0; i < N; i++) {
      const dx = x[i] - px, dy = y[i] - py, d = Math.hypot(dx, dy) || 1;
      if (d < range) { const f = (1 - d / range) * power * (.5 + Math.random()); vx[i] += dx / d * f; vy[i] += dy / d * f; }
    }
  }
  addEventListener('pointerdown', e => { if (!e.target.closest('a,button,input,.console,dialog')) burst(e.clientX, e.clientY, 34, 300); }, { passive: true });

  return {
    add(el, make) { scenes.push({ el, make }); },
    start(isStill, cb) {
      onscene = cb; resize(); pick();
      if (active) {
        const r = active.el.getBoundingClientRect();
        for (let i = 0; i < N; i++) {
          x[i] = r.left + r.width * (.5 + Math.cos(ang[i]) * rad[i] * .6);
          y[i] = r.top + r.height * (.5 + Math.sin(ang[i]) * rad[i] * .3 - Math.cos(ang[i]) * rad[i] * .1);
        }
      }
      introEnd = performance.now() + 700;
      setStill(isStill);
    },
    fonts() { resize(); assign(); poke(); },
    refresh(el) { if (!el || (active && active.el === el)) assign(); poke(); },
    shake() { if (active) { const r = active.el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 60, 1400); } },
    setStill, get still() { return still; }
  };
})();
