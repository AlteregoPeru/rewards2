import {
  doc, setDoc, updateDoc, increment, collection, addDoc, serverTimestamp,
  getDoc, getDocs, query, orderBy, runTransaction, deleteDoc, Timestamp, where, limit
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

export const DEFAULT_PROMOS = [
  { id: 'bienvenida-10', titulo: '10% en tu próximo servicio', descripcion: 'Beneficio de bienvenida aplicable a servicios seleccionados.', puntos: 100, categoria: 'Promociones', icono: 'fa-percent', activa: true, destacada: true },
  { id: 'diagnostico-capilar', titulo: 'Diagnóstico capilar', descripcion: 'Evaluación profesional para conocer las necesidades de tu cabello y cuero cabelludo.', puntos: 150, categoria: 'Tratamientos', icono: 'fa-magnifying-glass', activa: true, destacada: false },
  { id: 'diagnostico-color', titulo: 'Diagnóstico de color', descripcion: 'Asesoría personalizada para elegir el tono y la técnica ideal.', puntos: 180, categoria: 'Color', icono: 'fa-palette', activa: true, destacada: false },
  { id: 'manicure', titulo: 'Manicure premium', descripcion: 'Cuidado de manos, limado, tratamiento de cutículas y acabado elegante.', puntos: 260, categoria: 'Uñas', icono: 'fa-hand-sparkles', activa: true, destacada: true },
  { id: 'corte-style', titulo: 'Corte de cabello', descripcion: 'Corte personalizado según tu estilo, textura y forma de rostro.', puntos: 280, categoria: 'Cabello', icono: 'fa-scissors', activa: true, destacada: true },
  { id: 'brushing-premium', titulo: 'Brushing premium', descripcion: 'Lavado profesional y acabado con movimiento, brillo y definición.', puntos: 320, categoria: 'Cabello', icono: 'fa-wind', activa: true, destacada: false },
  { id: 'pedicure', titulo: 'Pedicure premium', descripcion: 'Cuidado completo de pies y uñas con acabado impecable.', puntos: 320, categoria: 'Uñas', icono: 'fa-shoe-prints', activa: true, destacada: true },
  { id: 'hidratacion-profunda', titulo: 'Hidratación profunda', descripcion: 'Ritual capilar intensivo para recuperar suavidad, hidratación y luminosidad.', puntos: 360, categoria: 'Tratamientos', icono: 'fa-droplet', activa: true, destacada: true },
  { id: 'producto-30', titulo: 'S/ 30 en productos', descripcion: 'Descuento aplicable a productos participantes de marcas aliadas.', puntos: 400, categoria: 'Productos', icono: 'fa-bag-shopping', activa: true, destacada: false },
  { id: 'mascarilla-capilar', titulo: 'Mascarilla capilar premium', descripcion: 'Tratamiento nutritivo o reparador seleccionado según diagnóstico.', puntos: 430, categoria: 'Tratamientos', icono: 'fa-spa', activa: true, destacada: false },
  { id: 'maquillaje-social', titulo: 'Maquillaje social', descripcion: 'Maquillaje profesional para una ocasión especial.', puntos: 520, categoria: 'Maquillaje', icono: 'fa-wand-magic-sparkles', activa: true, destacada: true },
  { id: 'gift-card-50', titulo: 'Gift Card S/ 50', descripcion: 'Tarjeta de regalo digital para usar en servicios seleccionados.', puntos: 600, categoria: 'Gift Cards', icono: 'fa-credit-card', activa: true, destacada: true },
  { id: 'peinado-evento', titulo: 'Peinado para evento', descripcion: 'Peinado profesional sujeto a diagnóstico, largo y complejidad.', puntos: 650, categoria: 'Cabello', icono: 'fa-star', activa: true, destacada: false },
  { id: 'cambio-look', titulo: 'Cambio de look', descripcion: 'Asesoría de imagen y propuesta integral para renovar tu estilo.', puntos: 850, categoria: 'Experiencias', icono: 'fa-wand-magic-sparkles', activa: true, destacada: true },
  { id: 'balayage-beneficio', titulo: 'Beneficio para balayage', descripcion: 'Descuento especial aplicable a un servicio de balayage participante.', puntos: 950, categoria: 'Color', icono: 'fa-paintbrush', activa: true, destacada: false },
  { id: 'mechas', titulo: 'Mechas personalizadas', descripcion: 'Aplicación de mechas o iluminación según diagnóstico y largo del cabello.', puntos: 1100, categoria: 'Color', icono: 'fa-sun', activa: true, destacada: true },
  { id: 'gift-card-100', titulo: 'Gift Card S/ 100', descripcion: 'Gift Card digital de S/ 100 para regalar o disfrutar una experiencia ALTER·EGO.', puntos: 1100, categoria: 'Gift Cards', icono: 'fa-gift', activa: true, destacada: true },
  { id: 'gift-card-150', titulo: 'Gift Card S/ 150', descripcion: 'Gift Card digital de S/ 150 aplicable a servicios participantes.', puntos: 1550, categoria: 'Gift Cards', icono: 'fa-gifts', activa: true, destacada: true },
  { id: 'vip', titulo: 'Experiencia ALTER·EGO VIP', descripcion: 'Atención premium con beneficio sorpresa según disponibilidad y sede.', puntos: 1500, categoria: 'Experiencias', icono: 'fa-crown', activa: true, destacada: true }
];

export async function registrarUsuario(db, dni, nombre, apellido, telefono, tipoDoc, fecha) {
  try {
    const idUnico = `${tipoDoc}_${dni.trim()}`;
    const docRef = doc(db, 'usuarios', idUnico);
    if ((await getDoc(docRef)).exists()) {
      document.getElementById('modal-error-registro').style.display = 'flex';
      return;
    }
    await setDoc(docRef, {
      nombre: nombre.trim(), apellido: apellido.trim(), numeroDocumento: dni.trim(),
      tipoDocumento: tipoDoc, telefono, fechaNacimiento: fecha, puntos: 10,
      nivel: 'Essential', fechaRegistro: serverTimestamp()
    });
    await addDoc(collection(db, 'usuarios', idUnico, 'historial'), {
      tipo: 'Bienvenida', cantidad: 10, detalle: 'Bono de registro', fecha: serverTimestamp()
    });
    document.getElementById('modal-exito-registro').style.display = 'flex';
  } catch (error) {
    console.error(error);
    alert('No se pudo completar el registro. Intenta nuevamente.');
  }
}

export async function obtenerPromociones(db, incluirInactivas = false) {
  let remotas = [];
  try {
    const snap = await getDocs(collection(db, 'promociones'));
    remotas = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn('No se pudieron cargar promociones remotas; se usarán las predeterminadas:', e);
  }

  // Las promociones creadas en el panel sustituyen a una predeterminada si comparten ID.
  // Las demás predeterminadas siguen visibles para que el catálogo inicial nunca quede incompleto.
  const catalogo = new Map(DEFAULT_PROMOS.map(p => [p.id, { ...p }]));
  remotas.forEach(p => catalogo.set(p.id, { ...catalogo.get(p.id), ...p }));
  return [...catalogo.values()]
    .filter(p => incluirInactivas || p.activa !== false)
    .sort((a, b) => Number(a.puntos || 0) - Number(b.puntos || 0));
}

export async function canjearPromocion(db, usuarioId, promocion) {
  if (!usuarioId || !promocion?.id) throw new Error('Datos de canje incompletos.');
  const userRef = doc(db, 'usuarios', usuarioId);
  const canjeRef = doc(collection(db, 'canjes'));
  const userCanjeRef = doc(db, 'usuarios', usuarioId, 'canjes', canjeRef.id);
  const histRef = doc(collection(db, 'usuarios', usuarioId, 'historial'));
  const token = crypto.randomUUID();
  const codigo = `AE-${token.replaceAll('-', '').slice(0, 10).toUpperCase()}`;
  const expiresAt = Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  let resultado = null;

  await runTransaction(db, async transaction => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) throw new Error('Usuario no encontrado.');
    const user = userSnap.data();
    const puntosActuales = Number(user.puntos || 0);
    const costo = Number(promocion.puntos || 0);
    if (costo <= 0) throw new Error('La promoción no tiene un costo válido.');
    if (puntosActuales < costo) throw new Error('No tienes puntos suficientes para este canje.');

    const data = {
      usuarioId,
      customerName: `${user.nombre || ''} ${user.apellido || ''}`.trim(),
      documentType: user.tipoDocumento || '',
      documentNumber: user.numeroDocumento || '',
      rewardId: promocion.id,
      rewardName: promocion.titulo,
      pointsUsed: costo,
      token,
      codigo,
      status: 'pending',
      createdAt: serverTimestamp(),
      expiresAt,
      usedAt: null,
      usedBy: null,
      usedAtBranch: null
    };

    transaction.update(userRef, { puntos: puntosActuales - costo, ultimoCanje: serverTimestamp() });
    transaction.set(canjeRef, data);
    transaction.set(userCanjeRef, data);
    transaction.set(histRef, {
      tipo: 'Canje', cantidad: costo, detalle: promocion.titulo, codigo,
      canjeId: canjeRef.id, fecha: serverTimestamp()
    });
    resultado = { id: canjeRef.id, ...data };
  });
  return resultado;
}

