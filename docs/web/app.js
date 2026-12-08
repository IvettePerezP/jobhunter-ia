// Pantalla de JobHunter IA. En GitHub Pages funciona como demo con datos calculados por el mismo motor de Python.
const $ = (s) => document.querySelector(s);
const nodo = (tipo, texto = '', clase = '') => Object.assign(document.createElement(tipo), { textContent: texto, className: clase });
const RAMONA = 'https://ramonaaliadalaboral.com';
const demo = location.hostname.endsWith('.github.io') || new URLSearchParams(location.search).has('demo');
const MINIMO = 60;
let vacantes = [];
let actual = null;

// ---------- Servidor o demo ----------
async function api(ruta, datos) {
  if (demo) return servidorDemo(ruta, datos);
  let r;
  try { r = await fetch(`/api/${ruta}`, datos ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) } : {}); } catch { throw new Error('JobHunter está apagado. Abre iniciar.bat y recarga la página.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Algo falló. Intenta de nuevo.');
  return d;
}
const CLAVE = 'jobhunter-demo-1';
let ejemplos;
async function servidorDemo(ruta, d) {
  ejemplos ||= await (await fetch('datos.json')).json();
  let m = { estados: {}, cartas: {}, mas: false };
  try { m = { ...m, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch { /* empieza de cero */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(m)); } catch { /* sigue sin guardar */ } };
  if (ruta === 'vacantes') return ejemplos.filter((v) => m.mas || !v.despues).map((v) => ({ ...v, estado: m.estados[v.id] || 'nueva' }));
  if (ruta === 'buscar') { if (m.mas) throw new Error('En la demo ya no hay más vacantes.'); m.mas = true; guardar(); const n = ejemplos.filter((v) => v.despues); return { nuevas: n.length, total_buenas: n.filter((v) => v.puntaje.total >= MINIMO).length, errores: [] }; }
  if (ruta === 'estado') { m.estados[d.id] = d.estado; guardar(); return {}; }
  if (ruta === 'carta') { if (d.texto !== undefined) m.cartas[d.id] = d.texto; guardar(); return { texto: m.cartas[d.id] ?? ejemplos.find((v) => v.id === d.id).carta_base }; }
  throw new Error('Esto no está en la demo.');
}

// ---------- Lista ----------
const cumple = { buenas: (v) => v.estado === 'nueva' && v.puntaje.total >= MINIMO, bajas: (v) => v.estado === 'nueva' && v.puntaje.total < MINIMO && !v.puntaje.bloqueos.length, no: (v) => v.estado === 'nueva' && v.puntaje.bloqueos.length > 0, verificada: (v) => v.estado === 'verificada', enviada: (v) => v.estado === 'enviada', fuera: (v) => ['descartada', 'fraude'].includes(v.estado) };
const VACIO = { buenas: 'No hay vacantes pendientes. Busca nuevas o agrega una.', verificada: 'Aquí verás las que ya revisaste en Ramona.', enviada: 'Aquí verás las que ya enviaste.' };
function pintarLista() {
  const ve = vacantes.filter(cumple[$('#filtro').value]);
  $('#vacantes').replaceChildren(...(ve.length ? ve.map((v) => {
    const li = nodo('li'); const b = nodo('button'); b.type = 'button';
    if (v.id === actual) b.setAttribute('aria-current', 'true');
    const i = nodo('i', v.puntaje.total); i.setAttribute('aria-label', `${v.puntaje.total} puntos`);
    b.append(nodo('b', v.titulo), nodo('span', v.empresa || 'Empresa sin nombre'), i);
    b.addEventListener('click', () => { actual = v.id; pintar(); $('#detalle').focus({ preventScroll: innerWidth > 896 }); });
    li.append(b); return li;
  }) : [nodo('p', VACIO[$('#filtro').value] || 'No hay vacantes aquí.')]));
  return ve;
}

