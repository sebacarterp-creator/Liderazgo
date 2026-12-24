/* Liderazgo — inspecciones de Gestión de Liderazgo (WSS) */
'use strict';
const APP_VER = 17;
{
const SUPABASE_URL = 'https://lsrumzymbktvpcvjdrdz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxzcnVtenltYmt0dnBjdmpkcmR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMDEzMjIsImV4cCI6MjEwMDU3NzMyMn0.ssfhKCo6LZtLA6k6TGpt3KyXcwtQ9nb8lz5GU4e5lHA';
const DOMINIO_USUARIOS = 'epp-wss.app'; // mismos usuarios que la app de EPP
const BUCKET = 'liderazgo';
const DIAS_BORRADO_FOTOS = 90;
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rid = () => Math.random().toString(36).slice(2, 10);
const clone = o => JSON.parse(JSON.stringify(o));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmtF = s => s ? String(s).slice(0, 10).split('-').reverse().join('-') : '';
const ls = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const ICAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const IGAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/></svg>';
const IPPT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-5-5l5 5 5-5M5 20h14"/></svg>';
const IMENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const IBACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

/* ---------- estado ---------- */
let session = null, profile = null;
let lugares = new Map(), cfg = {}, refs = new Map(), insps = [], rfCat = {};
const openCC = new Set();
let V = { n: 'login' }, loading = false, menuOpen = false, loginErr = '';
let cur = null, curId = null, curMeta = null, step = 0;
const pend = {};              // destino -> [{tmp,url}]
const urls = new Map();       // ruta de foto -> URL firmada / local
let editP = null, editId = null, editDirty = false, editQ = null, qDirty = false;
let photoTarget = null, newSel = null;
let pptMode = 'seed', impZip = null, impImgs = [], impAssign = new Map(), impSel = null, impBusy = '';

const isAdmin = () => profile?.rol === 'administrador';
const allowed = () => ['administrador', 'supervisor'].includes(profile?.rol);

/* ---------- UI básica ---------- */
function toast(m, ms = 3400) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function ask(msg, ok = 'Aceptar', danger) {
  return new Promise(res => {
    const o = $('#ovl');
    o.innerHTML = `<div class="ov"><div class="dlg"><p>${esc(msg)}</p><div class="row"><button class="btn g grow" data-a="0">Cancelar</button><button class="btn ${danger ? 'r' : ''} grow" data-a="1">${esc(ok)}</button></div></div></div>`;
    o.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; o.innerHTML = ''; o.onclick = null; res(b.dataset.a === '1'); };
  });
}
function viewer(src) {
  const o = $('#ovl');
  o.innerHTML = `<div class="ov" data-close><img alt="Foto" src="${esc(src)}"><button class="btn g" style="position:absolute;top:calc(env(safe-area-inset-top) + 12px);right:12px;background:#fff;color:#123" data-close>Cerrar</button></div>`;
  o.onclick = e => { if (e.target.closest('[data-close]')) { o.innerHTML = ''; o.onclick = null; } };
}
function shell(title, sub, back, body) {
  $('#root').innerHTML = `<header class="bar">
    ${back ? `<button class="back" data-act="back" aria-label="Volver">${IBACK}</button>` : ''}
    <h1 id="ttl">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</h1>
    <span class="sv" id="sv"></span>
    <button class="mb" data-act="menu" aria-label="Menú">${IMENU}</button>
    ${menuOpen ? `<div class="menu"><button data-act="reload">Actualizar datos</button><button data-act="pw">Cambiar contraseña</button><button data-act="logout">Cerrar sesión</button><div class="mut" style="font-size:12px;padding:6px 14px 2px">Versión ${APP_VER}</div></div>` : ''}
  </header><main id="view">${body}</main>`;
}
function setSave(t) { const e = $('#sv'); if (e) e.textContent = t || ''; }
function busyInput() { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); }

