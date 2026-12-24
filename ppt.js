/* Generador de PPT "Gestión de Liderazgo" — diseño ejecutivo */
(function (g) {
  const WHITE = 'FFFFFF';
  const PALETAS = {
    azul: { nombre: 'Azul WSS', NAVY: '124E73', DEEP: '0B2E45', YEL: 'F2C200', BG: 'F3F1EC', INK: '24394A', LBLUE: 'CFE3F0' },
    cobre: { nombre: 'Grafito y cobre', NAVY: '3B4248', DEEP: '23282C', YEL: 'D2843E', BG: 'F6F3EF', INK: '2B3136', LBLUE: 'F0D9C6' },
    seguridad: { nombre: 'Negro y amarillo seguridad', NAVY: '33383D', DEEP: '1B1E21', YEL: 'FFC20E', BG: 'F3F3F1', INK: '25292D', LBLUE: 'E4E6E8' },
    verde: { nombre: 'Verde petróleo', NAVY: '15635E', DEEP: '0C3B38', YEL: 'F2B233', BG: 'F1F4F1', INK: '1F3533', LBLUE: 'CBE5DF' },
    naranjo: { nombre: 'Azul marino y naranjo', NAVY: '1D4E89', DEEP: '0E2A4F', YEL: 'F58A1F', BG: 'F2F5F9', INK: '1E2F45', LBLUE: 'D3E1F2' },
    p_cielo: { OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', nombre: 'Pastel azul cielo', NAVY: 'BFD9EC', DEEP: 'DCEAF5', YEL: 'F6D776', BG: 'FAF8F4', INK: '2F3E4C', HEAD: '2E5A7A', ON: '1F3A52', BIG: '2E5A7A', LBLUE: '5E7F99', ACCTX: '4A3B00' },
    p_menta: { OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', nombre: 'Pastel menta y durazno', NAVY: 'BFE3D5', DEEP: 'DDF0E8', YEL: 'F7C6A3', BG: 'FBF9F6', INK: '2D3E3A', HEAD: '2F6B5A', ON: '1F4A3F', BIG: '2F6B5A', LBLUE: '5C8578', ACCTX: '6E3818' },
    p_lavanda: { OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', nombre: 'Pastel lavanda', NAVY: 'D6CCEB', DEEP: 'EAE4F6', YEL: 'F4D58D', BG: 'FBFAFD', INK: '33304A', HEAD: '5A4C8C', ON: '3B3263', BIG: '5A4C8C', LBLUE: '7D72A6', ACCTX: '5A4300' },
    p_rosa: { OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', nombre: 'Pastel rosa y turquesa', NAVY: 'EBCFD3', DEEP: 'F5E6E8', YEL: 'B9D7D9', BG: 'FBF9F9', INK: '3D3436', HEAD: '8C4A57', ON: '5C2F38', BIG: '8C4A57', LBLUE: '9A7178', ACCTX: '24484B' },
    p_salvia: { OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', nombre: 'Pastel salvia y arena', NAVY: 'D9DCC6', DEEP: 'ECEDE0', YEL: 'E8C9A0', BG: 'FAF9F5', INK: '343A2E', HEAD: '5B6B45', ON: '3C4730', BIG: '5B6B45', LBLUE: '7A8466', ACCTX: '5E3F15' },
    c_coral: { nombre: 'Pastel calipso y coral', OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', NAVY: 'B3E5E6', DEEP: 'D7F1F1', BG: 'F8FBFB', INK: '24393B', HEAD: '1F7A80', ON: '134F54', BIG: '1F7A80', LBLUE: '4F8E92', YEL: 'F6B5A8', ACCTX: '6E2A1E' },
    c_amarillo: { nombre: 'Pastel calipso y amarillo', OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', NAVY: 'B3E5E6', DEEP: 'D7F1F1', BG: 'F8FBFB', INK: '24393B', HEAD: '1F7A80', ON: '134F54', BIG: '1F7A80', LBLUE: '4F8E92', YEL: 'F6DD80', ACCTX: '4A3B00' },
    c_lila: { nombre: 'Pastel calipso y lila', OK: '4FA372', BAD: 'D9655B', OBS: 'E2A93B', NA: 'A9B2B8', NAVY: 'B3E5E6', DEEP: 'D7F1F1', BG: 'F8FBFB', INK: '24393B', HEAD: '1F7A80', ON: '134F54', BIG: '1F7A80', LBLUE: '4F8E92', YEL: 'D3C6EE', ACCTX: '3E2F6B' },
    n_calipso: { nombre: 'Calipso intenso y coral', NAVY: '13808A', DEEP: '0D5B63', YEL: 'FF9E80', BG: 'F3F7F7', INK: '1E3436', LBLUE: 'BDE5E8', HEAD: '0F6A73', BIG: 'FFB59C', ACCTX: '4A1608' },
    o_perla: { nombre: 'Gris perla y calipso', OK: '3E9E6A', BAD: 'D35A4F', OBS: 'E2A93B', NA: 'A7B0B5', NAVY: 'E4E9EB', DEEP: 'EEF2F3', YEL: '22A6A8', BG: 'FAFBFB', INK: '263136', HEAD: '177E82', ON: '23323A', BIG: '177E82', LBLUE: '5E7A80', ACCTX: 'FFFFFF' },
    p_acero: { nombre: 'Azul acero y amarillo', NAVY: '2F5D7C', DEEP: '1E4460', YEL: 'F2C200', BG: 'F4F6F8', INK: '253645', LBLUE: 'C7DCEB', HEAD: '2F5D7C' },
    r_arena: { nombre: 'Arena cálida', OK: '4F9A6A', BAD: 'C95A4A', OBS: 'D9A03A', NA: 'AEA79C', NAVY: 'E9DDC8', DEEP: 'F3ECDF', YEL: 'C2803F', BG: 'FBF9F5', INK: '3A322A', HEAD: '7A5530', ON: '4A3A28', BIG: '7A5530', LBLUE: '8C7760', ACCTX: 'FFFFFF' },
    s_grafito: { nombre: 'Grafito y calipso', NAVY: '2E3539', DEEP: '1E2326', YEL: '2FC1C1', BG: 'F4F5F5', INK: '24292C', LBLUE: 'A9DDDD', HEAD: '1F8A8C', BIG: '3FD0CF' }
  };
  const hx = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); };
  let NAVY, DEEP, YEL, BG, INK, MUT, LBLUE, ON, HEAD, BIG, ACCTX, SOFT, TRACK, RULE, WARMBG, WARMTX, GRID, HAIR;
  function setPal(k) {
    const P = PALETAS[k] || PALETAS.azul;
    ({ NAVY, DEEP, YEL, BG, INK, LBLUE } = P);
    OK = P.OK || '1F9D55'; OBS = P.OBS || 'E0A100'; BAD = P.BAD || 'D63A2F'; NA = P.NA || '9AA6AE'; mkST();
    ON = P.ON || WHITE; HEAD = P.HEAD || NAVY; BIG = P.BIG || YEL; ACCTX = P.ACCTX || DEEP;
    MUT = mix(INK, BG, 0.42); SOFT = mix(ON, DEEP, 0.22); TRACK = mix(DEEP, ON, 0.14); RULE = mix(DEEP, ON, 0.25);
    WARMBG = mix(YEL, WHITE, 0.86); WARMTX = mix(YEL, '000000', 0.32); GRID = mix(BG, '000000', 0.08); HAIR = mix(BG, '000000', 0.04);
  }
  let OK = '1F9D55', OBS = 'E0A100', BAD = 'D63A2F', NA = '9AA6AE';
  const FT = 'MuseoModerno Medium', FB = 'Source Sans 3';
  const SW = 10, SH = 5.625;
  const fmtF = s => (s ? String(s).split('-').reverse().join('-') : '');
  const cut = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const SHADOW = () => ({ type: 'outer', blur: 4, offset: 1.5, angle: 90, opacity: 0.18, color: '000000' });
  let ST = {}; const mkST = () => (ST = {
    c: ['CUMPLE', OK], o: ['OBSERVACIÓN', OBS], n: ['NO CUMPLE', BAD], na: ['NO APLICA', NA],
    si: ['ART IDENTIFICA', OK], no: ['ART NO IDENTIFICA', BAD]
  });
  setPal('azul');

  // Recorte suave: retrato a 3:4 y paisaje a 4:3 para aprovechar mejor la lámina
  const effAr = p => Math.max(0.75, Math.min(1.3334, p.w / p.h));
  // Grilla de alto uniforme: busca el número de filas que deja las fotos más grandes
  function mosaic(list, area, gap = 0.1) {
    const n = list.length; if (!n) return { placed: [], minH: 99 };
    const ar = list.map(effAr);
    let best = null;
    for (let r = 1; r <= n; r++) {
      const rows = []; let i = 0;
      for (let k = 0; k < r; k++) { const c = Math.ceil((n - i) / (r - k)); rows.push(ar.slice(i, i + c).map((a, j) => i + j)); i += c; }
      let H = (area.h - gap * (r - 1)) / r;
      for (const rw of rows) H = Math.min(H, (area.w - gap * (rw.length - 1)) / rw.reduce((a, j) => a + ar[j], 0));
      if (!best || H > best.H + 1e-6) best = { rows, H };
    }
    const { rows, H } = best, out = [];
    let y = area.y + (area.h - (H * rows.length + gap * (rows.length - 1))) / 2;
    for (const rw of rows) {
      const rowW = rw.reduce((a, j) => a + ar[j] * H, 0) + gap * (rw.length - 1);
      let x = area.x + (area.w - rowW) / 2;
      for (const j of rw) { const w = ar[j] * H; out.push({ p: list[j], x, y, w, h: H }); x += w + gap; }
      y += H + gap;
    }
    return { placed: out, minH: H };
  }
  function coverImg(s, im, x, y, bw, bh) {
    const ar = im.w / im.h; let w, h;
    if (bw / bh > ar) { w = bw; h = bw / ar; } else { h = bh; w = bh * ar; }
    s.addImage({ data: im.data, x, y, w, h, sizing: { type: 'cover', w: bw, h: bh } });
  }
  // Divide la lista para que las fotos no queden más bajas que minH
  function fitChunk(list, area, minH) {
    let n = list.length;
    while (n > 1) { const m = mosaic(list.slice(0, n), area); if (m.minH >= minH) break; n--; }
    return [list.slice(0, n), list.slice(n)];
  }
  function drawPhotos(s, placed) {
    for (const it of placed) {
      const b = 0.035;
      s.addShape('rect', { x: it.x - b, y: it.y - b, w: it.w + 2 * b, h: it.h + 2 * b, fill: { color: WHITE }, line: { color: WHITE, width: 0 }, shadow: SHADOW() });
      coverImg(s, it.p, it.x, it.y, it.w, it.h);
      if (it.p.cap) {
        const cap = String(it.p.cap).trim();
        const nLines = fs => { const cpl = Math.max(4, Math.floor((it.w - 0.08) * 72 / (fs * 0.53))); let L = 1, cur = 0;
          for (const w of cap.split(/\s+/)) { const l = w.length; if (cur && cur + 1 + l > cpl) { L++; cur = l; } else cur = cur ? cur + 1 + l : l; while (cur > cpl) { L++; cur -= cpl; } } return L; };
        let fs = 7, L = nLines(fs);
        while (fs > 5.5 && (L > 3 || (L * fs * 1.22 / 72 + 0.07) > it.h * 0.5)) { fs -= 0.5; L = nLines(fs); }
        const ch = Math.max(0.22, L * fs * 1.22 / 72 + 0.07);
        s.addShape('rect', { x: it.x, y: it.y + it.h - ch, w: it.w, h: ch, fill: { color: '000000', transparency: 38 }, line: { color: '000000', width: 0, transparency: 100 } });
        s.addText(cap, { x: it.x + 0.04, y: it.y + it.h - ch, w: it.w - 0.08, h: ch, fontFace: FB, fontSize: fs, bold: true, color: WHITE, valign: 'middle', margin: 0, lineSpacingMultiple: 0.95 });
      }
      if (it.p.badge) {
        s.addShape('rect', { x: it.x, y: it.y, w: 0.9, h: 0.22, fill: { color: it.p.badgeC || HEAD }, line: { color: it.p.badgeC || HEAD, width: 0 } });
        s.addText(it.p.badge, { x: it.x, y: it.y, w: 0.9, h: 0.22, fontFace: FB, fontSize: 7, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
      }
    }
  }

  const rfCodeOf = it => { const m = it.rf || (String(it.texto || '').match(/RF[-\s]?0?(\d{1,2})\b/i) || [])[1]; return m ? String(m).padStart(2, '0') : null; };
  function buildPpt(PptxGenJS, insp, cfg, imgs) {
    setPal(cfg && cfg.paleta);
    const CC = insp.cc || {}, RFC = insp.rfc || {};
    const pres = new PptxGenJS();
    pres.layout = 'LAYOUT_16x9';
    const P = insp.p, R = insp.r || {}, F = insp.f || {}, X = insp.x || {}, HZ = insp.h || [];
    pres.title = 'Gestión de Liderazgo – ' + (P.nombre || '');
    const ph = (o, cap) => { const im = imgs[o.id]; return im ? { data: im.data, w: im.w, h: im.h, cap } : null; };
    const meta = `${(P.nombre || '').toUpperCase()}  ·  ${fmtF(insp.fecha)}`;
    let pageNo = 0;

    const chrome = (title, sub) => {
      const s = pres.addSlide(); pageNo++;
      s.background = { color: BG };
      s.addShape('rect', { x: 0, y: 0, w: SW, h: 0.82, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });
      s.addShape('rect', { x: 0, y: 0, w: 0.14, h: 0.82, fill: { color: YEL }, line: { color: YEL, width: 0 } });
      s.addText(title, { x: 0.38, y: 0.1, w: 6.6, h: 0.62, fontFace: FT, fontSize: 21, color: ON, valign: 'middle', margin: 0, fit: 'shrink' });
      s.addText(meta, { x: 6.6, y: 0.1, w: 3.15, h: 0.62, fontFace: FB, fontSize: 8, bold: true, color: LBLUE, align: 'right', valign: 'middle', margin: 0, charSpacing: 1 });
      s.addText('Gestión de Liderazgo – Seguridad y Operación', { x: 0.38, y: SH - 0.3, w: 6, h: 0.22, fontFace: FB, fontSize: 7, color: MUT, margin: 0, valign: 'middle' });
      s.addText(String(pageNo + 1), { x: SW - 0.8, y: SH - 0.3, w: 0.45, h: 0.22, fontFace: FB, fontSize: 8, bold: true, color: HEAD, align: 'right', margin: 0, valign: 'middle' });
      if (sub) s.addText(sub, { x: 0.38, y: 0.92, w: 9.2, h: 0.36, fontFace: FB, fontSize: 9.5, color: INK, margin: 0, valign: 'top' });
      return s;
    };
    const pill = (s, x, y, w, code) => {
      const [t, c] = ST[code] || ['SIN EVALUAR', NA];
      s.addShape('roundRect', { x, y, w, h: 0.22, rectRadius: 0.11, fill: { color: c }, line: { color: c, width: 0 } });
      s.addText(t, { x, y, w, h: 0.22, fontFace: FB, fontSize: 6.5, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
    };

    // ---------- estadísticas ----------
    const secStats = (P.secciones || []).map(sec => {
      const cnt = { c: 0, o: 0, n: 0, na: 0, si: 0, no: 0, none: 0 };
      for (const it of sec.items || []) if (!it.soloFoto) cnt[(R[it.id] || {}).e || 'none']++;
      let fotos = 0; for (const it of sec.items || []) fotos += (F[it.id] || []).length; for (const pt of sec.fotos || []) fotos += (F[pt.id] || []).length; fotos += (X[sec.id] || []).length;
      return { sec, cnt, fotos };
    });
    const tot = secStats.filter(x => x.sec.tipo !== 'riesgos').reduce((a, x) => { a.c += x.cnt.c; a.o += x.cnt.o; a.n += x.cnt.n; a.na += x.cnt.na; return a; }, { c: 0, o: 0, n: 0, na: 0 });
    const evals = tot.c + tot.o + tot.n;
    const cumpl = evals ? Math.round(tot.c * 100 / evals) : null;
    const rf = secStats.filter(x => x.sec.tipo === 'riesgos').reduce((a, x) => { a.si += x.cnt.si; a.no += x.cnt.no; return a; }, { si: 0, no: 0 });
    const nFotos = secStats.reduce((a, x) => a + x.fotos, 0) + HZ.reduce((a, h) => a + (h.fotos || []).length, 0);
    const CV = insp.conv || [], PQ = insp.preg || [];
    const alertOf = w => PQ.some(q => (q.opciones || []).some(op => op.alerta && op.t === (w.r || {})[q.id]));
    const nCV = CV.length, nAl = CV.filter(alertOf).length;
    const nH = HZ.length, nC = HZ.filter(h => h.estado === 'cerrado').length, pctC = nH ? Math.round(nC * 100 / nH) : 100;

    // ---------- Portada ----------
    {
      const s = pres.addSlide();
      s.background = { color: DEEP };
      // franja derecha: imagen institucional con logos (la misma de la PPT original)
      const por = cfg && cfg.portada && imgs[cfg.portada];
      if (por) coverImg(s, por, 5.4, 0, 4.6, SH);
      else s.addShape('rect', { x: 5.4, y: 0, w: 4.6, h: SH, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });
      s.addShape('rect', { x: 5.32, y: 0, w: 0.08, h: SH, fill: { color: YEL }, line: { color: YEL, width: 0 } });
      s.addShape('rect', { x: 0.5, y: 1.5, w: 3.35, h: 0.28, fill: { color: YEL }, line: { color: YEL, width: 0 } });
      s.addText('GESTIÓN DE LIDERAZGO · SEGURIDAD Y OPERACIÓN', { x: 0.5, y: 1.5, w: 3.35, h: 0.28, fontFace: FB, fontSize: 8, bold: true, color: ACCTX, align: 'center', valign: 'middle', margin: 0, charSpacing: 0.5 });
      s.addText(P.nombre || '', { x: 0.45, y: 1.88, w: 4.8, h: 0.9, fontFace: FT, fontSize: 36, color: ON, margin: 0, valign: 'middle', fit: 'shrink' });
      if (P.subtitulo) s.addText(P.subtitulo, { x: 0.5, y: 2.8, w: 4.7, h: 0.28, fontFace: FB, fontSize: 12, color: LBLUE, margin: 0 });
      const prop = String(P.proposito || '').replace(/\{postura\}/g, P.nombre || '');
      if (prop) s.addText(prop, { x: 0.5, y: 3.18, w: 4.6, h: 1.0, fontFace: FB, fontSize: 8.5, color: SOFT, margin: 0, valign: 'top', lineSpacingMultiple: 1.1, fit: 'shrink' });
      s.addShape('line', { x: 0.5, y: 4.45, w: 4.6, h: 0, line: { color: RULE, width: 0.75 } });
      s.addText([
        { text: insp.inspectores || '', options: { bold: true, color: ON, breakLine: true } },
        { text: fmtF(insp.fecha), options: { color: BIG } }
      ], { x: 0.5, y: 4.55, w: 4.6, h: 0.5, fontFace: FB, fontSize: 10, margin: 0, valign: 'top' });
    }

    // ---------- Resumen ejecutivo ----------
    {
      const s = chrome('Resumen de la inspección');
      // tarjeta grande
      s.addShape('roundRect', { x: 0.38, y: 1.08, w: 3.0, h: 3.95, rectRadius: 0.08, fill: { color: DEEP }, line: { color: DEEP, width: 0 }, shadow: SHADOW() });
      s.addText('CUMPLIMIENTO GENERAL', { x: 0.55, y: 1.25, w: 2.7, h: 0.25, fontFace: FB, fontSize: 8, bold: true, color: LBLUE, margin: 0, charSpacing: 1 });
      s.addText(cumpl === null ? '—' : cumpl + '%', { x: 0.5, y: 1.5, w: 2.8, h: 1.1, fontFace: FT, fontSize: 60, color: BIG, margin: 0, valign: 'middle' });
      // barra apilada
      const bx = 0.55, bw = 2.66, by = 2.72;
      s.addShape('rect', { x: bx, y: by, w: bw, h: 0.14, fill: { color: TRACK }, line: { color: TRACK, width: 0 } });
      let cx = bx;
      [[tot.c, OK], [tot.o, OBS], [tot.n, BAD]].forEach(([v, c]) => { if (!evals || !v) return; const w = bw * v / evals; s.addShape('rect', { x: cx, y: by, w, h: 0.14, fill: { color: c }, line: { color: c, width: 0 } }); cx += w; });
      [[tot.c, 'Cumplen', OK], [tot.n, 'No cumplen', BAD], [tot.na || 0, 'No aplican', NA]].forEach(([v, l, c], i) => {
        const y = 3.05 + i * 0.36;
        s.addShape('ellipse', { x: 0.58, y: y + 0.08, w: 0.13, h: 0.13, fill: { color: c }, line: { color: c, width: 0 } });
        s.addText(l, { x: 0.8, y, w: 1.8, h: 0.3, fontFace: FB, fontSize: 10, color: ON, margin: 0, valign: 'middle' });
        s.addText(String(v), { x: 2.5, y, w: 0.7, h: 0.3, fontFace: FT, fontSize: 14, color: ON, align: 'right', margin: 0, valign: 'middle' });
      });
      s.addText(`${evals} ítems evaluados`, { x: 0.55, y: 4.2, w: 2.7, h: 0.25, fontFace: FB, fontSize: 8.5, color: LBLUE, margin: 0 });
      // por sección
      s.addText('CUMPLIMIENTO POR ÁREA', { x: 3.65, y: 1.08, w: 3.5, h: 0.25, fontFace: FB, fontSize: 8, bold: true, color: HEAD, margin: 0, charSpacing: 1 });
      const rowsS = secStats.filter(x => x.sec.tipo !== 'riesgos' && (x.sec.items || []).some(i => !i.soloFoto));
      rowsS.forEach((x, i) => {
        const y = 1.4 + i * 0.5, ev = x.cnt.c + x.cnt.o + x.cnt.n, pc = ev ? Math.round(x.cnt.c * 100 / ev) : null;
        s.addText(x.sec.titulo, { x: 3.65, y, w: 4.0, h: 0.22, fontFace: FB, fontSize: 9.5, bold: true, color: INK, margin: 0 });
        s.addText(pc === null ? 'Sin evaluar' : pc + '%', { x: 8.1, y, w: 1.5, h: 0.22, fontFace: pc === null ? FB : FT, fontSize: pc === null ? 8.5 : 11, color: pc === null ? MUT : HEAD, align: 'right', margin: 0 });
        s.addShape('rect', { x: 3.65, y: y + 0.26, w: 5.95, h: 0.1, fill: { color: GRID }, line: { color: GRID, width: 0 } });
        let xx = 3.65; [[x.cnt.c, OK], [x.cnt.o, OBS], [x.cnt.n, BAD]].forEach(([v, c]) => { if (!ev || !v) return; const w = 5.95 * v / ev; s.addShape('rect', { x: xx, y: y + 0.26, w, h: 0.1, fill: { color: c }, line: { color: c, width: 0 } }); xx += w; });
      });
      // KPIs
      const kp = [
        [rf.si + rf.no ? `${rf.si}/${rf.si + rf.no}` : '—', 'Riesgos críticos identificados en ART', rf.no ? BAD : OK],
        [String(nH), nH === 1 ? 'Hallazgo detectado' : 'Hallazgos detectados', nH ? BAD : OK],
        [pctC + '%', 'Cierre de hallazgos', pctC === 100 ? OK : OBS],
        nCV ? [String(nCV), (nCV === 1 ? 'Trabajador en conversatorio' : 'Trabajadores en conversatorio') + (nAl ? ` · ${nAl} con alerta` : ''), nAl ? OBS : HEAD] : [String(nFotos), 'Fotos registradas', HEAD]
      ];
      const ky = Math.max(1.4 + rowsS.length * 0.5 + 0.15, 3.55), kw = (5.95 - 0.3) / 4;
      kp.forEach((k, i) => {
        const x = 3.65 + i * (kw + 0.1);
        s.addShape('roundRect', { x, y: ky, w: kw, h: 5.03 - ky, rectRadius: 0.06, fill: { color: WHITE }, line: { color: WHITE, width: 0 }, shadow: SHADOW() });
        s.addShape('rect', { x, y: ky, w: kw, h: 0.06, fill: { color: k[2] }, line: { color: k[2], width: 0 } });
        s.addText(k[0], { x, y: ky + 0.14, w: kw, h: 0.6, fontFace: FT, fontSize: 26, color: k[2], align: 'center', margin: 0, valign: 'middle' });
        s.addText(k[1], { x: x + 0.08, y: ky + 0.76, w: kw - 0.16, h: 0.45, fontFace: FB, fontSize: 8.5, color: INK, align: 'center', margin: 0, valign: 'top' });
      });
    }

    // ---------- Conversatorio ----------
    CV.forEach((w, wi) => {
      const s = chrome('Conversatorio con el trabajador' + (nCV > 1 ? ` (${wi + 1} de ${nCV})` : ''));
      const fotos = (w.fotos || []).map(o => { const q = ph(o, ''); if (q) { q.badge = 'EPP'; q.badgeC = HEAD; } return q; }).filter(Boolean);
      const cw = fotos.length ? 5.75 : SW - 0.76, top = 1.05, al = alertOf(w);
      const ops = PQ.filter(q => q.tipo !== 'texto'), txt = PQ.filter(q => q.tipo === 'texto');
      s.addShape('rect', { x: 0.38, y: top, w: cw, h: SH - 0.45 - top, fill: { color: WHITE }, line: { color: WHITE, width: 0 }, shadow: SHADOW() });
      s.addShape('rect', { x: 0.38, y: top, w: 0.07, h: SH - 0.45 - top, fill: { color: al ? OBS : NAVY }, line: { color: al ? OBS : NAVY, width: 0 } });
      s.addText([{ text: 'TRABAJADOR ' + (wi + 1), options: { bold: true, color: HEAD, charSpacing: 1 } }, ...(w.cargo ? [{ text: '  ·  ' + w.cargo, options: { color: MUT } }] : [])], { x: 0.6, y: top + 0.1, w: cw - 0.4, h: 0.26, fontFace: FB, fontSize: 9, margin: 0, valign: 'middle' });
      let y = top + 0.44;
      const avail = SH - 0.55 - y - (al && w.accion ? 0.62 : 0) - (txt.length ? 0.75 : 0);
      const qh = Math.min(0.52, avail / Math.max(1, ops.length));
      ops.forEach(q => {
        const v = (w.r || {})[q.id], bad = (q.opciones || []).some(op => op.alerta && op.t === v);
        s.addText(q.texto, { x: 0.6, y, w: cw - 2.35, h: qh - 0.06, fontFace: FB, fontSize: 9, color: INK, margin: 0, valign: 'middle', fit: 'shrink' });
        const c = !v ? NA : bad ? OBS : OK;
        s.addShape('roundRect', { x: 0.38 + cw - 1.68, y: y + (qh - 0.3) / 2 - 0.03, w: 1.55, h: 0.3, rectRadius: 0.15, fill: { color: c }, line: { color: c, width: 0 } });
        s.addText(v || 'Sin respuesta', { x: 0.38 + cw - 1.68, y: y + (qh - 0.3) / 2 - 0.03, w: 1.55, h: 0.3, fontFace: FB, fontSize: 8, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0, fit: 'shrink' });
        s.addShape('line', { x: 0.6, y: y + qh - 0.02, w: cw - 0.4, h: 0, line: { color: HAIR, width: 0.5 } });
        y += qh;
      });
      txt.forEach(q => {
        const v = String((w.r || {})[q.id] || '').trim();
        s.addText([{ text: 'LO QUE NOS COMENTÓ', options: { fontSize: 7, bold: true, color: HEAD, charSpacing: 1, breakLine: true } }, { text: v ? '“' + v + '”' : 'Sin comentarios adicionales.', options: { fontSize: 9.5, italic: !!v, color: v ? INK : MUT } }], { x: 0.6, y: y + 0.06, w: cw - 0.4, h: 0.66, fontFace: FB, margin: 0, valign: 'top', fit: 'shrink' });
        y += 0.72;
      });
      if (al && w.accion) {
        s.addShape('rect', { x: 0.6, y: y + 0.04, w: cw - 0.4, h: 0.54, fill: { color: WARMBG }, line: { color: WARMBG, width: 0 } });
        s.addText([{ text: 'ACCIÓN TOMADA', options: { fontSize: 7, bold: true, color: WARMTX, charSpacing: 1, breakLine: true } }, { text: w.accion, options: { fontSize: 9, color: INK } }], { x: 0.72, y: y + 0.08, w: cw - 0.6, h: 0.48, fontFace: FB, margin: 0, valign: 'top', fit: 'shrink' });
      }
      if (fotos.length) drawPhotos(s, mosaic(fotos.slice(0, 3), { x: 0.38 + cw + 0.25, y: top, w: SW - 0.38 - (0.38 + cw + 0.25), h: SH - 0.45 - top }).placed);
    });

    // ---------- Secciones ----------
    for (const x of secStats) {
      const sec = x.sec, items = (sec.items || []).filter(i => !i.soloFoto), riesgos = sec.tipo === 'riesgos';
      const photos = [];
      for (const it of sec.items || []) for (const o of F[it.id] || []) { const q = ph(o, it.texto); if (q) photos.push(q); }
      for (const pt of sec.fotos || []) for (const o of F[pt.id] || []) { const q = ph(o, pt.nombre); if (q) photos.push(q); }
      for (const o of X[sec.id] || []) { const q = ph(o, 'Foto adicional'); if (q) photos.push(q); }
      if (!items.length && !photos.length) continue;
      let rest = photos;

      if (items.length) {
        const s = chrome(sec.titulo, riesgos ? '' : sec.intro);
        const top = (!riesgos && sec.intro) ? 1.38 : 1.05;
        const colW = photos.length ? 4.25 : 9.24;
        if (riesgos) {
          // tarjetas de RF
          const cols = photos.length ? 2 : 3, gap = 0.12;
          const cw = (colW - gap * (cols - 1)) / cols;
          const nrows = Math.ceil(items.length / cols);
          const avail = SH - 0.45 - top - (sec.intro ? 0.38 : 0);
          const hasCC = items.some(it => RFC[rfCodeOf(it)] && Object.values(CC[it.id] || {}).some(Boolean));
          const chh = Math.min(hasCC ? 1.25 : 1.05, (avail - gap * (nrows - 1)) / nrows);
          items.forEach((it, i) => {
            const r = R[it.id] || {}, c = (ST[r.e] || ['', NA])[1];
            const cx = 0.38 + (i % cols) * (cw + gap), cy = top + Math.floor(i / cols) * (chh + gap);
            const m = String(it.texto).match(/^(RF-?\s?\d+)\s*(.*)$/i);
            s.addShape('rect', { x: cx, y: cy, w: cw, h: chh, fill: { color: WHITE }, line: { color: WHITE, width: 0 }, shadow: SHADOW() });
            s.addShape('rect', { x: cx, y: cy, w: 0.07, h: chh, fill: { color: c }, line: { color: c, width: 0 } });
            s.addText(m ? m[1].toUpperCase() : '', { x: cx + 0.18, y: cy + 0.06, w: cw - 0.3, h: 0.26, fontFace: FT, fontSize: 13, color: HEAD, margin: 0, valign: 'middle' });
            s.addText(m ? m[2] : it.texto, { x: cx + 0.18, y: cy + 0.32, w: cw - 0.3, h: Math.max(0.2, chh - (hasCC ? 0.84 : 0.62)), fontFace: FB, fontSize: 8.5, bold: true, color: INK, margin: 0, valign: 'top', fit: 'shrink' });
            pill(s, cx + 0.18, cy + chh - 0.3, Math.min(1.25, cw - 0.3), r.e);
            { const info = RFC[rfCodeOf(it)], st = CC[it.id] || {};
              if (info && info.cc && Object.values(st).some(Boolean)) { const ok = info.cc.filter(c => st[c.id] === 'si').length, no = info.cc.filter(c => st[c.id] === 'no').length, ap = info.cc.filter(c => st[c.id] !== 'na').length;
                s.addText((ap ? `Controles críticos: ${ok}/${ap}` : 'Controles críticos: no aplican') + (no ? ` · ${no} no` : ''), { x: cx + 0.18, y: cy + chh - 0.52, w: cw - 0.3, h: 0.18, fontFace: FB, fontSize: 7, bold: true, color: no ? BAD : OK, margin: 0 }); } }
            if (r.obs) s.addText(cut(r.obs, 40), { x: cx + 1.5, y: cy + chh - 0.32, w: cw - 1.6, h: 0.26, fontFace: FB, fontSize: 7, italic: true, color: MUT, margin: 0, valign: 'middle', fit: 'shrink' });
          });
          if (sec.intro) s.addText(sec.intro, { x: 0.38, y: SH - 0.72, w: colW, h: 0.3, fontFace: FB, fontSize: 9, italic: true, color: INK, margin: 0, valign: 'middle' });
        } else {
          // filas de checklist
          const rowsH = items.map(it => { const o = (R[it.id] || {}).obs; return 0.46 + (o ? 0.06 + Math.ceil(o.length / (colW * 16)) * 0.15 : 0); });
          const avail = SH - 0.42 - top, need = rowsH.reduce((a, b) => a + b, 0) + 0.08 * (items.length - 1);
          const k = Math.min(1, avail / need);
          let y = top;
          items.forEach((it, i) => {
            const r = R[it.id] || {}, c = (ST[r.e] || ['', NA])[1], h = rowsH[i] * k;
            s.addShape('rect', { x: 0.38, y, w: colW, h, fill: { color: WHITE }, line: { color: WHITE, width: 0 }, shadow: SHADOW() });
            s.addShape('rect', { x: 0.38, y, w: 0.07, h, fill: { color: c }, line: { color: c, width: 0 } });
            s.addText(it.texto, { x: 0.55, y: y + 0.04, w: colW - 1.55, h: 0.38 * k, fontFace: FB, fontSize: 10, bold: true, color: INK, margin: 0, valign: 'middle', fit: 'shrink' });
            pill(s, 0.38 + colW - 1.08, y + (0.46 * k - 0.22) / 2, 0.98, r.e);
            if (r.obs) s.addText(r.obs, { x: 0.55, y: y + 0.42 * k, w: colW - 0.3, h: h - 0.46 * k, fontFace: FB, fontSize: 8, italic: true, color: MUT, margin: 0, valign: 'top', fit: 'shrink' });
            y += h + 0.08 * k;
          });
          const ev = x.cnt.c + x.cnt.o + x.cnt.n;
          if (ev && SH - 0.42 - y > 1.05) {
            const pc = Math.round(x.cnt.c * 100 / ev), cy = SH - 0.42 - 0.95;
            s.addShape('rect', { x: 0.38, y: cy, w: colW, h: 0.95, fill: { color: DEEP }, line: { color: DEEP, width: 0 }, shadow: SHADOW() });
            s.addText(pc + '%', { x: 0.55, y: cy + 0.05, w: 1.5, h: 0.85, fontFace: FT, fontSize: 34, color: BIG, margin: 0, valign: 'middle' });
            s.addText([{ text: 'CUMPLIMIENTO DEL ÁREA', options: { bold: true, color: LBLUE, fontSize: 7.5, charSpacing: 1, breakLine: true } }, { text: `${x.cnt.c} de ${ev} ítems cumplen` + (x.cnt.o ? ` · ${x.cnt.o} con observación` : '') + (x.cnt.n ? ` · ${x.cnt.n} no cumple${x.cnt.n > 1 ? 'n' : ''}` : ''), options: { color: ON, fontSize: 9 } }], { x: 2.05, y: cy + 0.1, w: colW - 1.8, h: 0.5, fontFace: FB, margin: 0, valign: 'top' });
            const bx = 2.05, bw = colW - 1.85, by = cy + 0.66;
            s.addShape('rect', { x: bx, y: by, w: bw, h: 0.1, fill: { color: TRACK }, line: { color: TRACK, width: 0 } });
            let xx = bx; [[x.cnt.c, OK], [x.cnt.o, OBS], [x.cnt.n, BAD]].forEach(([v, c]) => { if (!v) return; const w = bw * v / ev; s.addShape('rect', { x: xx, y: by, w, h: 0.1, fill: { color: c }, line: { color: c, width: 0 } }); xx += w; });
          }
        }
        if (photos.length) {
          const area = { x: 4.85, y: top, w: SW - 4.85 - 0.38, h: SH - 0.45 - top };
          const [now, later] = fitChunk(rest, area, 1.15);
          drawPhotos(s, mosaic(now, area).placed); rest = later;
        }
      }
      while (rest.length) {
        const first = !items.length && rest === photos;
        const s = chrome(first ? sec.titulo : sec.titulo + ' (cont.)', first ? sec.intro : '');
        const top = first && sec.intro ? 1.4 : 1.05;
        const area = { x: 0.38, y: top, w: SW - 0.76, h: SH - 0.42 - top };
        const [now, later] = fitChunk(rest, area, 1.35);
        drawPhotos(s, mosaic(now, area).placed); rest = later;
      }
      if (riesgos) {
        const QW = SW - 0.76 - 0.3 - 1.95, QFS = 7.5, NFS = 8;
        const lines = (t, fs, w) => { const cpl = Math.max(10, Math.floor(w * 72 / (fs * 0.5))); let L = 1, cur = 0;
          for (const wd of String(t || '').split(/\s+/)) { const l = wd.length; if (cur && cur + 1 + l > cpl) { L++; cur = l; } else cur = cur ? cur + 1 + l : l; } return L; };
        const HEADH = 0.26, GAP = 0.04;
        const rows = [];
        for (const it of items) {
          const info = RFC[rfCodeOf(it)], st = CC[it.id] || {};
          if (!info || !info.cc || !Object.values(st).some(Boolean)) continue;
          rows.push({ head: it.texto, h: HEADH });
          for (const c of info.cc) {
            const nl = lines(c.id + '  ' + c.n, NFS, QW), ql = c.t ? lines('Pregunta al trabajador: ' + c.t, QFS, QW) : 0;
            rows.push({ id: c.id, n: c.n, q: c.t || '', v: st[c.id], nl, ql, h: 0.1 + nl * NFS * 1.2 / 72 + (ql ? 0.03 + ql * QFS * 1.18 / 72 : 0) + 0.06 });
          }
        }
        const groups = []; for (const r of rows) { if (r.head) groups.push([r]); else groups[groups.length - 1].push(r); }
        const avail = k => SH - 0.42 - (k === 0 ? 1.38 : 1.05);
        const hsum = a => a.reduce((t, r) => t + r.h + GAP, 0);
        const pages = []; let pg = [];
        for (const g of groups) {
          if (pg.length && hsum(pg) + hsum(g) > avail(pages.length)) { pages.push(pg); pg = []; }
          for (const r of g) {
            if (pg.length && hsum(pg) + r.h + GAP > avail(pages.length)) { pages.push(pg); pg = r.head ? [] : [{ head: g[0].head + ' (cont.)', h: HEADH }]; }
            pg.push(r);
          }
        }
        if (pg.length) pages.push(pg);
        for (let k = 0; k < pages.length; k++) {
          const s = chrome('Controles críticos verificados' + (k ? ' (cont.)' : ''), k ? '' : 'Verificación en terreno de los controles críticos de cada riesgo de fatalidad, con la pregunta realizada al trabajador (SIGO-G-012 Controles Críticos que Salvan Vidas).');
          let y = k ? 1.05 : 1.38;
          for (const r of pages[k]) {
            const h = r.h;
            if (r.head) {
              s.addShape('rect', { x: 0.38, y, w: SW - 0.76, h, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });
              s.addText(r.head, { x: 0.5, y, w: SW - 1, h, fontFace: FB, fontSize: 9, bold: true, color: ON, margin: 0, valign: 'middle' });
            } else {
              const c = r.v === 'si' ? OK : r.v === 'no' ? BAD : r.v === 'na' ? NA : 'C9CED2', t = r.v === 'si' ? 'VERIFICADO' : r.v === 'no' ? 'NO IMPLEMENTADO' : r.v === 'na' ? 'NO APLICA' : 'SIN VERIFICAR';
              s.addShape('rect', { x: 0.38, y, w: SW - 0.76, h, fill: { color: WHITE }, line: { color: HAIR, width: 0.5 } });
              s.addShape('rect', { x: 0.38, y, w: 0.06, h, fill: { color: c }, line: { color: c, width: 0 } });
              const nh = r.nl * NFS * 1.2 / 72;
              s.addText([{ text: r.id + '  ', options: { bold: true, color: HEAD } }, { text: r.n, options: { bold: true, color: INK } }], { x: 0.58, y: y + 0.06, w: QW, h: nh + 0.02, fontFace: FB, fontSize: NFS, margin: 0, valign: 'top' });
              if (r.q) s.addText([{ text: 'Pregunta al trabajador: ', options: { bold: true, color: MUT } }, { text: r.q, options: { color: INK } }], { x: 0.58, y: y + 0.06 + nh + 0.03, w: QW, h: r.ql * QFS * 1.18 / 72 + 0.02, fontFace: FB, fontSize: QFS, margin: 0, valign: 'top', lineSpacingMultiple: 0.98 });
              s.addShape('roundRect', { x: SW - 2.15, y: y + (h - 0.21) / 2, w: 1.7, h: 0.21, rectRadius: 0.1, fill: { color: c }, line: { color: c, width: 0 } });
              s.addText(t, { x: SW - 2.15, y: y + (h - 0.21) / 2, w: 1.7, h: 0.21, fontFace: FB, fontSize: 6.5, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
            }
            y += h + GAP;
          }
        }
      }
    }

    // ---------- Hallazgos ----------
    {
      const kpiBand = s => {
        s.addShape('rect', { x: 0, y: 4.45, w: SW, h: 0.78, fill: { color: DEEP }, line: { color: DEEP, width: 0 } });
        [[String(nH), nH === 1 ? 'Hallazgo detectado' : 'Hallazgos detectados', ON], [String(nC), nC === 1 ? 'Acción ejecutada' : 'Acciones ejecutadas', ON], [pctC + '%', 'Cierre de hallazgos · ' + (100 - pctC) + '% pendiente', BIG]].forEach((k, i) => {
          const x = 0.38 + i * 3.1;
          s.addText(k[0], { x, y: 4.5, w: 1.3, h: 0.68, fontFace: FT, fontSize: k[0].length > 3 ? 24 : 28, color: k[2], margin: 0, valign: 'middle', fit: 'shrink' });
          s.addText(k[1], { x: x + 1.35, y: 4.5, w: 1.7, h: 0.68, fontFace: FB, fontSize: 9.5, bold: true, color: LBLUE, margin: 0, valign: 'middle' });
        });
      };
      if (!nH) {
        const s = chrome('Hallazgos y acciones correctivas');
        s.addShape('roundRect', { x: 2.5, y: 1.5, w: 5, h: 2.3, rectRadius: 0.08, fill: { color: WHITE }, line: { color: WHITE, width: 0 }, shadow: SHADOW() });
        s.addShape('ellipse', { x: 4.6, y: 1.75, w: 0.8, h: 0.8, fill: { color: OK }, line: { color: OK, width: 0 } });
        s.addText('✓', { x: 4.6, y: 1.75, w: 0.8, h: 0.8, fontFace: FB, fontSize: 30, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
        s.addText('Sin hallazgos en la visita', { x: 2.5, y: 2.7, w: 5, h: 0.45, fontFace: FT, fontSize: 18, color: HEAD, align: 'center', margin: 0 });
        s.addText('Todas las condiciones inspeccionadas se encontraron conformes.', { x: 2.5, y: 3.15, w: 5, h: 0.3, fontFace: FB, fontSize: 10, color: INK, align: 'center', margin: 0 });
        kpiBand(s);
      } else {
        const per = 2;
        for (let i = 0; i < nH; i += per) {
          const ch = HZ.slice(i, i + per), last = i + per >= nH;
          const s = chrome('Hallazgos y acciones correctivas' + (i ? ' (cont.)' : ''), i ? '' : `Se ${nH === 1 ? 'detectó' : 'detectaron'} ${nH} ${nH === 1 ? 'hallazgo' : 'hallazgos'} durante la visita.`);
          const top = i ? 1.05 : 1.35, bottom = last ? 4.32 : SH - 0.42;
          const hh = (bottom - top - 0.12 * (ch.length - 1)) / ch.length;
          ch.forEach((h, j) => {
            const y = top + j * (hh + 0.12), closed = h.estado === 'cerrado', c = closed ? OK : BAD;
            const fotos = (h.fotos || []).map(o => { const q = ph(o, ''); if (q) { q.badge = o.tag === 'despues' ? 'CORRECCIÓN' : 'HALLAZGO'; q.badgeC = o.tag === 'despues' ? OK : BAD; } return q; }).filter(Boolean);
            const cw = fotos.length ? 5.6 : SW - 0.76;
            s.addShape('rect', { x: 0.38, y, w: cw, h: hh, fill: { color: WHITE }, line: { color: WHITE, width: 0 }, shadow: SHADOW() });
            s.addShape('rect', { x: 0.38, y, w: 0.07, h: hh, fill: { color: c }, line: { color: c, width: 0 } });
            s.addShape('ellipse', { x: 0.58, y: y + 0.14, w: 0.42, h: 0.42, fill: { color: HEAD }, line: { color: HEAD, width: 0 } });
            s.addText('H' + (i + j + 1), { x: 0.58, y: y + 0.14, w: 0.42, h: 0.42, fontFace: FT, fontSize: 11, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
            // pill personalizada de estado
            s.addShape('roundRect', { x: 0.38 + cw - 1.15, y: y + 0.15, w: 1.0, h: 0.22, rectRadius: 0.11, fill: { color: closed ? OK : OBS }, line: { color: closed ? OK : OBS, width: 0 } });
            s.addText(closed ? 'CERRADO' : 'PENDIENTE', { x: 0.38 + cw - 1.15, y: y + 0.15, w: 1.0, h: 0.22, fontFace: FB, fontSize: 6.5, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
            const tw = cw - 0.95 - 1.25, bodyH = hh - 0.7;
            s.addText([
              { text: 'HALLAZGO', options: { fontSize: 7, bold: true, color: BAD, breakLine: true, charSpacing: 1 } },
              { text: h.texto || '-', options: { fontSize: 9.5, color: INK, breakLine: true } },
              { text: ' ', options: { fontSize: 5, breakLine: true } },
              { text: 'ACCIÓN CORRECTIVA O MITIGADORA', options: { fontSize: 7, bold: true, color: OK, breakLine: true, charSpacing: 1 } },
              { text: (() => { const ls = String(h.accion || '').split('\n').map(t => t.trim()).filter(Boolean); return ls.length > 1 ? ls.map(t => '• ' + t).join('\n') : (ls[0] || 'Pendiente de definir'); })(), options: { fontSize: 9.5, color: h.accion ? INK : MUT } }
            ], { x: 1.12, y: y + 0.12, w: cw - 0.95 - 1.25, h: hh - 0.5, fontFace: FB, margin: 0, valign: 'top', fit: 'shrink' });
            s.addText([
              { text: 'Responsable: ', options: { bold: true } }, { text: (h.resp || '—') + '     ' },
              { text: 'Plazo: ', options: { bold: true } }, { text: h.plazo || '—' }
            ], { x: 1.12, y: y + hh - 0.3, w: cw - 0.95, h: 0.22, fontFace: FB, fontSize: 8, color: MUT, margin: 0, valign: 'middle' });
            if (fotos.length) {
              const area = { x: 0.38 + cw + 0.18, y, w: SW - 0.38 - (0.38 + cw + 0.18), h: hh };
              drawPhotos(s, mosaic(fotos.slice(0, 4), area, 0.08).placed);
            }
          });
          if (last) kpiBand(s);
        }
      }
    }
    return pres;
  }

  g.buildPpt = buildPpt; g.PPT_PALETAS = PALETAS;
  if (typeof module !== 'undefined') module.exports = buildPpt;
})(typeof window !== 'undefined' ? window : globalThis);