// ---------- Detalle ----------
const limpiar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function subrayar(texto, bien, mal) {
  const caja = nodo('div', '', 'anuncio');
  const todas = [...bien, ...mal].sort((a, b) => b.length - a.length);
  if (!todas.length) { caja.textContent = texto; return caja; }
  const malas = new Set(mal);
  let desde = 0;
  for (const m of texto.matchAll(new RegExp(`(?<![\\p{L}\\d+#])(?:${todas.map(limpiar).join('|')})(?![\\p{L}\\d+#])`, 'gu'))) {
    caja.append(texto.slice(desde, m.index), nodo('mark', m[0], malas.has(m[0]) ? 'mal' : 'bien'));
    desde = m.index + m[0].length;
  }
  caja.append(texto.slice(desde));
  return caja;
}
const boton = (texto, accion, clase = '') => { const b = nodo('button', texto, clase); b.type = 'button'; b.addEventListener('click', accion); return b; };
const enlace = (texto, href, clase = 'boton') => Object.assign(nodo('a', texto, clase), { href, target: '_blank', rel: 'noopener noreferrer' });
const fila = (...x) => { const d = nodo('div', '', 'fila'); d.append(...x); return d; };
async function copiar(b, texto) { const antes = b.textContent; try { await navigator.clipboard.writeText(texto); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; } setTimeout(() => { b.textContent = antes; }, 2000); }

function pintarDetalle() {
  const caja = $('#detalle'); const v = vacantes.find((x) => x.id === actual);
  if (!v) { caja.replaceChildren(nodo('h2', 'Tus vacantes salen aquí'), nodo('p', 'Elige una de la lista para ver qué tanto te queda y preparar tus documentos.')); return; }
  const error = nodo('p', '', 'error'); error.setAttribute('role', 'alert');
  const mover = (estado) => async () => { try { await api('estado', { id: v.id, estado }); v.estado = estado; contar(); pintar(); } catch (e) { error.textContent = e.message; } };
  const cabeza = nodo('div'); cabeza.append(nodo('h2', v.titulo), nodo('p', [v.empresa, v.lugar].filter(Boolean).join(', '), 'sub'));
  const origen = nodo('p', 'Fuente: '); origen.append(demo ? v.fuente : enlace(v.fuente, v.url, ''));
  const dl = nodo('dl', '', 'partes');
  dl.append(...v.puntaje.partes.map((p) => { const d = nodo('div'); const m = Object.assign(nodo('meter'), { max: p.de, value: p.puntos }); m.setAttribute('aria-label', `${p.puntos} de ${p.de}`); d.append(nodo('dt', `${p.que} ${p.puntos}/${p.de}`), m, nodo('dd', p.nota)); return d; }));
  const partes = [cabeza, origen, dl];
  const lado = nodo('div', '', 'lado');
  if (v.puntaje.bloqueos.length) partes.push(nodo('p', `No cumple: ${v.puntaje.bloqueos.join('. ')}.`, 'alto'));
  if (['descartada', 'fraude'].includes(v.estado)) lado.append(nodo('p', v.estado === 'fraude' ? 'La marcaste como fraude.' : 'La descartaste.', 'alto'), fila(boton('Recuperar', mover('nueva'))));
  else {
    const lista = v.estado !== 'nueva';
    const ol = nodo('ol', '', 'pasos');
    const paso = (titulo, clase, ...x) => { const li = nodo('li', '', clase); const d = nodo('div'); d.append(nodo('h3', titulo), ...x); li.append(d); return li; };
    const datos = `${v.titulo}\n${v.empresa}\n${v.lugar}\n${v.url}\n\n${v.texto}`;
    ol.append(lista ? paso('Verificada en Ramona', 'hecho') : paso('Revisa si es real', '', nodo('p', 'Copia la vacante y pégala en Ramona.'), fila(boton('Copiar vacante', (e) => copiar(e.currentTarget, datos)), enlace('Abrir Ramona', RAMONA)), fila(boton('Es real', mover('verificada'), 'fuerte'), boton('Es fraude', mover('fraude')), boton('No me interesa', mover('descartada')))));
    if (lista) {
      const carta = Object.assign(nodo('textarea'), { rows: 12 }); carta.setAttribute('aria-label', 'Carta de presentación');
      const nota = nodo('p'); nota.setAttribute('role', 'status');
      const cargar = async (d) => { try { const r = await api('carta', { id: v.id, ...d }); carta.value = r.texto; nota.textContent = r.quitadas?.length ? `Se quitaron ${r.quitadas.length} frases con datos que no están en tu perfil.` : ''; if (r.ia === false) nota.textContent = 'La IA inventó o cortó demasiado, así que se quedó la carta original.'; } catch (e) { nota.textContent = e.message; } };
      carta.addEventListener('change', () => cargar({ texto: carta.value })); cargar({});
      const cv = demo ? enlace('Abrir CV', `cv-${v.id}.html`) : enlace('Abrir CV', `/cv/${v.id}`);
      const botones = [cv, boton('Copiar carta', (e) => copiar(e.currentTarget, carta.value))];
      if (!demo) botones.push(boton('Mejorar con IA', async (e) => { const b = e.currentTarget; b.disabled = true; nota.textContent = 'La IA de tu computadora está escribiendo. Puede tardar unos minutos.'; await cargar({ ia: true }); b.disabled = false; }));
      ol.append(paso('Revisa tus documentos', v.estado === 'enviada' ? 'hecho' : '', carta, nota, fila(...botones)));
      ol.append(v.estado === 'enviada' ? paso('Enviada por ti', 'hecho', fila(boton('Aún no la envío', mover('verificada')))) : paso('Envíala tú', '', fila(...(demo ? [] : [enlace('Abrir vacante', v.url)]), boton('Ya la envié', mover('enviada'), 'fuerte'))));
    } else ol.append(paso('Revisa tus documentos', 'espera'), paso('Envíala tú', 'espera'));
    lado.append(ol);
  }
  const clave = nodo('p', '', 'clave'); clave.append(nodo('mark', 'Lo cumples', 'bien'), nodo('mark', 'Te falta', 'mal'));
  const texto = nodo('div', '', 'lado'); texto.append(clave, subrayar(v.texto, v.puntaje.bien, v.puntaje.mal)); lado.append(error);
  const cuerpo = nodo('div', '', 'cuerpo'); cuerpo.append(texto, lado); partes.push(cuerpo);
  caja.replaceChildren(...partes);
}
const contar = () => { const n = vacantes.filter(cumple.buenas).length; $('#cuenta').textContent = n === 1 ? '1 vacante te queda' : `${n} vacantes te quedan`; };
function pintar() { pintarLista(); pintarDetalle(); }
async function cargar(mensaje) {
  vacantes = await api('vacantes');
  if (mensaje) $('#cuenta').textContent = mensaje; else contar();
  if (!vacantes.some((v) => v.id === actual)) actual = vacantes.filter(cumple[$('#filtro').value])[0]?.id ?? null;
  pintar();
}

