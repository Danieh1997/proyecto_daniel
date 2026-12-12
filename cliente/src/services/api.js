const BASE = '/api'

function cabeceras(token) {
  const h = { 'Content-Type': 'application/json' }
  if (token) h['Authorization'] = `Token ${token}`
  return h
}

async function peticion(url, opciones = {}) {
  const resp = await fetch(BASE + url, opciones)
  const datos = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    let mensaje = datos.error || 'Error en la petición'
    if (datos.errores) {
      mensaje = Object.entries(datos.errores)
        .map(([campo, msgs]) => `${campo}: ${msgs.join(' ')}`)
        .join(' | ')
    }
    const error = new Error(mensaje)
    error.status = resp.status
    throw error
  }
  return datos
}

export const api = {
  login: (username, password) =>
    peticion('/login/', {
      method: 'POST',
      headers: cabeceras(),
      body: JSON.stringify({ username, password }),
    }),

  listar: () => peticion('/productos/'),

  crear: (producto, token) =>
    peticion('/productos/', {
      method: 'POST',
      headers: cabeceras(token),
      body: JSON.stringify(producto),
    }),

  actualizar: (id, cambios, token) =>
    peticion(`/productos/${id}/`, {
      method: 'PATCH',
      headers: cabeceras(token),
      body: JSON.stringify(cambios),
    }),

  eliminar: (id, token) =>
    peticion(`/productos/${id}/`, {
      method: 'DELETE',
      headers: cabeceras(token),
    }),
}