export async function buscarCanjePorToken(db, tokenOcodigo) {
  const valor = String(tokenOcodigo || '').trim();
  if (!valor) throw new Error('Escanea el QR o escribe el código.');
  const campo = valor.startsWith('AE-') ? 'codigo' : 'token';
  const snap = await getDocs(query(collection(db, 'canjes'), where(campo, '==', valor), limit(1)));
  if (snap.empty) throw new Error('Canje no encontrado.');
  const encontrado = snap.docs[0];
  return { id: encontrado.id, ...encontrado.data() };
}

export async function validarCanjeAdmin(db, canjeId, sede, adminEmail) {
  if (!canjeId) throw new Error('Canje no identificado.');
  if (!sede) throw new Error('Selecciona la sede donde se utilizará.');
  const canjeRef = doc(db, 'canjes', canjeId);
  await runTransaction(db, async transaction => {
    const snap = await transaction.get(canjeRef);
    if (!snap.exists()) throw new Error('El canje no existe.');
    const c = snap.data();
    if (c.status === 'used') throw new Error('Este beneficio ya fue utilizado.');
    if (c.status === 'cancelled') throw new Error('Este beneficio fue cancelado.');
    const vence = c.expiresAt?.toDate ? c.expiresAt.toDate() : null;
    if (vence && vence < new Date()) {
      transaction.update(canjeRef, { status: 'expired' });
      if (c.usuarioId) transaction.update(doc(db, 'usuarios', c.usuarioId, 'canjes', canjeId), { status: 'expired' });
      throw new Error('Este beneficio está vencido.');
    }
    const usedData = {
      status: 'used', usedAt: serverTimestamp(), usedBy: adminEmail || 'Administrador', usedAtBranch: sede
    };
    transaction.update(canjeRef, usedData);
    if (c.usuarioId) {
      transaction.update(doc(db, 'usuarios', c.usuarioId, 'canjes', canjeId), usedData);
      transaction.set(doc(collection(db, 'usuarios', c.usuarioId, 'historial')), {
        tipo: 'Beneficio utilizado', cantidad: 0, detalle: `${c.rewardName} · ${sede}`,
        codigo: c.codigo || '', canjeId, fecha: serverTimestamp()
      });
    }
  });
}