// ---------- Botones ----------
$('#filtro').addEventListener('change', () => { actual = pintarLista()[0]?.id ?? null; pintar(); });
$('#buscar').addEventListener('click', async (ev) => {
  const b = ev.currentTarget; b.disabled = true; $('#cuenta').textContent = 'Buscando en las bolsas…';
  try { const r = await api('buscar', {}); await cargar(`${r.nuevas} nuevas, ${r.total_buenas} te quedan.${r.errores.length ? ` No respondió: ${r.errores.join(', ')}.` : ''}`); } catch (e) { $('#cuenta').textContent = e.message; } finally { b.disabled = false; }
});
$('#agregar').hidden = demo; $('#cinta').hidden = !demo;
$('#agregar').addEventListener('click', () => { $('#d-agregar form').reset(); $('#d-agregar .error').textContent = ''; $('#d-agregar').showModal(); });
$('#cerrar').addEventListener('click', () => $('#d-agregar').close());
$('#d-agregar form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  try { const v = await api('agregar', Object.fromEntries(new FormData(ev.target))); actual = v.id; $('#filtro').value = Object.keys(cumple).find((k) => cumple[k](v)); await cargar(); $('#d-agregar').close(); } catch (e) { $('#d-agregar .error').textContent = e.message; }
});
cargar().catch((e) => { $('#cuenta').textContent = e.message; });