/* ---------- autenticación ---------- */
const usernameToEmail = u => { u = (u || '').trim().toLowerCase(); return u.includes('@') ? u : `${u}@${DOMINIO_USUARIOS}`; };
function rLogin() {
  $('#root').innerHTML = `<div class="login"><div style="width:100%;max-width:380px">
    <div class="logo"><svg width="54" height="54" viewBox="0 0 120 150" aria-hidden="true"><rect x="16" y="14" width="88" height="124" rx="10" fill="#fffcf5"/><rect x="42" y="6" width="36" height="16" rx="5" fill="#f2c200"/><g fill="none" stroke-width="7" stroke-linecap="round"><path d="M30 50l7 7 12-14" stroke="#1f9d55"/><path d="M30 86l7 7 12-14" stroke="#1f9d55"/></g><g fill="#2b4150" opacity=".35"><rect x="58" y="46" width="34" height="8" rx="4"/><rect x="58" y="82" width="28" height="8" rx="4"/></g></svg><div><h1 style="color:#fff;margin:0">Liderazgo</h1><span style="opacity:.85">Gestión de Liderazgo · WSS</span></div></div>
    <form class="box" id="lf">
      <label class="f" for="lu">Usuario</label><input class="t" id="lu" autocomplete="username" autocapitalize="none" value="${esc(ls.get('gl-user', ''))}">
      <label class="f" for="lp">Contraseña</label><div class="pw"><input class="t" id="lp" type="password" autocomplete="current-password"><button type="button" data-act="eye">Ver</button></div>
      ${loginErr ? `<div class="err">${esc(loginErr)}</div>` : ''}
      <button class="btn y full" style="margin-top:16px" ${loading ? 'disabled' : ''}>${loading ? 'Ingresando…' : 'Ingresar'}</button>
      <p class="mut" style="margin:12px 0 0">Usa el mismo usuario y contraseña de la app de EPP. Si no tienes cuenta o la olvidaste, avisa al administrador.</p>
    </form></div></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    const u = $('#lu').value.trim(), p = $('#lp').value;
    if (!u || !p) { loginErr = 'Ingresa tu usuario y contraseña.'; return rLogin(); }
    loading = true; loginErr = ''; rLogin();
    const { error } = await sb.auth.signInWithPassword({ email: usernameToEmail(u), password: p });
    loading = false;
    if (error) { loginErr = /invalid login/i.test(error.message) ? 'Usuario o contraseña incorrectos.' : error.message; return rLogin(); }
    ls.set('gl-user', u);
  };
}
async function afterAuth() {
  const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  profile = data || null;
  if (!allowed()) {
    $('#root').innerHTML = `<div class="login"><div class="box"><h1>Sin acceso</h1><p>Tu usuario no tiene permiso para usar esta app. Solo pueden entrar coordinadores y el administrador.</p><button class="btn full" data-act="logout">Cerrar sesión</button></div></div>`;
    return;
  }
  V = { n: 'home' };
  shell('Liderazgo', 'Cargando…', false, '<p class="mut">Cargando…</p>');
  await loadAll();
  render();
  if (isAdmin()) limpiarFotosAntiguas();
}

/* ---------- datos ---------- */
// Cada sección tiene criterios (items). Un criterio puede evaluarse (Cumple/Obs/No cumple) o ser solo de fotos,
// y tiene varias fotos de ejemplo (refs) y varias fotos tomadas. Convierte la estructura antigua (puntos de foto).
function normP(p) {
  for (const s of p.secciones || []) {
    s.items = (s.items || []).map(it => ({ buscar: '', ...it, refs: it.refs || (it.ref ? [it.ref] : []) }));
    if ((s.fotos || []).length) s.items.push(...s.fotos.map(f => ({ id: f.id, texto: f.nombre || '', buscar: f.criterio || '', refs: f.ref ? [f.ref] : [], soloFoto: true })));
    delete s.fotos;
  }
  return p;
}
async function loadAll() {
  const [l, c, rfq, i] = await Promise.all([
    sb.from('gl_lugares').select('*').order('orden'),
    sb.from('gl_config').select('data').eq('id', 'general').maybeSingle(),
    sb.from('gl_config').select('data').eq('id', 'rf').maybeSingle(),
    sb.from('gl_inspecciones').select('id,lugar_id,lugar_nombre,fecha,inspectores,estado,progreso,created_by,created_by_name,created_at,updated_at,ppt_at,fotos_borradas').order('updated_at', { ascending: false }).limit(200)
  ]);
  if (l.error || i.error) toast('No se pudieron cargar los datos. Revisa tu conexión.');
  lugares = new Map((l.data || []).map(r => [r.id, normP({ ...r.config, nombre: r.nombre, orden: r.orden })]));
  cfg = c.data?.data || {};
  rfCat = rfq.data?.data?.rf || {};
  insps = i.data || [];
  await loadRefs();
}
function refIds() {
  const ids = new Set();
  for (const p of lugares.values()) for (const s of p.secciones || []) for (const it of s.items || []) for (const r of it.refs || []) ids.add(r);
  if (cfg.portada) ids.add(cfg.portada);
  return [...ids];
}
async function loadRefs(ids = refIds()) {
  const need = ids.filter(id => !refs.has(id));
  for (let k = 0; k < need.length; k += 20) {
    const { data } = await sb.from('gl_refs').select('id,data').in('id', need.slice(k, k + 20));
    for (const r of data || []) refs.set(r.id, r.data);
  }
}
const refSrc = id => refs.get(id) || '';
async function signPaths(paths) {
  const need = [...new Set(paths)].filter(p => p && !urls.has(p));
  for (let k = 0; k < need.length; k += 50) {
    const { data } = await sb.storage.from(BUCKET).createSignedUrls(need.slice(k, k + 50), 60 * 60 * 8);
    for (const r of data || []) if (r.signedUrl) urls.set(r.path, r.signedUrl);
  }
}
function inspPaths(d) {
  const out = [];
  for (const a of Object.values(d.f || {})) for (const o of a) out.push(o.id);
  for (const a of Object.values(d.x || {})) for (const o of a) out.push(o.id);
  for (const h of d.h || []) for (const o of h.fotos || []) out.push(o.id);
  for (const w of d.conv || []) for (const o of w.fotos || []) out.push(o.id);
  return out;
}

/* ---------- render ---------- */
function render() {
  if (!session) return rLogin();
  const n = V.n;
  if (n === 'home') return rHome();
  if (n === 'nueva') return rNueva();
  if (n === 'insp') return rInsp();
  if (n === 'lugares') return rLugares();
  if (n === 'pedit') return rEdit();
  if (n === 'preg') return rPreg();
  if (n === 'pw') return rPw();
  if (n === 'pimp') return rImp();
}
function stats(d) {
  let it = 0, itOk = 0, ph = 0;
  for (const s of d.p?.secciones || []) for (const x of s.items || []) { if (!x.soloFoto) { it++; if (d.r?.[x.id]?.e) itOk++; } ph += (d.f?.[x.id] || []).length; }
  for (const w of d.conv || []) {
    for (const q of d.preg || []) if (q.tipo !== 'texto') { it++; if (w.r?.[q.id]) itOk++; }
    it++; if ((w.fotos || []).length) itOk++;
  }
  return { it, itOk, ph, pct: it ? Math.round(itOk * 100 / it) : 100 };
}
const ITRASH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
async function borrarInsp(id) {
  try { const { data: files } = await sb.storage.from(BUCKET).list(id, { limit: 1000 }); const paths = (files || []).map(f => id + '/' + f.name);
    for (let k = 0; k < paths.length; k += 100) await sb.storage.from(BUCKET).remove(paths.slice(k, k + 100)); } catch {}
  const { error } = await sb.from('gl_inspecciones').delete().eq('id', id);
  if (error) { toast('No se pudo eliminar.'); return false; }
  insps = insps.filter(x => x.id !== id); return true;
}
function rHome() {
  const enc = insps.filter(i => i.estado !== 'final'), fin = insps.filter(i => i.estado === 'final');
  const first = (profile?.nombre || '').split(' ')[0];
  const card = i => `<div class="insw"><button class="ins" data-act="open" data-id="${esc(i.id)}"><div class="ring" style="--p:${i.progreso || 0}"><span>${i.progreso || 0}%</span></div><div class="grow"><b>${esc(i.lugar_nombre)}</b><span class="mut">${esc(fmtF(i.fecha))} · ${esc(i.inspectores || '')}${i.created_by_name ? ' · ' + esc(i.created_by_name) : ''}${i.fotos_borradas ? ' · fotos borradas' : ''}</span></div></button>${(i.created_by === session.user.id || isAdmin()) ? `<button class="del" data-act="delh" data-id="${esc(i.id)}" aria-label="Eliminar inspección ${esc(i.lugar_nombre)}">${ITRASH}</button>` : ''}</div>`;
  shell('Liderazgo', 'Gestión de Liderazgo · WSS', false, `
  <section class="hero">
    <div><p style="margin-bottom:4px;opacity:1;font-weight:700;font-size:18px">Hola${first ? ', ' + esc(first) : ''}</p><p>Parte con un conversatorio con el trabajador y luego la app te guía punto por punto: qué revisar, dónde tomar cada foto y cómo debe verse. Al final descargas la PPT lista.</p>
    <button class="btn y" data-act="nueva">Nueva inspección</button></div>
    <svg viewBox="0 0 120 150" aria-hidden="true"><rect x="16" y="14" width="88" height="124" rx="10" fill="#fffcf5"/><rect x="42" y="6" width="36" height="16" rx="5" fill="#f2c200"/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M30 46l6 6 10-12" stroke="#1f9d55"/><path d="M30 76l6 6 10-12" stroke="#1f9d55"/><path d="M31 104l12 12m0-12l-12 12" stroke="#d63a2f"/></g><g fill="#2b4150" opacity=".35"><rect x="56" y="44" width="36" height="6" rx="3"/><rect x="56" y="74" width="30" height="6" rx="3"/><rect x="56" y="104" width="34" height="6" rx="3"/></g></svg>
  </section>
  <div class="sec-h"><h2>En curso</h2><span class="mut">${enc.length}</span></div>
  ${enc.length ? enc.map(card).join('') : '<div class="empty">No hay inspecciones en curso.</div>'}
  <div class="sec-h"><h2>Finalizadas</h2><span class="mut">${fin.length}</span></div>
  ${fin.length ? fin.slice(0, 40).map(card).join('') : '<div class="empty">Aún no hay inspecciones finalizadas.</div>'}
  <div class="sec-h"><h2>Lugares de trabajo y criterios</h2></div>
  <button class="ins" data-act="lugares"><div class="grow"><b>${lugares.size} ${lugares.size === 1 ? 'lugar de trabajo' : 'lugares de trabajo'}</b><span class="mut">${isAdmin() ? 'Edita checklist, riesgos críticos, puntos de foto y preguntas del conversatorio' : 'Revisa los puntos de foto y criterios de cada lugar de trabajo'}</span></div><span aria-hidden="true">›</span></button>`);
}

function rNueva() {
  const ps = [...lugares.entries()].map(([id, p]) => ({ id, ...p }));
  if (newSel && !lugares.has(newSel)) newSel = null;
  if (!newSel && ps.length === 1) newSel = ps[0].id;
  const defIns = ls.get('gl-insp', [profile?.cargo, profile?.grupo].filter(Boolean).join(' ') || 'Coordinador de Turno');
  shell('Nueva inspección', 'Elige el lugar de trabajo', true, `
  <label class="f">Lugar de trabajo</label>
  ${ps.length ? ps.map(p => { const nf = (p.secciones || []).reduce((a, s) => a + (s.items || []).length, 0); return `<button class="pick ${newSel === p.id ? 'on' : ''}" data-act="sel" data-id="${esc(p.id)}"><b>${esc(p.nombre)}</b><br><span class="mut">${(p.secciones || []).length} secciones · ${nf} criterios · conversatorio con ${p.conv?.trabajadores || 1} ${(p.conv?.trabajadores || 1) === 1 ? 'trabajador' : 'trabajadores'}</span></button>`; }).join('') : '<div class="empty">Todavía no hay lugares de trabajo configurados.</div>'}
  <label class="f" for="nf">Fecha</label><input class="t" type="date" id="nf" value="${today()}">
  <label class="f" for="ni">Inspeccionan</label><input class="t" id="ni" value="${esc(defIns)}">
  <div style="margin-top:18px"><button class="btn y full" data-act="crear" ${newSel ? '' : 'disabled'}>Comenzar inspección</button></div>`);
}

/* ---------- inspección guiada ---------- */
function stepsOf(d) { return [{ k: 'c' }, ...(d.p.secciones || []).map(s => ({ k: 's', s })), { k: 'h' }, { k: 'r' }]; }
function secItem(id) { for (const s of cur.p.secciones) for (const it of s.items || []) if (it.id === id) return { s, it }; return {}; }
function secCount(s) { let t = 0, o = 0, ph = 0; for (const x of s.items || []) { if (!x.soloFoto) { t++; if (cur.r[x.id]?.e) o++; } ph += (cur.f[x.id] || []).length; } return [o, t, ph]; }
function convCount() { let t = 0, o = 0; for (const w of cur.conv) { for (const q of cur.preg) if (q.tipo !== 'texto') { t++; if (w.r[q.id]) o++; } t++; if ((w.fotos || []).length) o++; } return [o, t]; }
const isAlert = (q, v) => (q.opciones || []).some(op => op.t === v && op.alerta);
const wAlert = w => cur.preg.some(q => isAlert(q, w.r[q.id]));

function rInsp() {
  const st = stepsOf(cur); step = Math.max(0, Math.min(step, st.length - 1));
  const chips = st.map((x, i) => {
    let lbl, extra = '', ok = false;
    if (x.k === 'c') { const [o, t] = convCount(); lbl = 'Conversatorio'; extra = `<i>${o}/${t}</i>`; ok = t && o === t; }
    else if (x.k === 's') { const [o, t, ph] = secCount(x.s); lbl = x.s.titulo; extra = t ? `<i>${o}/${t}</i>` : `<i>${ph} fotos</i>`; ok = t ? o === t : ph > 0; }
    else if (x.k === 'h') { lbl = 'Hallazgos'; extra = `<i>${cur.h.length}</i>`; }
    else lbl = 'Resumen y PPT';
    return `<button class="${i === step ? 'on' : ''} ${ok ? 'ok' : ''}" data-act="go" data-i="${i}">${esc(lbl)}${extra}</button>`;
  }).join('');
  const x = st[step];
  const body = x.k === 'c' ? rConv() : x.k === 's' ? rSec(x.s) : x.k === 'h' ? rHz() : rRes();
  shell(cur.p.nombre, fmtF(cur.fecha), true, `<nav class="steps" id="steps">${chips}</nav>${body}
  <div class="nav">${step > 0 ? '<button class="btn g" data-act="prev">Anterior</button>' : ''}${step < st.length - 1 ? '<button class="btn" data-act="next">Siguiente</button>' : ''}</div>`);
  setSave(dirty ? 'Sin guardar' : 'Guardado');
  const on = $('#steps .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function rConv() {
  return `<h2 class="step-t">Conversatorio con el trabajador</h2>
  <p class="info">Antes de revisar el área, tómate unos minutos para conversar con el trabajador: cómo está, cómo ha descansado y si tiene algo que contarnos. Las respuestas no llevan su nombre.</p>
  ${cur.conv.map((w, i) => cvHTML(w, i)).join('')}
  <button class="btn l full" data-act="cvadd">Agregar otro trabajador</button>`;
}
function cvHTML(w, i) {
  const al = wAlert(w), t = 'cv:' + w.id, ft = cur.fotoT || {};
  return `<div class="card cv ${al ? 'alert' : ''}" id="cv-${esc(w.id)}">
    <div class="row"><h3 class="grow" style="font-size:19px">Trabajador ${i + 1}</h3>${cur.conv.length > 1 ? `<button class="btn sm r" data-act="cvdel" data-w="${esc(w.id)}">Quitar</button>` : ''}</div>
    <label class="f">Cargo o puesto (opcional)</label><input class="t" data-k="cv" data-w="${esc(w.id)}" data-fld="cargo" value="${esc(w.cargo)}" placeholder="Ej: Operador de procesos">
    <div style="margin-top:14px">${cur.preg.map(q => q.tipo === 'texto'
      ? `<div class="q"><b>${esc(q.texto)}</b><textarea class="t" data-k="cvq" data-w="${esc(w.id)}" data-q="${esc(q.id)}" placeholder="Lo que nos cuente (opcional)">${esc(w.r[q.id] || '')}</textarea></div>`
      : `<div class="q"><b>${esc(q.texto)}</b><div class="qopts">${(q.opciones || []).map(op => `<button class="${w.r[q.id] === op.t ? 'on' : ''} ${op.alerta ? 'al' : ''}" data-act="cvans" data-w="${esc(w.id)}" data-q="${esc(q.id)}" data-v="${esc(op.t)}" aria-pressed="${w.r[q.id] === op.t}">${esc(op.t)}</button>`).join('')}</div></div>`).join('')}</div>
    ${al ? `<div class="note" style="color:inherit;background:light-dark(#fff6dc,#3a3215)"><b>Hay una respuesta que requiere atención.</b> Anota qué se hizo (por ejemplo: se conversó con jefatura, se reasignó la tarea, se aplicó test de fatiga).</div><textarea class="t" style="margin-top:8px" data-k="cv" data-w="${esc(w.id)}" data-fld="accion" placeholder="Acción tomada">${esc(w.accion || '')}</textarea>` : ''}
    <div class="pt ${(w.fotos || []).length ? 'done' : ''}" style="margin:14px 0 0;grid-template-columns:minmax(0,1fr)">
      <div><h3><span class="num">${(w.fotos || []).length ? '✓' : 'EPP'}</span><span>${esc(ft.nombre || 'Trabajador con sus EPP')}</span></h3>
      ${ft.criterio ? `<p>${esc(ft.criterio)}</p>` : ''}
      <div class="thumbs">${thumbs(t, w.fotos)}</div>${phBtns(t, (w.fotos || []).length ? 'Otra foto' : 'Tomar foto')}</div></div>
  </div>`;
}
function rSec(s) {
  const r = s.tipo === 'riesgos', ev = (s.items || []).filter(x => !x.soloFoto).length;
  return `<h2 class="step-t">${esc(s.titulo)}</h2>${s.intro ? `<p class="mut" style="margin:0 0 12px">${esc(s.intro)}</p>` : ''}
  ${ev ? `<p class="info">${r ? 'Revisa si la ART identifica cada riesgo crítico. Las fotos son opcionales: agrega las que sirvan como evidencia.' : 'Evalúa cada criterio y agrega las fotos que sirvan como evidencia (las que necesites).'}</p>` : '<p class="info">Toma las fotos que sirvan como evidencia de cada tema (las que necesites).</p>'}
  ${(s.items || []).map(it => itemHTML(s, it)).join('')}
  ${exHTML(s)}`;
}
const rfCode = it => { const m = it.rf || (String(it.texto || '').match(/RF[-\s]?0?(\d{1,2})\b/i) || [])[1]; return m ? String(m).padStart(2, '0') : null; };
const rfInfo = (it, src) => { const c = rfCode(it); return c ? ((src || cur)?.rfc?.[c] || rfCat[c] || null) : null; };
function ccHTML(it) {
  const info = rfInfo(it); if (!info || !(info.cc || []).length) return '';
  const st = cur.cc?.[it.id] || {}, n = info.cc.filter(c => st[c.id] !== 'na').length, nna = info.cc.length - n, ok = info.cc.filter(c => st[c.id] === 'si').length, no = info.cc.filter(c => st[c.id] === 'no').length;
  return `<details class="ccs" data-cc="${esc(it.id)}" ${openCC.has(it.id) ? 'open' : ''}><summary>Controles críticos <span class="mut">· ${ok}/${n} verificados${nna ? ` · ${nna} no aplica` : ''}${no ? ` · <b style="color:var(--bad)">${no} no</b>` : ''}</span></summary>
    ${info.cc.map(c => `<div class="cc"><b>${esc(c.id)} · ${esc(c.n)}</b>
      ${c.t ? `<p><span class="mut">Pregunta al trabajador:</span> ${esc(c.t)}</p>` : ''}
      ${c.s ? `<p><span class="mut">Verificación del supervisor:</span> ${esc(c.s)}</p>` : ''}
      <div class="seg s3">${[['si', 'Sí', 'var(--ok)'], ['no', 'No', 'var(--bad)'], ['na', 'No aplica', 'var(--mut)']].map(([v, l, col]) => `<button style="--c:${col}" class="${st[c.id] === v ? 'on' : ''}" data-act="cc" data-i="${esc(it.id)}" data-c="${esc(c.id)}" data-v="${v}" aria-pressed="${st[c.id] === v}">${l}</button>`).join('')}</div></div>`).join('')}
    ${no ? '<div class="note"><b>Si alguna de las preguntas tiene como respuesta "NO", detenga la actividad.</b> Trabajador: aplique tarjeta verde y notifique al supervisor. Supervisor: gestione y asegure la implementación del control crítico en terreno. Se creó un hallazgo por cada control en "No".</div>' : ''}
    <p class="mut" style="font-size:12px;margin:8px 0 0">Fuente: SIGO-G-012 Controles Críticos que Salvan Vidas.</p></details>`;
}
function itemHTML(s, it) {
  const r = cur.r[it.id] || {}, risk = s.tipo === 'riesgos', arr = cur.f[it.id] || [], t = 'pt:' + it.id;
  const ops = risk ? [['si', 'Identifica', 'var(--ok)'], ['no', 'No identifica', 'var(--bad)'], ['na', 'No aplica', 'var(--mut)']]
    : [['c', 'Cumple', 'var(--ok)'], ['n', 'No cumple', 'var(--bad)'], ['na', 'No aplica', 'var(--mut)']];
  const hz = cur.h.findIndex(h => h.origen === it.id);
  const showObs = !it.soloFoto && (!risk || (r.e && r.e !== 'si') || r.obs);
  const refs = (it.refs || []).map(refSrc).filter(Boolean);
  return `<div class="it ${arr.length ? 'done' : ''}" id="it-${esc(it.id)}"><b style="font-size:17px">${esc(it.texto)}</b>
   ${it.buscar ? `<p style="margin:2px 0 8px;font-size:15px"><span class="mut">Qué buscar:</span> ${esc(it.buscar)}</p>` : ''}
   ${refs.length ? `<div class="mut" style="font-size:12px;margin-bottom:4px">Ejemplos de referencia</div><div class="refrow">${refs.map(src => `<button class="ref" data-act="ver" data-src="${esc(src)}" aria-label="Ver ejemplo" style="background:url('${esc(src)}') center/cover"></button>`).join('')}</div>` : ''}
   ${it.soloFoto ? '' : `<div class="seg s3">${ops.map(([v, l, c]) => `<button style="--c:${c}" class="${r.e === v ? 'on' : ''}" data-act="est" data-i="${esc(it.id)}" data-v="${v}" aria-pressed="${r.e === v}">${l}</button>`).join('')}</div>`}
   ${showObs ? `<textarea class="t" data-k="obs" data-i="${esc(it.id)}" placeholder="${risk ? 'Observación (sale en la PPT)' : 'Observaciones (opcional, salen en la PPT)'}">${esc(r.obs || '')}</textarea>` : ''}
   ${hz >= 0 ? `<div class="note">Se creó el hallazgo H${hz + 1}. Complétalo en el paso Hallazgos.</div>` : ''}
   ${risk ? ccHTML(it) : ''}
   <div class="mut" style="font-size:12px;margin:10px 0 4px">Fotos tomadas${arr.length ? ' (' + arr.length + ')' : ''}</div>
   <div class="thumbs">${thumbs(t, arr)}</div>${phBtns(t, arr.length ? 'Otra foto' : 'Tomar foto')}</div>`;
}
function thumbs(t, arr) {
  return [...(arr || []).map(o => { const u = urls.get(o.id) || ''; return `<div class="th"><img loading="lazy" alt="Foto tomada" src="${esc(u)}" data-act="ver" data-src="${esc(u)}"><button class="x" aria-label="Quitar foto" data-act="rmf" data-t="${esc(t)}" data-id="${esc(o.id)}">×</button></div>`; }),
    ...(pend[t] || []).map(p => `<div class="th up"><img alt="Subiendo" src="${esc(p.url)}"></div>`)].join('');
}
function phBtns(t, label) {
  return `<div class="ph-btns"><button class="btn sm" data-act="cam" data-t="${esc(t)}">${ICAM}${esc(label || 'Tomar foto')}</button><button class="btn sm l" data-act="gal" data-t="${esc(t)}">${IGAL}Galería</button></div>`;
}
function exHTML(s) {
  const t = 'ex:' + s.id;
  return `<div class="card" id="ex-${esc(s.id)}"><b>Fotos adicionales</b><p class="mut" style="margin:2px 0 8px">Algo que no esté en la lista pero deba quedar registrado.</p><div class="thumbs">${thumbs(t, cur.x[s.id])}</div>${phBtns(t, 'Agregar foto')}</div>`;
}
/* sugerencias de acciones correctivas */
const SUG = [
  [/ilumin|luz|luminari|foco|oscur/, ['Reponer luminarias o focos dañados', 'Instalar iluminación portátil mientras se repara', 'Solicitar OT a mantención eléctrica']],
  [/ventil|polvo|gases|humo|aire/, ['Habilitar o reparar la ventilación / extractor', 'Medir calidad de aire antes de continuar', 'Restringir permanencia en el área hasta normalizar']],
  [/higienic|bano|wc/, ['Solicitar limpieza y reparación del servicio higiénico', 'Habilitar baño químico alternativo', 'Reforzar frecuencia de aseo con la empresa a cargo']],
  [/agua/, ['Reponer agua potable (bidones o dispensador)', 'Coordinar abastecimiento de agua con administración']],
  [/lavamano|jabon/, ['Reponer jabón y toalla de papel', 'Reparar llave o desagüe del lavamanos']],
  [/comedor/, ['Ejecutar aseo y desinfección del comedor', 'Reparar equipamiento del comedor (mesas, microondas, refrigerador)']],
  [/limpi|aseo|derrame|residuo|basura|orden/, ['Ejecutar orden y aseo inmediato con el equipo', 'Retirar residuos y disponer en el contenedor correspondiente', 'Programar orden y aseo al inicio y término del turno']],
  [/transito|via|pasillo|obstacul|despejad/, ['Despejar la vía y retirar materiales', 'Demarcar vías peatonales y zonas de acopio', 'Instalar señalética de tránsito']],
  [/altura|rf-02|anclaje|arnes|linea de vida/, ['Verificar arnés, línea de vida y punto de anclaje', 'Instalar baranda o barrera perimetral', 'Detener el trabajo hasta contar con permiso de trabajo en altura']],
  [/partes moviles|rf-09|guarda|proteccion/, ['Reinstalar o reparar las protecciones (guardas)', 'Aplicar bloqueo y etiquetado antes de intervenir']],
  [/silice|rf-20/, ['Verificar uso de respirador con filtro adecuado', 'Humectar o aspirar el polvo en lugar de barrer en seco']],
  [/arsenico|rf-21/, ['Verificar uso de respirador y ropa de protección', 'Reforzar lavado de manos y cara antes de comer', 'Revisar el monitoreo ambiental de arsénico']],
  [/estructura|rf-22|pasarela|escalera|parrilla|baranda/, ['Aislar y señalizar la estructura dañada', 'Bloquear el acceso hasta su inspección', 'Solicitar reparación a mantención']],
  [/atropello|rf-27|vehicul|camion|equipo movil/, ['Segregar tránsito peatonal y vehicular con barreras', 'Verificar señalización y límites de velocidad', 'Reforzar contacto visual y comunicación radial con operadores']],
  [/\bart\b|identifica/, ['Corregir la ART en terreno incorporando el riesgo y sus controles', 'Reinstruir al equipo en el llenado de la ART', 'Verificar en terreno los controles críticos con el equipo']]
];
const SUG0 = ['Corrección inmediata en terreno', 'Informar a jefatura y generar aviso u OT', 'Charla de 5 minutos con el equipo', 'Seguimiento en la próxima inspección'];
function sugOf(h) {
  const o = h.origen ? secItem(h.origen).it : null;
  const t = ((h.texto || '') + ' ' + (o?.texto || '')).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const out = [];
  for (const [re, l] of SUG) if (re.test(t)) for (const x of l) if (!out.includes(x)) out.push(x);
  return [...out.slice(0, 6), ...SUG0].slice(0, Math.max(6, Math.min(out.length, 6) + 3));
}
function sugHTML(h) {
  const a = (h.accion || '').split('\n').map(l => l.trim());
  return '<span class="mut">Sugerencias:</span>' + sugOf(h).map(x => `<button type="button" class="${a.includes(x) ? 'on' : ''}" data-act="hzsug" data-h="${esc(h.id)}" data-v="${esc(x)}" aria-pressed="${a.includes(x)}">${esc(x)}</button>`).join('');
}
function rHz() {
  return `<h2 class="step-t">Hallazgos y acciones correctivas</h2>
  <p class="mut" style="margin:0 0 12px">Cuando marcas "No cumple" o "No identifica", el hallazgo se crea solo. También puedes agregar otros.</p>
  ${cur.h.length ? cur.h.map((h, i) => hzHTML(h, i)).join('') : '<div class="empty">Sin hallazgos en esta visita.</div>'}
  <button class="btn l full" data-act="hzadd" style="margin-top:6px">Agregar hallazgo</button>`;
}
function hzHTML(h, i) {
  const a = (h.fotos || []).filter(o => o.tag !== 'despues'), d = (h.fotos || []).filter(o => o.tag === 'despues');
  return `<div class="card hz ${h.estado === 'cerrado' ? 'cl' : ''}" id="hz-${esc(h.id)}">
   <div class="row"><h3 class="grow" style="font-size:19px">H${i + 1}</h3><button class="btn sm r" data-act="hzdel" data-h="${esc(h.id)}">Eliminar</button></div>
   <label class="f">Hallazgo</label><textarea class="t" data-k="hz" data-h="${esc(h.id)}" data-fld="texto" placeholder="Qué se detectó">${esc(h.texto)}</textarea>
   <label class="f">Foto del hallazgo</label><div class="thumbs">${thumbs('hz:' + h.id + ':antes', a)}</div>${phBtns('hz:' + h.id + ':antes')}
   <label class="f">Estado</label>
   <div class="seg s3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button style="--c:var(--obs)" class="${h.estado !== 'cerrado' ? 'on' : ''}" data-act="hzest" data-h="${esc(h.id)}" data-v="pendiente">Pendiente</button><button style="--c:var(--ok)" class="${h.estado === 'cerrado' ? 'on' : ''}" data-act="hzest" data-h="${esc(h.id)}" data-v="cerrado">Cerrado</button></div>
   <label class="f">Acción correctiva o mitigadora</label><textarea class="t" data-k="hz" data-h="${esc(h.id)}" data-fld="accion" placeholder="Qué se hizo o se hará">${esc(h.accion)}</textarea>
   <div class="sug" id="sg-${esc(h.id)}">${sugHTML(h)}</div>
   <div class="two"><div><label class="f">Responsable</label><input class="t" data-k="hz" data-h="${esc(h.id)}" data-fld="resp" value="${esc(h.resp)}"></div>
   <div><label class="f">Plazo</label><input class="t" data-k="hz" data-h="${esc(h.id)}" data-fld="plazo" value="${esc(h.plazo)}" placeholder="Inmediato"></div></div>
   <label class="f">Foto de la corrección</label><div class="thumbs">${thumbs('hz:' + h.id + ':despues', d)}</div>${phBtns('hz:' + h.id + ':despues')}
  </div>`;
}
function rRes() {
  const s = stats(cur), st = stepsOf(cur);
  const miss = [];
  cur.conv.forEach((w, i) => { for (const q of cur.preg) if (q.tipo !== 'texto' && !w.r[q.id]) miss.push([0, `Trabajador ${i + 1}: ${q.texto}`]); if (!(w.fotos || []).length) miss.push([0, `Trabajador ${i + 1}: foto con sus EPP`]); if (wAlert(w) && !(w.accion || '').trim()) miss.push([0, `Trabajador ${i + 1}: anotar la acción tomada`]); });
  st.forEach((x, i) => { if (x.k !== 's') return;
    for (const it of x.s.items || []) if (!it.soloFoto && !cur.r[it.id]?.e) miss.push([i, `${x.s.titulo}: ${it.texto}`]); });
  cur.h.forEach((h, i) => { if (!(h.accion || '').trim()) miss.push([st.length - 2, `H${i + 1}: falta la acción correctiva`]); });
  const n = cur.h.length, c = cur.h.filter(h => h.estado === 'cerrado').length;
  const mine = curMeta?.created_by === session.user.id;
  return `<h2 class="step-t">Resumen</h2>
  <div class="prog" aria-label="Avance"><i style="width:${s.pct}%"></i></div><p class="mut" style="margin:0">${s.pct}% completo · ${s.itOk}/${s.it} respuestas · ${s.ph} fotos</p>
  <div class="kpi"><div><b>${n}</b>Hallazgos</div><div><b>${c}</b>Cerrados</div><div><b>${n ? Math.round(c * 100 / n) : 100}%</b>Cierre</div></div>
  ${miss.length ? `<div class="card"><b>Falta completar (${miss.length})</b><ul class="miss">${miss.slice(0, 40).map(([i, t]) => `<li><button data-act="go" data-i="${i}">${esc(t)} ›</button></li>`).join('')}</ul></div>` : '<div class="card" style="border-color:var(--ok)"><b>Todo completo.</b> Lista para generar la presentación.</div>'}
  <label class="f" for="rf">Fecha</label><input class="t" type="date" id="rf" data-k="meta" data-fld="fecha" value="${esc(cur.fecha)}">
  <label class="f" for="ri">Inspeccionan</label><input class="t" id="ri" data-k="meta" data-fld="inspectores" value="${esc(cur.inspectores)}">
  <div style="display:grid;gap:10px;margin-top:18px">
   ${curMeta?.fotos_borradas ? '<p class="info" style="margin:0">Las fotos de esta inspección se borraron automáticamente porque tenía más de 3 meses y su PPT ya se había descargado.</p>' : `<button class="btn y full" data-act="ppt">${IPPT}Generar PPT</button>`}
   <p class="mut" id="pptmsg" style="margin:0"></p>
   ${cur.estado === 'final' ? '<button class="btn g full" data-act="reabrir">Reabrir inspección</button>' : '<button class="btn full" data-act="final">Marcar como finalizada</button>'}
   ${(mine || isAdmin()) ? '<button class="btn r full" data-act="delinsp">Eliminar inspección</button>' : ''}
  </div>`;
}
function repl(id, html) { const el = document.getElementById(id); if (el) el.outerHTML = html; }
function rerenderTarget(t) {
  const [k, a] = t.split(':');
  if (k === 'pt') { const { s, it } = secItem(a); if (it) repl('it-' + a, itemHTML(s, it)); }
  else if (k === 'ex') { const s = cur.p.secciones.find(s => s.id === a); if (s) repl('ex-' + a, exHTML(s)); }
  else if (k === 'hz') { const i = cur.h.findIndex(h => h.id === a); if (i >= 0) repl('hz-' + a, hzHTML(cur.h[i], i)); }
  else if (k === 'cv') { const i = cur.conv.findIndex(w => w.id === a); if (i >= 0) repl('cv-' + a, cvHTML(cur.conv[i], i)); }
  updChips();
}
function updChips() {
  if (V.n !== 'insp') return;
  const st = stepsOf(cur), bs = document.querySelectorAll('#steps button');
  st.forEach((x, i) => { const b = bs[i]; if (!b) return; const e = b.querySelector('i');
    if (x.k === 's' || x.k === 'c') { const [o, t, ph] = x.k === 's' ? secCount(x.s) : convCount(); if (e) e.textContent = t ? o + '/' + t : ph + ' fotos'; b.classList.toggle('ok', t ? o === t : ph > 0); }
    else if (x.k === 'h' && e) e.textContent = cur.h.length; });
}
function photoArr(t, create) {
  const [k, a] = t.split(':');
  if (k === 'pt') return create ? (cur.f[a] ??= []) : cur.f[a] || [];
  if (k === 'ex') return create ? (cur.x[a] ??= []) : cur.x[a] || [];
  if (k === 'hz') { const h = cur.h.find(h => h.id === a); return h ? (h.fotos ??= []) : []; }
  if (k === 'cv') { const w = cur.conv.find(w => w.id === a); return w ? (w.fotos ??= []) : []; }
  return [];
}

/* ---------- guardado ---------- */
let sT = null, saving = false, dirty = false;
function touch() { dirty = true; setSave('Sin guardar'); clearTimeout(sT); sT = setTimeout(flush, 900); }
async function flush() {
  clearTimeout(sT);
  if (!cur || !dirty) return;
  if (saving) { await new Promise(r => setTimeout(r, 300)); return flush(); }
  saving = true; dirty = false; setSave('Guardando…');
  const id = curId, data = clone(cur), s = stats(cur);
  const { error } = await sb.from('gl_inspecciones').update({ data, progreso: s.pct, fecha: data.fecha, inspectores: data.inspectores, estado: data.estado, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) { dirty = true; setSave('No guardado'); toast('No se pudo guardar. Revisa tu conexión; se reintentará.'); }
  else { setSave(dirty ? 'Sin guardar' : 'Guardado'); const it = insps.find(x => x.id === id); if (it) Object.assign(it, { progreso: s.pct, fecha: data.fecha, inspectores: data.inspectores, estado: data.estado }); }
  saving = false;
  if (dirty) sT = setTimeout(flush, 3000);
}

/* ---------- fotos ---------- */
async function compress(file, max = 1280, q = 0.72, rot = 0) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(file); }); }
  const w0 = src.width, h0 = src.height, k = Math.min(1, max / Math.max(w0, h0));
  const w = Math.round(w0 * k), h = Math.round(h0 * k);
  const c = document.createElement('canvas');
  if (rot % 180) { c.width = h; c.height = w; } else { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  if (rot) { g.translate(c.width / 2, c.height / 2); g.rotate(rot * Math.PI / 180); g.drawImage(src, -w / 2, -h / 2, w, h); }
  else g.drawImage(src, 0, 0, w, h);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
  return { b, w: c.width, h: c.height, c };
}
async function addPhotos(t, files) {
  for (const file of files) {
    const tmp = rid(), url = URL.createObjectURL(file);
    (pend[t] ??= []).push({ tmp, url });
    if (t.startsWith('ref:') || t === 'portada') reEdit(); else rerenderTarget(t);
    try {
      if (t.startsWith('ref:') || t === 'portada') {
        const { c } = await compress(file, 900, 0.72);
        const data = c.toDataURL('image/jpeg', 0.72), id = 'r-' + rid() + rid();
        const { error } = await sb.from('gl_refs').insert({ id, data });
        if (error) throw error;
        refs.set(id, data);
        if (t === 'portada') { cfg = { ...cfg, portada: id }; const r = await sb.from('gl_config').upsert({ id: 'general', data: cfg, updated_at: new Date().toISOString() }); if (r.error) throw r.error; toast('Imagen de portada actualizada.'); }
        else { const [, si, ii] = t.split(':'); (editP.secciones[+si].items[+ii].refs ??= []).push(id); editDirty = true; }
      } else {
        const { b, w, h } = await compress(file);
        const path = `${curId}/${rid()}${rid()}.jpg`;
        const { error } = await sb.storage.from(BUCKET).upload(path, b, { contentType: 'image/jpeg' });
        if (error) throw error;
        urls.set(path, URL.createObjectURL(b));
        const o = { id: path, w, h }; const tag = t.split(':')[2]; if (tag) o.tag = tag;
        photoArr(t, true).push(o); touch();
      }
    } catch (e) { toast('No se pudo subir la foto' + (e?.message ? ': ' + e.message : '.')); }
    pend[t] = (pend[t] || []).filter(p => p.tmp !== tmp); URL.revokeObjectURL(url);
    if (t.startsWith('ref:') || t === 'portada') reEdit(); else if (V.n === 'insp') rerenderTarget(t);
  }
}
document.addEventListener('change', e => {
  if (e.target.id === 'cam' || e.target.id === 'gal') { const f = [...e.target.files]; e.target.value = ''; if (f.length && photoTarget) addPhotos(photoTarget, f); }
  if (e.target.id === 'pptin') { const f = e.target.files[0]; e.target.value = ''; if (f) { if (pptMode === 'edit') leerPptFotos(f); else importarRefs(f); } }
});

/* ---------- PPT ---------- */
let libP = null;
function lib(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
function loadLibs() { return libP ??= (async () => { if (!window.PptxGenJS) await lib('https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'); if (!window.buildPpt) await lib('ppt.js?v=15'); })(); }
async function blobToData(b, max = 1400) {
  const bmp = await createImageBitmap(b);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return { data: c.toDataURL('image/jpeg', 0.85), w: c.width, h: c.height };
}
function dataDims(data) { return new Promise(res => { const im = new Image(); im.onload = () => res({ data, w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => res(null); im.src = data; }); }
const PAL_FAV = ['o_perla', 'n_calipso', 's_grafito'];
const PAL_SW = { o_perla: ['E4E9EB', '22A6A8', '177E82'], n_calipso: ['13808A', 'FF9E80', '0D5B63'], s_grafito: ['2E3539', '2FC1C1', '1E2326'] };
function autoPal() {
  const ord = [...insps].sort((a, b) => String(a.created_at || a.fecha).localeCompare(String(b.created_at || b.fecha)));
  let i = ord.findIndex(x => x.id === curId);
  if (i < 0) i = [...String(curId)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return PAL_FAV[i % PAL_FAV.length];
}
function resolvePal(choice) {
  if (choice && choice !== 'auto') return choice;
  if (cur.paleta === 'auto' && cur.pal) return cur.pal;
  return autoPal();
}
async function elegirPaleta() {
  loadLibs().catch(() => {});
  let P = window.PPT_PALETAS || {}; const names = window.PPT_PALETAS_UI || {};
  const sel = cur.paleta || 'auto', o = $('#ovl');
  const sw = k => { const c = PAL_SW[k] || (P[k] ? [P[k].NAVY, P[k].YEL, P[k].DEEP] : ['CCCCCC', 'AAAAAA', '888888']); return `<span class="psw">${c.map(x => `<i style="background:#${x}"></i>`).join('')}</span>`; };
  const opt = (k, label, sub) => `<button class="popt ${sel === k ? 'on' : ''}" data-pal="${k}">${k === 'auto' ? `<span class="psw">${PAL_FAV.map(f => `<i style="background:#${PAL_SW[f][0]}"></i>`).join('')}</span>` : sw(k)}<span><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
  let all = false;
  const draw = () => {
    o.innerHTML = `<div class="sheet"><div class="dlg"><h3>Colores de esta PPT</h3>
      <div style="display:grid;gap:8px;margin-top:10px">
      ${opt('auto', 'Automático', 'Va rotando entre O, N y R' + (cur.paleta === 'auto' && cur.pal ? ` · esta inspección: ${(names[cur.pal] || '').split(' · ')[0]}` : ''))}
      ${PAL_FAV.map(k => opt(k, names[k] || k)).join('')}
      ${all ? Object.keys(P).filter(k => !PAL_FAV.includes(k)).map(k => opt(k, names[k] || P[k].nombre)).join('') : '<button class="btn g sm" data-pal="__all">Ver todas las paletas</button>'}
      </div><button class="btn g full" style="margin-top:12px" data-pal="__close">Cancelar</button></div></div>`;
  };
  draw();
  o.onclick = e => {
    const k = e.target.closest('[data-pal]')?.dataset.pal;
    if (e.target.classList.contains('sheet') || k === '__close') { o.innerHTML = ''; o.onclick = null; return; }
    if (k === '__all') { all = true; e.target.textContent = 'Cargando…'; return loadLibs().catch(() => {}).then(() => { P = window.PPT_PALETAS || {}; draw(); }); }
    if (k) { o.innerHTML = ''; o.onclick = null; genPPT(k); }
  };
}
async function genPPT(choice) {
  const msg = $('#pptmsg'), btn = document.querySelector('[data-act="ppt"]');
  const say = t => { if (msg) msg.textContent = t; };
  btn && (btn.disabled = true);
  try {
    await flush();
    say('Cargando generador…'); await loadLibs();
    const paths = inspPaths(cur), imgs = {}; let k = 0;
    for (const p of paths) {
      say(`Preparando fotos ${++k} de ${paths.length}…`);
      const { data, error } = await sb.storage.from(BUCKET).download(p);
      if (!error && data) { try { imgs[p] = await blobToData(data); } catch {} }
    }
    const pal = resolvePal(choice || cur.paleta || 'auto');
    if (choice) cur.paleta = choice;
    if (!cur.paleta) cur.paleta = 'auto';
    cur.pal = pal; touch(); await flush();
    let cfgP = { ...cfg, paleta: pal };
    if (cfg.portada && refs.get(cfg.portada)) imgs[cfg.portada] = await dataDims(refs.get(cfg.portada));
    else { try { const r = await fetch('assets/portada.jpg'); if (r.ok) { imgs.__portada = await blobToData(await r.blob(), 1200); cfgP = { ...cfgP, portada: '__portada' }; } } catch {} }
    const rfc = { ...(cur.rfc || {}) }; for (const s of cur.p.secciones || []) if (s.tipo === 'riesgos') for (const it of s.items || []) { const c = rfCode(it); if (c && !rfc[c] && rfCat[c]) rfc[c] = rfCat[c]; }
    say('Armando presentación…');
    const pres = window.buildPpt(window.PptxGenJS, { ...cur, rfc }, cfgP, imgs);
    const b = await pres.write({ outputType: 'blob' });
    const fn = `GESTION DE LIDERAZGO - ${cur.p.nombre} ${fmtF(cur.fecha)}`.replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim() + '.pptx';
    await sb.from('gl_inspecciones').update({ ppt_at: new Date().toISOString() }).eq('id', curId);
    if (curMeta) curMeta.ppt_at = new Date().toISOString();
    say('');
    entregar(b, fn);
  } catch (e) { say('No se pudo generar la PPT' + (e?.message ? ': ' + e.message : '.')); }
  btn && (btn.disabled = false);
}
window.PPT_PALETAS_UI = { azul: 'A · Azul WSS', cobre: 'B · Grafito y cobre', seguridad: 'C · Negro y amarillo seguridad', verde: 'D · Verde petróleo', naranjo: 'E · Azul marino y naranjo', p_cielo: 'F · Pastel azul cielo', p_menta: 'G · Pastel menta y durazno', p_lavanda: 'H · Pastel lavanda', p_rosa: 'I · Pastel rosa y turquesa', p_salvia: 'J · Pastel salvia y arena', c_coral: 'K · Pastel calipso y coral', c_amarillo: 'L · Pastel calipso y amarillo', c_lila: 'M · Pastel calipso y lila', n_calipso: 'N · Calipso intenso y coral', o_perla: 'O · Gris perla y calipso', p_acero: 'P · Azul acero y amarillo', r_arena: 'Q · Arena cálida', s_grafito: 'R · Grafito y calipso' };
const PPTX = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
function entregar(b, fn) {
  const id = curId, file = new File([b], fn, { type: PPTX });
  const isAndroid = /android/i.test(navigator.userAgent);
  const fileShare = !isAndroid && navigator.canShare && navigator.canShare({ files: [file] });
  const url = URL.createObjectURL(file);
  let link = null, linkErr = false;
  const msg = `Gestión de Liderazgo – ${cur.p.nombre} ${fmtF(cur.fecha)}`;
  const o = $('#ovl');
  const draw = () => {
    o.innerHTML = `<div class="sheet"><div class="dlg"><h3>PPT lista</h3><p class="mut" style="margin:0 0 12px">${esc(fn)}</p>
    <div style="display:grid;gap:10px">
      <a class="btn y full" href="${url}" download="${esc(fn)}">Descargar PPT</a>
      ${fileShare ? '<button class="btn l full" data-s="sharef">Compartir archivo</button>' : ''}
      ${link ? `<button class="btn l full" data-s="sharel">Compartir enlace (WhatsApp, correo…)</button>
        <div class="row" style="gap:8px"><a class="btn sm g grow" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg + '\n' + link)}">WhatsApp</a><a class="btn sm g grow" href="mailto:?subject=${encodeURIComponent(msg)}&body=${encodeURIComponent('Adjunto el enlace para descargar la presentación (válido por 7 días):\n' + link)}">Correo</a><button class="btn sm g grow" data-s="copy">Copiar</button></div>
        <p class="mut" style="margin:0;font-size:13px">El enlace descarga la PPT y vence en 7 días.</p>`
      : `<button class="btn l full" disabled>${linkErr ? 'No se pudo preparar el enlace para compartir' : 'Preparando enlace para compartir…'}</button>`}
      <button class="btn g full" data-s="close">Cerrar</button></div></div></div>`;
  };
  draw();
  (async () => {
    try {
      const { data: old } = await sb.storage.from(BUCKET).list(id, { limit: 1000 });
      const prev = (old || []).filter(f => f.name.startsWith('ppt-')).map(f => id + '/' + f.name);
      if (prev.length) await sb.storage.from(BUCKET).remove(prev);
      const path = `${id}/ppt-${Date.now()}.pptx`;
      const up = await sb.storage.from(BUCKET).upload(path, file, { contentType: PPTX });
      if (up.error) throw up.error;
      const sg = await sb.storage.from(BUCKET).createSignedUrl(path, 7 * 86400, { download: fn });
      if (sg.error) throw sg.error;
      link = sg.data.signedUrl;
    } catch (e) { linkErr = true; }
    if (o.onclick) draw();
  })();
  o.onclick = async e => {
    const s = e.target.closest('[data-s]')?.dataset.s;
    if (e.target.classList.contains('sheet') || s === 'close') { o.innerHTML = ''; o.onclick = null; setTimeout(() => URL.revokeObjectURL(url), 60000); return; }
    if (s === 'sharef') { try { await navigator.share({ files: [file], title: fn }); } catch (er) { if (er?.name !== 'AbortError') toast('Este teléfono no permite compartir el archivo. Usa "Compartir enlace".'); } }
    if (s === 'sharel') {
      if (navigator.share) { try { await navigator.share({ title: msg, text: msg + ' (enlace válido por 7 días)', url: link }); return; } catch (er) { if (er?.name === 'AbortError') return; } }
      toast('Usa los botones WhatsApp, Correo o Copiar enlace.');
    }
    if (s === 'copy') { try { await navigator.clipboard.writeText(link); toast('Enlace copiado.'); } catch { prompt('Copia el enlace:', link); } }
  };
}