export async function sumarPuntosAdmin(db, usuarioId, cantidad, motivo = 'Carga administrativa') {
  const valor = Number(cantidad);
  if (!usuarioId || !Number.isFinite(valor) || valor <= 0) throw new Error('Cantidad inválida.');
  const ref = doc(db, 'usuarios', usuarioId);
  await runTransaction(db, async transaction => {
    const snap = await transaction.get(ref);
    if (!snap.exists()) throw new Error('Usuario no encontrado.');
    transaction.update(ref, { puntos: Number(snap.data().puntos || 0) + valor });
    transaction.set(doc(collection(db, 'usuarios', usuarioId, 'historial')), {
      tipo: 'Acumulación', cantidad: valor, detalle: motivo.trim() || 'Carga administrativa', fecha: serverTimestamp()
    });
  });
}

export async function guardarPromocion(db, promo, id = '') {
  const data = {
    titulo: promo.titulo.trim(), descripcion: promo.descripcion.trim(),
    puntos: Number(promo.puntos), categoria: promo.categoria.trim() || 'Promociones',
    icono: promo.icono || 'fa-gift', activa: promo.activa !== false,
    destacada: Boolean(promo.destacada), actualizado: serverTimestamp()
  };
  if (!data.titulo || !Number.isFinite(data.puntos) || data.puntos <= 0) throw new Error('Completa título y puntos válidos.');
  if (id) await setDoc(doc(db, 'promociones', id), data, { merge: true });
  else await addDoc(collection(db, 'promociones'), { ...data, creado: serverTimestamp() });
}

export async function eliminarPromocion(db, id) {
  await deleteDoc(doc(db, 'promociones', id));
}

