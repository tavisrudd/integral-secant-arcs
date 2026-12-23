'use strict';
// Native interactive figures for "Integral Secant Distributions and Line-Code Obstructions".
// All coefficients are exact fractions. reader/check_interactive.py recomputes them from the pair count.
function createPlateControls($, element) {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const frac = (n, d = 1) => {
    const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1;
    return { n: s * n / g, d: s * d / g };
  };
  const add = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
  const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
  const value = a => a.n / a.d;
  const max = (...list) => list.reduce((a, b) => value(b) > value(a) ? b : a);
  const min = (...list) => list.reduce((a, b) => value(b) < value(a) ? b : a);
  const show = a => (a.n < 0 ? '−' : '') + Math.abs(a.n) + (a.d === 1 ? '' : '/' + a.d);
  const int = n => String(n).replace('-', '−');

  const scenes = {
    staircase:
      '<p>Suppose a complete arc with <i>q</i> = 3<i>m</i> and <i>n</i> = 2<i>m</i> + 1 has <i>k</i> = 3<i>m</i>² + <i>cm</i> + <i>o</i>(<i>m</i>) points ' +
      'and <i>T</i> = 6<i>m</i> + <i>h</i> maximal secants. Add one ingredient at a time and move <i>h</i>. Shaded values of <i>c</i> are impossible for large <i>q</i>.</p>' +
      '<div class="figure-controls" id="stage-pick" role="group" aria-label="Ingredients of the argument">' +
      '<button type="button" data-stage="0">Real averages</button>' +
      '<button type="button" data-stage="1">+ integer degrees</button>' +
      '<button type="button" data-stage="2">+ modular repair</button>' +
      '<button type="button" data-stage="3">+ three lines</button></div>' +
      '<svg id="plot" class="isa-plot" viewBox="0 0 460 250" role="img"></svg>' +
      '<div class="figure-controls"><label class="isa-slider"><span>Secant offset <i>h</i> = <output id="h-out"></output></span>' +
      '<input id="h" type="range" min="-3" max="6" step="1"></label></div>' +
      '<table><tbody id="rows"></tbody></table>' +
      '<p id="result" class="figure-result" role="status"></p>',
    family:
      '<p>Suppose every point outside the arc lies on at least λ = <i>uv</i> maximal secants. Put <i>d</i> = <i>u</i> + <i>v</i> + 1, <i>q</i> = <i>dm</i> ' +
      'and <i>n</i> = (<i>u</i> + 1)<i>m</i> + 1. Write <i>k</i> = <i>udm</i>² + <i>cm</i> for the size and <i>T</i> = <i>ud</i>(<i>v</i> + 1)<i>m</i> + <i>h</i> for the ' +
      'number of maximal secants. Shaded values of <i>c</i> are impossible for large <i>m</i>.</p>' +
      '<div class="figure-controls"><label class="isa-slider"><span><i>u</i> = <output id="u-out"></output></span>' +
      '<input id="u" type="range" min="1" max="4" step="1"></label>' +
      '<label class="isa-slider"><span><i>v</i> = <output id="v-out"></output></span>' +
      '<input id="v" type="range" min="1" max="4" step="1"></label></div>' +
      '<svg id="plot" class="isa-plot" viewBox="0 0 460 230" role="img"></svg>' +
      '<table><tbody id="rows"></tbody></table>' +
      '<p id="result" class="figure-result" role="status"></p>',
  };
  const captions = {
    staircase: 'The coefficient of \\(m\\) in the smallest size left open. Lower-order terms are dropped, so every value is a limit as ' +
      '\\(q=3^h\\to\\infty\\). The last two steps hold for all large \\(q\\). The last one excludes a whole range of sizes and is not a line in \\(h\\). ' +
      'The figure bounds arcs and does not construct any. Its offset \\(h\\) is \\(T-6m\\), not the exponent in \\(q=3^h\\).',
    family: 'The solid line is the coverage bound \\(L(h)\\) and the dashed line is the pair-count bound \\(C(h)\\). They cross at \\(h_*\\), at height \\(c_{\\mathrm{bal}}\\). ' +
      'Only whole values of \\(h\\) can occur, so the bound of the theorem is the lowest marked point, \\(c_{\\mathbb Z}\\).',
  };

  // First-order lower bounds for c when q = 3m and T = 6m + h.
  function staircase(stage, h) {
    const cover = frac(3 - h), pairs = frac((stage ? 18 : 15) + h, 5);
    const repair = ((h % 3) + 3) % 3 === 1 ? 2 : 1;
    const repaired = frac(3 - h + repair);
    let need = max(cover, pairs);
    // Below 4 the dual secant set needs a repair. The repair bound then applies, so it can exclude values below 4 only.
    if (stage >= 2) need = max(need, min(frac(4), repaired));
    if (stage >= 3) need = max(need, frac(5));
    return { cover, pairs, repair, repaired, need };
  }

  // The coefficients of Theorem 1.2, in the notation of its introduction.
  function family(u, v) {
    const M = 2 * u * v + u + v, d = u + v + 1;
    const bal = frac(u * (u * v * v + 4 * u * v + 2 * u + 2 * v * v + 4 * v + 1), M);
    const star = frac(-u * (v + 1) * (u * u * v + u * u - v), M);
    const slope = frac(2 * v, (u + v) * (M + 1));
    const mix = frac(u * (u * v + 3 * u + 2 * v + 3), 2 * u + 1);
    const L = h => frac(d * u - h, u);
    const C = h => add(bal, mul(slope, add(frac(h), frac(-star.n, star.d))));
    const need = h => max(L(h), C(h));
    const low = Math.floor(value(star)), high = Math.ceil(value(star));
    const best = value(need(low)) <= value(need(high)) ? low : high;
    return { d, bal, star, mix, L, C, need, best, least: need(best) };
  }

  let current;

  function paint(svg, spec) {
    const { h0, h1, c0, c1, height, step, shade, lines, dots, at, floor } = spec;
    const x = h => 60 + (h - h0) / (h1 - h0) * 360;
    const y = c => height - 34 - (c - c0) / (c1 - c0) * (height - 50);
    const out = [];
    for (let c = Math.ceil(c0 / step) * step; c <= c1; c += step) {
      out.push(`<line class="grid" x1="60" x2="420" y1="${y(c)}" y2="${y(c)}"/>`,
        `<text x="38" y="${y(c) + 5}" text-anchor="end">${int(c)}</text>`);
    }
    out.push(`<text style="font-style:italic" x="10" y="16">c</text><text style="font-style:italic" x="456" y="${height - 14}" text-anchor="end">h</text>`);
    for (const [h, c] of shade) {
      const w = Math.min(24, 370 / (h1 - h0) * .62), top = Math.max(y(c), y(c1));
      out.push(`<rect class="out" x="${x(h) - w / 2}" width="${w}" y="${top}" height="${y(c0) - top}"/>`);
    }
    const id = 'isa-clip';
    out.push(`<clipPath id="${id}"><rect x="34" y="${y(c1)}" width="392" height="${y(c0) - y(c1)}"/></clipPath><g clip-path="url(#${id})">`);
    for (const [name, f] of lines) {
      out.push(`<line class="${name}" x1="${x(h0 - .3)}" y1="${y(f(h0 - .3))}" x2="${x(h1 + .3)}" y2="${y(f(h1 + .3))}"/>`);
    }
    if (floor !== undefined) out.push(`<line class="floor" x1="34" x2="432" y1="${y(floor)}" y2="${y(floor)}"/>`);
    out.push('</g>');
    for (const [h, c] of dots) {
      if (c <= c1) out.push(`<circle class="${h === at ? 'pick' : 'dot'}" cx="${x(h)}" cy="${y(c)}" r="${h === at ? 6 : 3.6}"/>`);
    }
    const every = h1 - h0 > 12 ? 2 : 1;
    for (let h = h0; h <= h1; h += every) out.push(`<text x="${x(h)}" y="${height - 14}" text-anchor="middle">${int(h)}</text>`);
    svg.innerHTML = out.join('');
  }

  const row = (name, text, note = '') => `<tr><td>${name}</td><td>${text}</td><td>${note}</td></tr>`;

  function show_(scene) {
    if (!scenes[scene]) { current = null; return; }
    const box = element('div', '', 'figure-body isa');
    box.innerHTML = scenes[scene];
    $('model').replaceChildren(box);
    $('caption').textContent = captions[scene];
    const el = id => box.querySelector('#' + id);

    if (scene === 'staircase') {
      let stage = 0, h = 0;
      const rate = [frac(3), frac(18, 5), frac(4), frac(5)];
      const draw = () => {
        for (const b of el('stage-pick').children) b.setAttribute('aria-pressed', String(Number(b.dataset.stage) === stage));
        el('h').value = h;
        el('h-out').textContent = int(h);
        const s = staircase(stage, h), all = [];
        for (let i = -3; i <= 6; i++) all.push([i, value(staircase(stage, i).need)]);
        paint(el('plot'), {
          h0: -3, h1: 6, c0: 2, c1: 7, height: 250, step: 1, shade: all, dots: all, at: h, floor: value(rate[stage]),
          lines: [['cover', t => 3 - t], ['pairs', t => ((stage ? 18 : 15) + t) / 5]],
        });
        const q = mul(rate[stage], frac(1, 3));
        el('rows').innerHTML =
          row('<span class="figure-cool">Coverage</span> (solid)', '<i>c</i> ≥ 3 − <i>h</i>', show(s.cover)) +
          row('<span class="figure-warm">Pair count</span> (dashed)', `<i>c</i> ≥ (${stage ? 18 : 15} + <i>h</i>)/5`, show(s.pairs)) +
          (stage >= 2 ? row('Repair, large <i>q</i>, if <i>c</i> &lt; 4', `<i>c</i> ≥ 3 − <i>h</i> + ${s.repair}`, show(s.repaired)) : '') +
          (stage >= 3 ? row('Three lines, large <i>q</i>', '<i>c</i> ≥ 5 − <i>o</i>(1)', '5') : '');
        el('result').innerHTML = `At <i>h</i> = ${int(h)}: <i>c</i> ≥ ${show(s.need)}. Lowest over all <i>h</i>: ${show(rate[stage])}, ` +
          `so the limiting coefficient of <i>q</i> is ${show(q)}.`;
        el('plot').setAttribute('aria-label', `Lower bounds for c at offsets −3 to 6. At h = ${int(h)} c is at least ${show(s.need)}. ` +
          `The lowest value over all offsets is ${show(rate[stage])}.`);
      };
      for (const b of el('stage-pick').children) b.onclick = () => { stage = Number(b.dataset.stage); draw(); };
      el('h').oninput = e => { h = Number(e.target.value); draw(); };
      current = { save: () => ({ scene, stage, h }), restore: s => { stage = s.stage; h = s.h; draw(); } };
      draw();
      return;
    }

    let u = 1, v = 1;
    const draw = () => {
      el('u').value = u;
      el('v').value = v;
      el('u-out').textContent = u;
      el('v-out').textContent = v;
      const f = family(u, v), mid = Math.round(value(f.star));
      const h0 = mid - 4, h1 = mid + 4, all = [];
      for (let i = h0; i <= h1; i++) all.push([i, value(f.need(i))]);
      const c0 = Math.floor(value(f.L(h1))), c1 = Math.ceil(value(f.L(h0)));
      paint(el('plot'), {
        h0, h1, c0, c1, height: 230, step: c1 - c0 > 6 ? 2 : 1, shade: all, dots: all, at: f.best,
        lines: [['cover', t => f.d - t / u], ['pairs', t => value(f.bal) + 2 * v / ((u + v) * (2 * u * v + u + v + 1)) * (t - value(f.star))]],
      });
      const whole = f.star.d === 1;
      el('rows').innerHTML =
        row('Real averages', '<i>c</i><sub>mix</sub>', show(f.mix)) +
        row('Lines cross, at <i>h</i><sub>*</sub> = ' + show(f.star), '<i>c</i><sub>bal</sub>', show(f.bal)) +
        row('Whole offset <i>h</i> = ' + int(f.best), '<i>c</i><sub>ℤ</sub>', show(f.least));
      el('result').innerHTML = `λ = ${u * v}, <i>q</i> = ${f.d}<i>m</i>, <i>n</i> = ${u + 1}<i>m</i> + 1: ` +
        `<i>k</i> ≥ ${u * f.d}<i>m</i>² + ${f.least.d === 1 ? show(f.least) : '(' + show(f.least) + ')'}<i>m</i> − <i>O</i>(1). ` +
        (whole ? 'The crossing is a whole number, so rounding <i>h</i> costs nothing more.'
          : 'The crossing is not a whole number, so rounding <i>h</i> raises the bound again.');
      el('plot').setAttribute('aria-label', `Coverage and pair-count bounds for u = ${u}, v = ${v}. They cross at h = ${show(f.star)}, c = ${show(f.bal)}. ` +
        `The lowest whole offset is ${int(f.best)}, with c = ${show(f.least)}.`);
    };
    el('u').oninput = e => { u = Number(e.target.value); draw(); };
    el('v').oninput = e => { v = Number(e.target.value); draw(); };
    current = { save: () => ({ scene, u, v }), restore: s => { u = s.u; v = s.v; draw(); } };
    draw();
  }

  return {
    show: show_,
    save: () => current?.save(),
    restore(scene, state) { if (state && state.scene === scene) current?.restore(state); },
  };
}