/* ---------- limpieza automática de fotos antiguas (solo administrador) ---------- */
async function limpiarFotosAntiguas() {
  const lim = new Date(Date.now() - DIAS_BORRADO_FOTOS * 864e5).toISOString().slice(0, 10);
  const { data } = await sb.from('gl_inspecciones').select('id').not('ppt_at', 'is', null).eq('fotos_borradas', false).lt('fecha', lim).limit(20);
  for (const r of data || []) {
    try {
      const { data: files } = await sb.storage.from(BUCKET).list(r.id, { limit: 1000 });
      const paths = (files || []).map(f => r.id + '/' + f.name);
      for (let k = 0; k < paths.length; k += 100) await sb.storage.from(BUCKET).remove(paths.slice(k, k + 100));
      await sb.from('gl_inspecciones').update({ fotos_borradas: true }).eq('id', r.id);
      const it = insps.find(x => x.id === r.id); if (it) it.fotos_borradas = true;
    } catch {}
  }
}

/* ---------- lugares de trabajo ---------- */
const mkC = (t, b = '', solo = false) => ({ id: rid(), texto: t, buscar: b, refs: [], ...(solo ? { soloFoto: true } : {}) });
function plantilla() {
  return { nombre: '', subtitulo: 'Sanitarias – Ambientales – Orden', orden: lugares.size + 1, conv: { trabajadores: 1 },
    proposito: 'Esta inspección tiene como propósito verificar las condiciones de seguridad y liderazgo operacional en {postura}, asegurando el cumplimiento de estándares críticos y la prevención de riesgos en la operación diaria. Se evalúan tres áreas clave: condiciones ambientales, sanitarias y orden operacional.',
    secciones: [
      { id: rid(), titulo: 'Condiciones ambientales', tipo: 'checklist', intro: '', items: [mkC('Iluminación adecuada'), mkC('Ventilación suficiente'), mkC('Orden y aseo del lugar de trabajo')] },
      { id: rid(), titulo: 'Condiciones sanitarias', tipo: 'checklist', intro: '', items: [mkC('Servicios higiénicos operativos'), mkC('Agua potable disponible'), mkC('Lavamanos con jabón'), mkC('Comedor habilitado (si aplica)')] },
      { id: rid(), titulo: 'Orden y tránsito', tipo: 'checklist', intro: 'El orden y tránsito adecuados son fundamentales para prevenir accidentes y mejorar la eficiencia operacional. El cumplimiento total en esta área refleja disciplina y compromiso con la seguridad.', items: [mkC('Áreas limpias'), mkC('Vías de tránsito despejadas'), mkC('Sin obstáculos en el área de trabajo')] },
      { id: rid(), titulo: 'Verificación de Riesgos Críticos', tipo: 'riesgos', intro: 'Cuenta con ART en el área de trabajo', items: [mkC('ART del área', 'ART completo y firmado, con los riesgos críticos y sus controles marcados y legibles.', true)] },
      { id: rid(), titulo: 'Evidencia fotográfica', tipo: 'checklist', intro: 'La evidencia fotográfica documenta visualmente el cumplimiento de los estándares de seguridad evaluados, proporcionando un registro verificable de las condiciones del lugar de trabajo.', items: [mkC('Información y señalética', '', true), mkC('Emergencia y extintores', '', true)] }
    ] };
}
function rLugares() {
  const ps = [...lugares.entries()].map(([id, p]) => ({ id, ...p }));
  const missing = Object.keys(window.SEED_REFS || {}).filter(id => refIds().includes(id) && !refs.has(id));
  shell('Lugares de trabajo', isAdmin() ? 'Configura cada lugar de trabajo' : 'Criterios unificados', true, `
  ${isAdmin() && missing.length ? `<div class="card" style="border-color:var(--obs)"><b>Caballo Muerto: faltan ${missing.length} fotos de ejemplo</b><p class="mut" style="margin:4px 0 10px">Atajo opcional: si tienes la PPT original de Caballo Muerto (14-11-2026), selecciónala y se cargan solas todas sus fotos de ejemplo y la portada. Para cualquier otra PPT usa <b>Editar → Importar fotos desde una PPT</b>.</p><button class="btn sm g" data-act="impref">Cargar PPT original de Caballo Muerto</button><p class="mut" id="impmsg" style="margin:8px 0 0"></p></div>` : ''}
  ${ps.length ? ps.map(p => { const nf = (p.secciones || []).reduce((a, s) => a + (s.items || []).length, 0), rf = (p.secciones || []).filter(s => s.tipo === 'riesgos').reduce((a, s) => a + (s.items || []).filter(x => !x.soloFoto).length, 0);
    return `<div class="card"><b style="font-size:18px">${esc(p.nombre)}</b><br><span class="mut">${(p.secciones || []).length} secciones · ${nf} criterios · ${rf} RF · ${p.conv?.trabajadores || 1} en conversatorio</span>
    <div class="row" style="margin-top:10px"><button class="btn sm" data-act="pedit" data-id="${esc(p.id)}">${isAdmin() ? 'Editar' : 'Ver criterios'}</button>${isAdmin() ? `<button class="btn sm g" data-act="pdup" data-id="${esc(p.id)}">Duplicar</button>` : ''}</div></div>`; }).join('') : '<div class="empty">No hay lugares de trabajo todavía.</div>'}
  ${isAdmin() ? `<button class="btn y full" data-act="pnew" style="margin-top:8px">Nuevo lugar de trabajo</button>
  <div class="sec-h"><h2>Conversatorio</h2></div>
  <button class="ins" data-act="preg"><div class="grow"><b>Preguntas del conversatorio</b><span class="mut">${(cfg.preguntas || []).length} preguntas · foto del trabajador con sus EPP</span></div><span aria-hidden="true">›</span></button>
  <div class="sec-h"><h2>Portada de la PPT</h2></div>
  <div class="card"><div class="row" style="align-items:flex-start">${(() => { const src = refSrc(cfg.portada) || 'assets/portada.jpg'; return `<button class="ref" style="width:80px;background:url('${esc(src)}') center/cover" data-act="ver" data-src="${esc(src)}" aria-label="Ver imagen de portada"></button>`; })()}
  <div class="grow"><p class="mut" style="margin:0 0 8px">Imagen de la franja derecha de la portada (logos). Se usa en todos los lugares de trabajo.</p><div class="thumbs">${thumbs('portada', [])}</div><button class="btn sm l" data-act="gal" data-t="portada">${IGAL}Cambiar imagen</button></div></div></div>
` : ''}`);
}
function rEdit() {
  const p = editP, ro = !isAdmin();
  const D = ro ? 'disabled' : '';
  const mini = (path, del = true) => ro ? '' : `<div class="mini"><button data-act="eup" data-p="${path}" aria-label="Subir">↑</button><button data-act="edn" data-p="${path}" aria-label="Bajar">↓</button>${del ? `<button class="del" data-act="edel" data-p="${path}" aria-label="Eliminar">×</button>` : ''}</div>`;
  shell(ro ? p.nombre : (editId ? 'Editar lugar de trabajo' : 'Nuevo lugar de trabajo'), ro ? 'Criterios del lugar de trabajo' : (editDirty ? 'Cambios sin guardar' : ''), true, `<div class="ed">
  <label class="f">Nombre del lugar de trabajo</label><input class="t" data-e="nombre" value="${esc(p.nombre)}" ${D} placeholder="Ej: Caballo Muerto">
  <label class="f">Subtítulo de portada</label><input class="t" data-e="subtitulo" value="${esc(p.subtitulo)}" ${D}>
  <label class="f">Propósito (portada)</label><textarea class="t" data-e="proposito" ${D}>${esc(p.proposito)}</textarea>
  ${ro ? '' : '<p class="mut" style="margin:4px 0 0">{postura} se reemplaza por el nombre.</p>'}
  ${ro ? '' : `<div class="card" style="margin-top:14px"><b>Fotos de referencia desde una PPT</b><p class="mut" style="margin:4px 0 10px">Elige una PPT de Gestión de Liderazgo de este lugar: la app te muestra todas sus fotos y tú eliges en qué criterio va cada una como ejemplo (o creas criterios nuevos).</p><button class="btn sm" data-act="pptimp">Importar fotos desde una PPT</button><p class="mut" id="impmsg2" style="margin:8px 0 0">${esc(impBusy)}</p></div>`}
  <label class="f">Trabajadores en el conversatorio</label><input class="t" type="number" min="1" max="10" data-e="conv.trabajadores" value="${esc(p.conv?.trabajadores || 1)}" ${D} style="max-width:120px">
  <div class="sec-h"><h2>Secciones</h2><span class="mut">En el orden de la PPT</span></div>
  ${p.secciones.map((s, si) => `<details class="sec" ${s._open ? 'open' : ''} data-si="${si}"><summary>${esc(s.titulo || 'Sin título')}<span class="mut" style="font-weight:400">${(s.items || []).length} criterios</span></summary><div class="in">
    ${mini('secciones.' + si)}
    <label class="f">Título</label><input class="t" data-e="secciones.${si}.titulo" value="${esc(s.titulo)}" ${D}>
    <label class="f">Tipo</label><select class="t" data-e="secciones.${si}.tipo" ${D}><option value="checklist" ${s.tipo !== 'riesgos' ? 'selected' : ''}>Checklist (Cumple / No cumple / No aplica)</option><option value="riesgos" ${s.tipo === 'riesgos' ? 'selected' : ''}>Riesgos críticos (ART identifica / no identifica)</option></select>
    <label class="f">Texto de la sección</label><textarea class="t" data-e="secciones.${si}.intro" ${D}>${esc(s.intro)}</textarea>
    <label class="f">Criterios</label>
    ${(s.items || []).map((x, ii) => { const P = 'secciones.' + si + '.items.' + ii; return `<div class="ptE" style="grid-template-columns:minmax(0,1fr)">
      <div class="row"><input class="t grow" ${s.tipo === 'riesgos' && !x.soloFoto ? 'list="rfs"' : ''} data-e="${P}.texto" value="${esc(x.texto)}" placeholder="${s.tipo === 'riesgos' ? 'Ej: RF-02 Trabajos en altura' : 'Ej: Orden y aseo del lugar de trabajo'}" ${D}>${mini(P)}</div>
      ${s.tipo === 'riesgos' && rfCat[rfCode(x)] ? `<p class="mut" style="font-size:13px;margin:0 0 6px">${rfCat[rfCode(x)].cc.length} controles críticos (SIGO-G-012): ${rfCat[rfCode(x)].cc.map(c => c.id).join(', ')}</p>` : ''}
      <textarea class="t" style="min-height:56px" data-e="${P}.buscar" placeholder="Qué buscar / cómo debe verse" ${D}>${esc(x.buscar)}</textarea>
      ${ro ? (x.soloFoto ? '<span class="tag">Solo fotos</span>' : '') : `<label class="chk"><input type="checkbox" data-e="${P}.soloFoto" ${x.soloFoto ? 'checked' : ''}> Solo fotos (sin evaluar ${s.tipo === 'riesgos' ? 'ART' : 'Cumple / No cumple'})</label>`}
      <div class="mut" style="font-size:12px;margin:6px 0 4px">Ejemplos de referencia (${(x.refs || []).length})</div>
      <div class="refrow">${(x.refs || []).map(r => { const rs = refSrc(r); return `<div class="th" style="width:64px;height:86px"><img src="${esc(rs)}" alt="Ejemplo" data-act="ver" data-src="${esc(rs)}">${ro ? '' : `<button class="x" aria-label="Quitar ejemplo" data-act="erefdel" data-p="${P}" data-r="${esc(r)}">×</button>`}</div>`; }).join('')}${ro ? '' : thumbs('ref:' + si + ':' + ii, [])}</div>
      ${ro ? '' : `<button class="btn sm g" data-act="gal" data-t="ref:${si}:${ii}">${IGAL}Agregar ejemplo</button>`}
    </div>`; }).join('') || '<p class="mut">Sin criterios.</p>'}
    ${ro || s.tipo !== 'riesgos' ? '' : `<div class="row" style="margin-bottom:8px"><select class="t grow" id="rfsel-${si}"><option value="">Agregar RF de la lista oficial…</option>${Object.entries(rfCat).filter(([c]) => !(s.items || []).some(x => rfCode(x) === c)).map(([c, r]) => `<option value="${c}">RF-${c} ${esc(r.nombre)}</option>`).join('')}</select><button class="btn sm" data-act="eaddrf" data-si="${si}">Agregar</button></div>`}
    ${ro ? '' : `<button class="btn sm l" data-act="eadd" data-p="secciones.${si}.items">${s.tipo === 'riesgos' ? 'Agregar otro criterio' : 'Agregar criterio'}</button>`}
  </div></details>`).join('')}
  ${ro ? '' : `<button class="btn l full" data-act="eaddsec">Agregar sección</button>
  <div style="display:grid;gap:10px;margin-top:20px"><button class="btn y full" data-act="esave">Guardar lugar de trabajo</button>${editId ? '<button class="btn r full" data-act="edelp">Eliminar lugar de trabajo</button>' : ''}</div>`}
  <datalist id="rfs">${Object.entries(rfCat).map(([c, r]) => `<option value="RF-${c} ${esc(r.nombre)}">`).join('')}</datalist>
  </div>`);
}
function rPreg() {
  const q = editQ;
  const mini = path => `<div class="mini"><button data-act="qup" data-p="${path}" aria-label="Subir">↑</button><button data-act="qdn" data-p="${path}" aria-label="Bajar">↓</button><button class="del" data-act="qdel" data-p="${path}" aria-label="Eliminar">×</button></div>`;
  shell('Preguntas del conversatorio', qDirty ? 'Cambios sin guardar' : 'Las ven todos los coordinadores', true, `<div class="ed">
  <p class="info">Escríbelas en tono cercano, como una conversación. Marca como <b>alerta</b> las respuestas que requieren que el coordinador haga algo.</p>
  ${q.preguntas.map((p, i) => `<div class="card"><div class="row"><b class="grow">Pregunta ${i + 1}</b>${mini('preguntas.' + i)}</div>
    <textarea class="t" style="margin-top:8px" data-q="preguntas.${i}.texto">${esc(p.texto)}</textarea>
    <label class="f">Tipo de respuesta</label><select class="t" data-q="preguntas.${i}.tipo"><option value="opciones" ${p.tipo !== 'texto' ? 'selected' : ''}>Opciones rápidas</option><option value="texto" ${p.tipo === 'texto' ? 'selected' : ''}>Texto libre</option></select>
    ${p.tipo !== 'texto' ? `<label class="f">Opciones</label>${(p.opciones || []).map((o, j) => `<div class="li"><input class="t" data-q="preguntas.${i}.opciones.${j}.t" value="${esc(o.t)}"><label class="chk" style="margin:0;white-space:nowrap"><input type="checkbox" data-q="preguntas.${i}.opciones.${j}.alerta" ${o.alerta ? 'checked' : ''}> Alerta</label><div class="mini"><button class="del" data-act="qdel" data-p="preguntas.${i}.opciones.${j}" aria-label="Quitar opción">×</button></div></div>`).join('')}<button class="btn sm l" data-act="qaddop" data-i="${i}">Agregar opción</button>` : ''}
  </div>`).join('')}
  <button class="btn l full" data-act="qadd">Agregar pregunta</button>
  <div class="sec-h"><h2>Foto del trabajador</h2></div>
  <label class="f">Qué fotografiar</label><input class="t" data-q="fotoTrabajador.nombre" value="${esc(q.fotoTrabajador?.nombre)}">
  <label class="f">Criterio</label><textarea class="t" data-q="fotoTrabajador.criterio">${esc(q.fotoTrabajador?.criterio)}</textarea>
  <div style="margin-top:20px"><button class="btn y full" data-act="qsave">Guardar preguntas</button></div></div>`);
}
function rPw() {
  shell('Cambiar contraseña', '', true, `<form id="pwf"><label class="f" for="p1">Nueva contraseña</label><input class="t" id="p1" type="password" autocomplete="new-password">
  <label class="f" for="p2">Repetir contraseña</label><input class="t" id="p2" type="password" autocomplete="new-password">
  <p class="mut">Es la misma contraseña de la app de EPP: si la cambias aquí, también cambia allá.</p>
  <button class="btn y full" style="margin-top:10px">Guardar</button></form>`);
  $('#pwf').onsubmit = async e => {
    e.preventDefault();
    const a = $('#p1').value, b = $('#p2').value;
    if (a.length < 6) return toast('La contraseña debe tener mínimo 6 caracteres.');
    if (a !== b) return toast('Las contraseñas no coinciden.');
    const { error } = await sb.auth.updateUser({ password: a });
    if (error) return toast(error.message);
    toast('Contraseña actualizada.'); go('home');
  };
}
function pathGet(o, p) { return p.split('.').reduce((a, k) => a?.[k], o); }
function pathSet(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => (a[k] ??= {}), o); t[last] = v; }
function keepOpen() { document.querySelectorAll('details.sec').forEach(d => { const s = editP?.secciones[+d.dataset.si]; if (s) s._open = d.open; }); }
function reEdit() { if (!['pedit', 'lugares'].includes(V.n)) return; if (V.n === 'pedit') keepOpen(); const y = scrollY; render(); scrollTo(0, y); }
function cleanP(p) { const c = clone(p); c.secciones.forEach(s => delete s._open); delete c.orden; delete c.nombre; return c; }