export async function listarTodos(db) {
  const tbody = document.getElementById('tabla-usuarios');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="5" class="table-status">Cargando clientes…</td></tr>';
  const snap = await getDocs(collection(db, 'usuarios'));
  tbody.innerHTML = '';
  snap.forEach(d => {
    const u = d.data();
    const fullName = `${u.nombre || ''} ${u.apellido || ''}`.trim();
    tbody.insertAdjacentHTML('beforeend', `
      <tr class="client-row" data-id="${d.id}">
        <td><strong>${fullName}</strong><small>${u.telefono || 'Sin teléfono'}</small></td>
        <td>${u.tipoDocumento || ''} ${u.numeroDocumento || ''}</td>
        <td><span class="points-chip">${u.puntos || 0} pts</span></td>
        <td><button class="icon-btn js-add-points" data-id="${d.id}" data-name="${fullName}" title="Sumar puntos"><i class="fa-solid fa-plus"></i></button></td>
        <td><button class="icon-btn js-history" data-id="${d.id}" title="Ver historial"><i class="fa-solid fa-clock-rotate-left"></i></button></td>
      </tr>
      <tr id="hist-${CSS.escape(d.id)}" class="history-row" hidden><td colspan="5"><div id="contenido-${CSS.escape(d.id)}" class="history-content">Cargando…</div></td></tr>`);
  });
  if (snap.empty) tbody.innerHTML = '<tr><td colspan="5" class="table-status">Aún no hay clientes.</td></tr>';
}

export async function buscarCliente(db) {
  const dni = document.getElementById('search-dni').value.trim();
  const tipo = document.getElementById('search-tipo').value;
  const tbody = document.getElementById('tabla-usuarios');
  if (!dni) return listarTodos(db);
  const id = `${tipo}_${dni}`;
  const snap = await getDoc(doc(db, 'usuarios', id));
  tbody.innerHTML = '';
  if (!snap.exists()) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-status">Usuario no encontrado.</td></tr>';
    return;
  }
  const u = snap.data();
  const fullName = `${u.nombre || ''} ${u.apellido || ''}`.trim();
  tbody.innerHTML = `<tr class="client-row"><td><strong>${fullName}</strong><small>${u.telefono || ''}</small></td><td>${u.tipoDocumento} ${u.numeroDocumento}</td><td><span class="points-chip">${u.puntos || 0} pts</span></td><td><button class="icon-btn js-add-points" data-id="${id}" data-name="${fullName}"><i class="fa-solid fa-plus"></i></button></td><td><button class="icon-btn js-history" data-id="${id}"><i class="fa-solid fa-clock-rotate-left"></i></button></td></tr><tr id="hist-${CSS.escape(id)}" class="history-row" hidden><td colspan="5"><div id="contenido-${CSS.escape(id)}" class="history-content"></div></td></tr>`;
}

export function limpiarBusqueda(db) {
  document.getElementById('search-dni').value = '';
  listarTodos(db);
}

export async function toggleHistorial(id) {
  const row = document.getElementById(`hist-${CSS.escape(id)}`);
  const contenido = document.getElementById(`contenido-${CSS.escape(id)}`);
  if (!row || !contenido) return;
  row.hidden = !row.hidden;
  if (row.hidden) return;
  try {
    const snap = await getDocs(query(collection(window.db, 'usuarios', id, 'historial'), orderBy('fecha', 'desc')));
    contenido.innerHTML = snap.empty ? '<p>Sin movimientos todavía.</p>' : snap.docs.map(h => {
      const x = h.data();
      const positive = x.tipo !== 'Canje';
      const f = x.fecha?.toDate ? x.fecha.toDate() : new Date();
      return `<div class="movement"><span class="movement-icon ${positive ? 'positive' : 'negative'}"><i class="fa-solid ${positive ? 'fa-plus' : 'fa-minus'}"></i></span><div><strong>${x.detalle || x.tipo}</strong><small>${f.toLocaleDateString('es-PE')} · ${f.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</small></div><b class="${positive ? 'positive-text' : 'negative-text'}">${positive ? '+' : '-'}${x.cantidad || 0}</b></div>`;
    }).join('');
  } catch (e) {
    contenido.innerHTML = '<p>No se pudo cargar el historial.</p>';
  }
}

window.toggleHistorial = toggleHistorial;
window.listarTodos = listarTodos;
window.buscarCliente = buscarCliente;
window.limpiarBusqueda = limpiarBusqueda;
window.registrarUsuario = registrarUsuario;