/* importar fotos desde cualquier PPT y asignarlas a puntos */
async function leerPptFotos(file) {
  const say = t => { impBusy = t; const m = $('#impmsg2'); if (m) m.textContent = t; };
  try {
    say('Leyendo la PPT…');
    if (!window.JSZip) await lib('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
    const zip = await window.JSZip.loadAsync(file);
    const slides = Object.keys(zip.files).map(n => n.match(/^ppt\/slides\/slide(\d+)\.xml$/)).filter(Boolean).map(m => +m[1]).sort((a, b) => a - b);
    const order = [], seen = new Set();
    for (const n of slides) {
      const rel = zip.file(`ppt/slides/_rels/slide${n}.xml.rels`); if (!rel) continue;
      const xml = await rel.async('string');
      for (const m of xml.matchAll(/Target="\.\.\/media\/([^"]+)"/g)) { const path = 'ppt/media/' + m[1]; if (!seen.has(path)) { seen.add(path); order.push({ path, slide: n }); } }
    }
    const imgs = order.filter(o => /\.(jpe?g|png|webp|gif)$/i.test(o.path));
    impImgs = []; impAssign.clear(); impZip = zip;
    let k = 0;
    for (const o of imgs) {
      say(`Preparando fotos ${++k} de ${imgs.length}…`);
      const bytes = await zip.file(o.path).async('uint8array');
      if (bytes.length < 12000) continue; // íconos y logos pequeños
      try { const { c } = await compress(new Blob([bytes]), 360, 0.6); impImgs.push({ key: o.path, slide: o.slide, n: bytes.length, prev: c.toDataURL('image/jpeg', 0.6) }); } catch {}
    }
    say('');
    if (!impImgs.length) return toast('No se encontraron fotos en esa PPT.');
    // sugerencias conocidas: fotos de PPT ya revisadas, asignadas a su criterio
    const sug = (window.SEED_MAP || {})[editId] || [];
    const pos = {}; editP.secciones.forEach((s, si) => (s.items || []).forEach((x, ii) => { pos[x.id] = si + ':' + ii; }));
    let nSug = 0;
    for (const im of impImgs) { const m = sug.find(([f, n]) => f === im.key && n === im.n); if (m && pos[m[2]]) { impAssign.set(im.key, pos[m[2]]); nSug++; } }
    if (nSug) setTimeout(() => toast(`Ya dejé asignadas ${nSug} fotos sugeridas. Revísalas, cambia las que quieras y toca Aplicar.`, 7000), 300);
    V = { n: 'pimp' }; render(); scrollTo(0, 0);
  } catch (e) { say('No se pudo leer el archivo' + (e?.message ? ': ' + e.message : '.')); }
}
function impLabel(d) {
  if (!d) return '';
  if (d === 'portada') return 'Portada de la PPT';
  if (d.startsWith('new:')) { const s = editP.secciones[+d.slice(4)]; return 'Nuevo criterio · ' + (s?.titulo || ''); }
  const [si, ii] = d.split(':').map(Number); return editP.secciones[si]?.items[ii]?.texto || 'Criterio';
}
function rImp() {
  const n = impAssign.size;
  shell('Fotos de la PPT', `${impImgs.length} fotos · ${n} asignadas`, false, `
  <p class="info">Toca una foto y elige el criterio donde va como ejemplo. Un criterio puede tener varios ejemplos. También puedes crear un criterio nuevo.</p>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
  ${impImgs.map(im => { const d = impAssign.get(im.key); return `<button data-act="impsel" data-k="${esc(im.key)}" style="padding:0;border:${d ? '3px solid var(--ok)' : '1px solid var(--line)'};border-radius:10px;overflow:hidden;background:var(--card);text-align:left">
    <img src="${esc(im.prev)}" alt="Foto de la lámina ${im.slide}" style="width:100%;aspect-ratio:3/4;object-fit:cover;display:block">
    <span style="display:block;padding:4px 6px;font-size:12px;line-height:1.25">${d ? '<b>' + esc(impLabel(d)) + '</b>' : '<span class="mut" style="font-size:12px">Lámina ' + im.slide + '</span>'}</span></button>`; }).join('')}
  </div>
  <div class="nav"><button class="btn g" data-act="impcancel">Cancelar</button><button class="btn y" data-act="impapply" ${n ? '' : 'disabled'}>Aplicar (${n})</button></div>`);
}
function rImpSheet() {
  const im = impImgs.find(x => x.key === impSel); if (!im) return;
  const cur0 = impAssign.get(impSel);
  $('#ovl').innerHTML = `<div class="sheet" data-act="impbg"><div class="dlg" style="max-height:80vh;overflow:auto">
    <div class="row" style="align-items:flex-start"><img src="${esc(im.prev)}" alt="" style="width:64px;height:84px;object-fit:cover;border-radius:8px"><div class="grow"><h3 style="margin:0">¿Dónde va esta foto?</h3><span class="mut">Lámina ${im.slide}</span></div></div>
    <button class="pick ${cur0 === 'portada' ? 'on' : ''}" style="margin:14px 0 0;padding:10px 12px" data-act="impto" data-d="portada">Usar como imagen de portada<br><span class="mut" style="font-size:13px">Franja derecha de la portada, con los logos (sirve para todos los lugares)</span></button>
    ${editP.secciones.map((s, si) => `<div style="margin-top:14px"><b>${esc(s.titulo)}</b>
      ${(s.items || []).map((x, ii) => { const d = si + ':' + ii, on = cur0 === d, n = (x.refs || []).length + [...impAssign.values()].filter(v => v === d && v !== cur0).length; return `<button class="pick ${on ? 'on' : ''}" style="margin:6px 0 0;padding:10px 12px" data-act="impto" data-d="${d}">${esc(x.texto || 'Sin nombre')}<br><span class="mut" style="font-size:13px">${n ? n + (n === 1 ? ' ejemplo' : ' ejemplos') + ' (se agrega otro)' : 'Sin ejemplos'}</span></button>`; }).join('')}
      <button class="btn sm l" style="margin-top:6px" data-act="impto" data-d="new:${si}">+ Nuevo criterio en esta sección</button></div>`).join('')}
    <div class="row" style="margin-top:16px">${cur0 ? '<button class="btn r sm" data-act="impto" data-d="none">Quitar asignación</button>' : ''}<button class="btn g sm" data-act="impclose">Cerrar</button></div>
  </div></div>`;
}
async function aplicarImport() {
  const btn = document.querySelector('[data-act="impapply"]'); if (btn) btn.disabled = true;
  let k = 0, ok = 0; const tot = impAssign.size;
  for (const [key, d] of impAssign) {
    const sub = $('#ttl small'); if (sub) sub.textContent = `Guardando ${++k} de ${tot}…`;
    try {
      const bytes = await impZip.file(key).async('uint8array');
      const { c } = await compress(new Blob([bytes]), 900, 0.72);
      const data = c.toDataURL('image/jpeg', 0.72), id = 'r-' + rid() + rid();
      const { error } = await sb.from('gl_refs').insert({ id, data });
      if (error) throw error;
      refs.set(id, data);
      if (d === 'portada') { const r = await sb.from('gl_config').upsert({ id: 'general', data: { ...cfg, portada: id }, updated_at: new Date().toISOString() }); if (r.error) throw r.error; cfg = { ...cfg, portada: id }; }
      else if (d.startsWith('new:')) { const s = editP.secciones[+d.slice(4)], sl = impImgs.find(x => x.key === key)?.slide || ''; let it = (s.items || []).find(x => x._imp === sl); if (!it) { it = { id: rid(), texto: 'Nuevo criterio (lámina ' + sl + ')', buscar: '', refs: [], _imp: sl }; (s.items ??= []).push(it); } it.refs.push(id); s._open = true; }
      else { const [si, ii] = d.split(':').map(Number); (editP.secciones[si].items[ii].refs ??= []).push(id); editP.secciones[si]._open = true; }
      ok++;
    } catch (e) { toast('No se pudo guardar una foto' + (e?.message ? ': ' + e.message : '.')); }
  }
  editP.secciones.forEach(s => (s.items || []).forEach(x => delete x._imp));
  impZip = null; impImgs = []; impAssign.clear(); editDirty = true;
  V = { n: 'pedit' }; render(); scrollTo(0, 0);
  toast(`Se asignaron ${ok} fotos. Revisa nombres y criterios, y toca "Guardar lugar de trabajo".`, 6000);
}

/* importar fotos de referencia desde la PPT original */
async function importarRefs(file) {
  const m = $('#impmsg'), say = t => { if (m) m.textContent = t; };
  try {
    say('Leyendo la PPT…');
    if (!window.JSZip) await lib('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
    const zip = await window.JSZip.loadAsync(file);
    const seed = window.SEED_REFS || {}; let ok = 0, n = 0;
    for (const [id, s] of Object.entries(seed)) {
      if (refs.has(id)) continue;
      n++;
      const f = zip.file(s.f); if (!f) continue;
      const bytes = await f.async('uint8array'); if (bytes.length !== s.n) continue;
      const { c } = await compress(new Blob([bytes]), id === 'portada' ? 1000 : 900, 0.75, s.rot || 0);
      const data = c.toDataURL('image/jpeg', 0.75);
      const { error } = await sb.from('gl_refs').upsert({ id, data });
      if (!error) { refs.set(id, data); ok++; }
      say(`Importando… ${ok} de ${n}`);
    }
    toast(ok ? `Se importaron ${ok} fotos de referencia.` : 'No se encontraron las fotos en ese archivo. ¿Es la PPT original?');
    render();
  } catch (e) { say('No se pudo leer el archivo' + (e?.message ? ': ' + e.message : '.')); }
}

/* ---------- navegación ---------- */
async function go(n, extra) {
  if (V.n === 'insp' && n !== 'insp') { await flush(); cur = null; curId = null; curMeta = null; }
  menuOpen = false; V = { n, ...extra }; render(); scrollTo(0, 0);
}
async function openInsp(id) {
  const { data, error } = await sb.from('gl_inspecciones').select('*').eq('id', id).single();
  if (error || !data) return toast('No se pudo abrir la inspección.');
  cur = data.data; normP(cur.p); curId = id; curMeta = { created_by: data.created_by, fotos_borradas: data.fotos_borradas, ppt_at: data.ppt_at };
  cur.r ??= {}; cur.f ??= {}; cur.x ??= {}; cur.h ??= []; cur.conv ??= [{ id: rid(), cargo: '', r: {}, accion: '', fotos: [] }]; cur.preg ??= clone(cfg.preguntas || []); cur.fotoT ??= clone(cfg.fotoTrabajador || {});
  cur.fecha = data.fecha; cur.inspectores = data.inspectores; cur.estado = data.estado;
  await loadRefs((cur.p.secciones || []).flatMap(s => (s.items || []).flatMap(x => x.refs || [])));
  await signPaths(inspPaths(cur));
  step = 0; dirty = false; V = { n: 'insp' }; render(); scrollTo(0, 0);
}

/* ---------- eventos ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b) { if (menuOpen && !e.target.closest('.menu')) { menuOpen = false; render(); } return; }
  const a = b.dataset.act;
  if (a === 'eye') { const i = $('#lp'); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Ver' : 'Ocultar'; return; }
  if (a === 'menu') { menuOpen = !menuOpen; return render(); }
  if (a === 'logout') { await flush(); await sb.auth.signOut(); return; }
  if (a === 'reload') { menuOpen = false; await flush(); await loadAll(); toast('Datos actualizados.'); if (V.n === 'insp' && curId) return openInsp(curId); return render(); }
  if (a === 'pw') return go('pw');
  if (a === 'back') {
    if (V.n === 'pedit') { if (isAdmin() && editDirty && !(await ask('Hay cambios sin guardar en el lugar de trabajo. ¿Salir sin guardar?', 'Salir sin guardar', true))) return; return go('lugares'); }
    if (V.n === 'preg') { if (qDirty && !(await ask('Hay cambios sin guardar en las preguntas. ¿Salir sin guardar?', 'Salir sin guardar', true))) return; return go('lugares'); }
    return go('home');
  }
  if (a === 'nueva') return go('nueva');
  if (a === 'lugares') return go('lugares');
  if (a === 'sel') { newSel = b.dataset.id; return rNueva(); }
  if (a === 'crear') {
    const p = lugares.get(newSel); if (!p) return;
    const fecha = $('#nf').value || today(), ins = $('#ni').value.trim(); ls.set('gl-insp', ins);
    const n = Math.max(1, +(p.conv?.trabajadores || 1));
    const rfc = {}; for (const s of p.secciones || []) if (s.tipo === 'riesgos') for (const it of s.items || []) { const c = rfCode(it); if (c && rfCat[c]) rfc[c] = clone(rfCat[c]); }
    const d = { p: clone(p), rfc, cc: {}, preg: clone(cfg.preguntas || []), fotoT: clone(cfg.fotoTrabajador || {}), fecha, inspectores: ins, estado: 'curso', r: {}, f: {}, x: {}, h: [],
      conv: Array.from({ length: n }, () => ({ id: rid(), cargo: '', r: {}, accion: '', fotos: [] })) };
    b.disabled = true;
    const { data, error } = await sb.from('gl_inspecciones').insert({ lugar_id: newSel, lugar_nombre: p.nombre, fecha, inspectores: ins, created_by_name: profile?.nombre || '', data: d, progreso: 0 }).select('id,lugar_id,lugar_nombre,fecha,inspectores,estado,progreso,created_by,created_by_name,created_at,updated_at,ppt_at,fotos_borradas').single();
    if (error) { b.disabled = false; return toast('No se pudo crear la inspección: ' + error.message); }
    insps.unshift(data);
    cur = d; curId = data.id; curMeta = { created_by: data.created_by, fotos_borradas: false }; step = 0; dirty = false; V = { n: 'insp' }; render(); scrollTo(0, 0); return;
  }
  if (a === 'open') return openInsp(b.dataset.id);
  if (a === 'delh') {
    const i = insps.find(x => x.id === b.dataset.id); if (!i) return;
    if (!(await ask(`¿Eliminar la inspección de ${i.lugar_nombre} (${fmtF(i.fecha)}) y sus fotos? No se puede deshacer.`, 'Eliminar', true))) return;
    b.disabled = true; if (await borrarInsp(i.id)) toast('Inspección eliminada.'); return render();
  }
  if (a === 'ver') return viewer(b.dataset.src);
  if (a === 'cam' || a === 'gal') { photoTarget = b.dataset.t; return (a === 'cam' ? $('#cam') : $('#gal')).click(); }
  if (a === 'impref') { pptMode = 'seed'; return $('#pptin').click(); }
  if (a === 'pptimp') { pptMode = 'edit'; keepOpen(); return $('#pptin').click(); }
  if (V.n === 'pimp') {
    if (a === 'impsel') { impSel = b.dataset.k; return rImpSheet(); }
    if (a === 'impto') {
      const k = impSel, d = b.dataset.d; $('#ovl').innerHTML = '';
      if (d === 'none') impAssign.delete(k);
      else impAssign.set(k, d);
      impSel = null; const y = scrollY; render(); return scrollTo(0, y);
    }
    if (a === 'impbg' && e.target !== b) return;
    if (a === 'impclose' || a === 'impbg') { $('#ovl').innerHTML = ''; impSel = null; return; }
    if (a === 'impcancel') { impZip = null; impImgs = []; impAssign.clear(); V = { n: 'pedit' }; render(); return; }
    if (a === 'impapply') return aplicarImport();
  }

  if (V.n === 'insp' && cur) {
    if (a === 'go') { step = +b.dataset.i; render(); return scrollTo(0, 0); }
    if (a === 'next') { step++; render(); return scrollTo(0, 0); }
    if (a === 'prev') { step--; render(); return scrollTo(0, 0); }
    if (a === 'cvans') {
      const w = cur.conv.find(w => w.id === b.dataset.w); if (!w) return;
      w.r[b.dataset.q] = w.r[b.dataset.q] === b.dataset.v ? null : b.dataset.v;
      touch(); return rerenderTarget('cv:' + w.id);
    }
    if (a === 'cvadd') { cur.conv.push({ id: rid(), cargo: '', r: {}, accion: '', fotos: [] }); touch(); render(); const l = document.querySelectorAll('.cv'); l[l.length - 1]?.scrollIntoView({ block: 'start' }); return; }
    if (a === 'cvdel') { if (!(await ask('¿Quitar este trabajador del conversatorio?', 'Quitar', true))) return; cur.conv = cur.conv.filter(w => w.id !== b.dataset.w); touch(); const y = scrollY; render(); return scrollTo(0, y); }
    if (a === 'cc') {
      const id = b.dataset.i, c = b.dataset.c, v = b.dataset.v, st = ((cur.cc ??= {})[id] ??= {});
      st[c] = st[c] === v ? null : v;
      const { s, it: item } = secItem(id), info = rfInfo(item), ctrl = (info?.cc || []).find(x => x.id === c), og = 'cc:' + id + ':' + c;
      const hi = cur.h.findIndex(h => h.origen === og);
      if (st[c] === 'no' && hi < 0) cur.h.push({ id: rid(), origen: og, texto: `${item.texto} – ${c} ${ctrl?.n || ''}: control crítico no implementado en terreno.`, accion: '', resp: '', plazo: '', estado: 'pendiente', fotos: [] });
      if (st[c] !== 'no' && hi >= 0) { const h = cur.h[hi]; if (!(h.accion || '').trim() && !(h.fotos || []).length) cur.h.splice(hi, 1); }
      openCC.add(id); touch(); repl('it-' + id, itemHTML(s, item)); updChips(); return;
    }
    if (a === 'est') {
      const id = b.dataset.i, v = b.dataset.v, r = cur.r[id] ??= {};
      r.e = r.e === v ? null : v;
      const { s, it: item } = secItem(id);
      const bad = r.e === 'n' || r.e === 'no';
      const hi = cur.h.findIndex(h => h.origen === id);
      if (bad && hi < 0) cur.h.push({ id: rid(), origen: id, texto: (s.tipo === 'riesgos' ? 'ART no identifica ' : '') + item.texto + (r.obs ? ': ' + r.obs : ''), accion: '', resp: '', plazo: '', estado: 'pendiente', fotos: [] });
      if (!bad && hi >= 0) { const h = cur.h[hi]; if (!(h.accion || '').trim() && !(h.fotos || []).length) cur.h.splice(hi, 1); }
      touch(); repl('it-' + id, itemHTML(s, item)); updChips();
      if (['o', 'n', 'no'].includes(r.e)) { const ta = document.querySelector(`#it-${CSS.escape(id)} textarea`); if (ta && !ta.value) ta.focus(); }
      return;
    }
    if (a === 'rmf') {
      const t = b.dataset.t, id = b.dataset.id, arr = photoArr(t);
      const i = arr.findIndex(o => o.id === id); if (i < 0) return;
      if (!(await ask('¿Quitar esta foto?', 'Quitar', true))) return;
      arr.splice(i, 1); touch(); rerenderTarget(t);
      sb.storage.from(BUCKET).remove([id]).catch(() => {});
      return;
    }
    if (a === 'hzadd') { cur.h.push({ id: rid(), texto: '', accion: '', resp: '', plazo: '', estado: 'pendiente', fotos: [] }); touch(); render(); const l = document.querySelectorAll('.hz'); l[l.length - 1]?.scrollIntoView({ block: 'start' }); return; }
    if (a === 'hzdel') { if (!(await ask('¿Eliminar este hallazgo?', 'Eliminar', true))) return; cur.h = cur.h.filter(h => h.id !== b.dataset.h); touch(); const y = scrollY; render(); return scrollTo(0, y); }
    if (a === 'hzest') { const h = cur.h.find(h => h.id === b.dataset.h); h.estado = b.dataset.v; touch(); return rerenderTarget('hz:' + h.id); }
    if (a === 'hzsug') {
      const h = cur.h.find(h => h.id === b.dataset.h); if (!h) return;
      const v = b.dataset.v, ls0 = (h.accion || '').split('\n');
      if (ls0.some(l => l.trim() === v)) h.accion = ls0.filter(l => l.trim() !== v).join('\n').trim();
      else h.accion = ((h.accion || '').trim() ? (h.accion || '').trim() + '\n' : '') + v;
      touch();
      const ta = document.querySelector(`#hz-${CSS.escape(h.id)} textarea[data-fld="accion"]`); if (ta) ta.value = h.accion;
      const sg = document.getElementById('sg-' + h.id); if (sg) sg.innerHTML = sugHTML(h);
      return;
    }
    if (a === 'ppt') return (isAdmin() || (cfg.palUsers || []).includes(session?.user?.id)) ? elegirPaleta() : genPPT();
    if (a === 'final') { cur.estado = 'final'; touch(); await flush(); toast('Inspección finalizada.'); return go('home'); }
    if (a === 'reabrir') { cur.estado = 'curso'; touch(); return render(); }
    if (a === 'delinsp') {
      if (!(await ask('¿Eliminar esta inspección y sus fotos? No se puede deshacer.', 'Eliminar', true))) return;
      const id = curId; clearTimeout(sT); dirty = false; cur = null; curId = null;
      if (await borrarInsp(id)) toast('Inspección eliminada.');
      V = { n: 'home' }; return render();
    }
  }

  if (a === 'pedit') { editId = b.dataset.id; editP = clone(lugares.get(editId)); editP.conv ??= { trabajadores: 1 }; editDirty = false; return go('pedit'); }
  if (a === 'pdup') { editId = null; editP = clone(lugares.get(b.dataset.id)); editP.nombre += ' (copia)'; editP.orden = lugares.size + 1; editP.secciones.forEach(s => { s.id = rid(); (s.items || []).forEach(x => x.id = rid()); }); editDirty = true; return go('pedit'); }
  if (a === 'pnew') { editId = null; editP = plantilla(); editDirty = true; return go('pedit'); }
  if (a === 'preg') { editQ = { preguntas: clone(cfg.preguntas || []), fotoTrabajador: clone(cfg.fotoTrabajador || {}) }; qDirty = false; return go('preg'); }
  if (V.n === 'pedit' && isAdmin()) {
    keepOpen();
    if (a === 'eaddrf') { const si = +b.dataset.si, c = $('#rfsel-' + si)?.value; if (!c) return toast('Elige un RF de la lista.'); const s = editP.secciones[si], r = rfCat[c]; const at = (s.items || []).findIndex(x => x.soloFoto); const it = { id: 'rf' + c, texto: `RF-${c} ${r.nombre}`, rf: c, buscar: '', refs: [] }; if (at >= 0) s.items.splice(at, 0, it); else (s.items ??= []).push(it); editDirty = true; return reEdit(); }
    if (a === 'eadd') { const arr = pathGet(editP, b.dataset.p); arr.push({ id: rid(), texto: '', buscar: '', refs: [] }); editDirty = true; return reEdit(); }
    if (a === 'erefdel') { const it = pathGet(editP, b.dataset.p); it.refs = (it.refs || []).filter(r => r !== b.dataset.r); editDirty = true; return reEdit(); }
    if (a === 'eaddsec') { editP.secciones.push({ id: rid(), titulo: 'Nueva sección', tipo: 'checklist', intro: '', items: [], _open: true }); editDirty = true; return reEdit(); }
    if (a === 'eup' || a === 'edn' || a === 'edel') {
      const ks = b.dataset.p.split('.'), i = +ks.pop(), arr = pathGet(editP, ks.join('.'));
      if (a === 'edel') { if (!(await ask('¿Eliminar este elemento?', 'Eliminar', true))) return; arr.splice(i, 1); }
      else { const j = a === 'eup' ? i - 1 : i + 1; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }
      editDirty = true; return reEdit();
    }
    if (a === 'esave') {
      if (!editP.nombre.trim()) return toast('Ponle nombre al lugar de trabajo.');
      editP.conv = { trabajadores: Math.max(1, Math.min(10, +(editP.conv?.trabajadores || 1))) };
      const id = editId || (editP.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + rid().slice(0, 4));
      b.disabled = true;
      const { error } = await sb.from('gl_lugares').upsert({ id, nombre: editP.nombre.trim(), orden: editP.orden ?? 99, config: cleanP(editP), updated_at: new Date().toISOString() });
      if (error) { b.disabled = false; return toast('No se pudo guardar: ' + error.message); }
      lugares.set(id, { ...cleanP(editP), nombre: editP.nombre.trim(), orden: editP.orden ?? 99 });
      editId = id; editDirty = false; toast('Lugar de trabajo guardado.'); return go('lugares');
    }
    if (a === 'edelp') {
      if (!(await ask(`¿Eliminar el lugar de trabajo "${editP.nombre}"? Las inspecciones ya hechas se mantienen.`, 'Eliminar', true))) return;
      const { error } = await sb.from('gl_lugares').delete().eq('id', editId);
      if (error) return toast('No se pudo eliminar.');
      lugares.delete(editId); toast('Lugar de trabajo eliminado.'); return go('lugares');
    }
  }
  if (V.n === 'preg' && isAdmin()) {
    const y = scrollY, re = () => { qDirty = true; render(); scrollTo(0, y); };
    if (a === 'qadd') { editQ.preguntas.push({ id: 'q' + rid(), texto: '', tipo: 'opciones', opciones: [{ t: 'Sí', alerta: false }, { t: 'No', alerta: true }] }); return re(); }
    if (a === 'qaddop') { const p = editQ.preguntas[+b.dataset.i]; (p.opciones ??= []).push({ t: '', alerta: false }); return re(); }
    if (a === 'qup' || a === 'qdn' || a === 'qdel') {
      const ks = b.dataset.p.split('.'), i = +ks.pop(), arr = pathGet(editQ, ks.join('.'));
      if (a === 'qdel') { if (!(await ask('¿Eliminar?', 'Eliminar', true))) return; arr.splice(i, 1); }
      else { const j = a === 'qup' ? i - 1 : i + 1; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }
      return re();
    }
    if (a === 'qsave') {
      editQ.preguntas = editQ.preguntas.filter(p => (p.texto || '').trim()).map(p => p.tipo === 'texto' ? { id: p.id, texto: p.texto.trim(), tipo: 'texto' } : { ...p, texto: p.texto.trim(), opciones: (p.opciones || []).filter(o => (o.t || '').trim()) });
      const data = { ...cfg, preguntas: editQ.preguntas, fotoTrabajador: editQ.fotoTrabajador };
      const { error } = await sb.from('gl_config').upsert({ id: 'general', data, updated_at: new Date().toISOString() });
      if (error) return toast('No se pudo guardar: ' + error.message);
      cfg = data; qDirty = false; toast('Preguntas guardadas. Se usan en las inspecciones nuevas.'); return go('lugares');
    }
  }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (V.n === 'insp' && cur && el.dataset.k) {
    const k = el.dataset.k;
    if (k === 'obs') { (cur.r[el.dataset.i] ??= {}).obs = el.value; }
    else if (k === 'hz') { const h = cur.h.find(h => h.id === el.dataset.h); if (h) { h[el.dataset.fld] = el.value; if (el.dataset.fld === 'texto' || el.dataset.fld === 'accion') { const sg = document.getElementById('sg-' + h.id); if (sg) sg.innerHTML = sugHTML(h); } } }
    else if (k === 'cv') { const w = cur.conv.find(w => w.id === el.dataset.w); if (w) w[el.dataset.fld] = el.value; }
    else if (k === 'cvq') { const w = cur.conv.find(w => w.id === el.dataset.w); if (w) w.r[el.dataset.q] = el.value; }
    else if (k === 'meta') { cur[el.dataset.fld] = el.value; }
    return touch();
  }
  if (V.n === 'pedit' && isAdmin() && el.dataset.e) {
    pathSet(editP, el.dataset.e, el.type === 'checkbox' ? el.checked : el.value);
    if (!editDirty) { editDirty = true; const s = $('#ttl small'); if (s) s.textContent = 'Cambios sin guardar'; }
  }
  if (V.n === 'preg' && el.dataset.q) { pathSet(editQ, el.dataset.q, el.type === 'checkbox' ? el.checked : el.value); qDirty = true; }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (V.n === 'pedit' && isAdmin() && el.tagName === 'SELECT' && el.dataset.e) { pathSet(editP, el.dataset.e, el.value); editDirty = true; reEdit(); }
  if (V.n === 'preg' && el.tagName === 'SELECT' && el.dataset.q) { pathSet(editQ, el.dataset.q, el.value); const p = pathGet(editQ, el.dataset.q.replace(/\.tipo$/, '')); if (el.value === 'opciones' && !(p.opciones || []).length) p.opciones = [{ t: 'Sí', alerta: false }, { t: 'No', alerta: true }]; qDirty = true; const y = scrollY; render(); scrollTo(0, y); }
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches?.('details.ccs')) { if (d.open) openCC.add(d.dataset.cc); else openCC.delete(d.dataset.cc); } }, true);
document.addEventListener('change', async e => {
  if (e.target.id !== 'palsel' || !isAdmin()) return;
  const data = { ...cfg, paleta: e.target.value };
  const { error } = await sb.from('gl_config').upsert({ id: 'general', data, updated_at: new Date().toISOString() });
  if (error) return toast('No se pudo guardar.'); cfg = data; toast('Colores de la PPT actualizados.');
});
addEventListener('pagehide', () => { if (dirty) flush(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty) flush(); });

/* ---------- arranque ---------- */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloading = false, hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', async () => {
    if (!hadCtrl) { hadCtrl = true; return; }
    if (reloading) return; reloading = true;
    try { if (dirty) await flush(); } catch {}
    location.reload();
  });
}
sb.auth.onAuthStateChange((ev, s) => {
  const was = session?.user?.id; session = s;
  if (!s) { profile = null; V = { n: 'login' }; return rLogin(); }
  if (was !== s.user.id) setTimeout(afterAuth, 0);
});
sb.auth.getSession().then(({ data }) => { if (!data.session) rLogin(); });
}
