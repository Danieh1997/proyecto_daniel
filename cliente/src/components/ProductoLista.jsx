import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function ProductoLista({ productos, onEliminar, onCambiarStock }) {
  const { autenticado } = useAuth()
  const [filtro, setFiltro] = useState('')

  function handleKeyUp(e) {
    if (e.key === 'Escape') {
      e.target.value = ''
    }
    setFiltro(e.target.value.toLowerCase())
  }

  const visibles = productos.filter(p => p.nombre.toLowerCase().includes(filtro))

  return (
    <div className="tarjeta">
      <h2>Productos ({visibles.length})</h2>
      <input placeholder="Buscar por nombre… (Esc para limpiar)" onKeyUp={handleKeyUp} />

      {visibles.length === 0 ? (
        <p className="vacio">No hay productos que mostrar.</p>
      ) : (
        <ul className="lista">
          {visibles.map(p => (
            <li key={p.id} className={p.stock === 0 ? 'producto agotado' : 'producto'}>
              <span>
                <strong>{p.nombre}</strong> — {p.precio} € · stock: {p.stock}
                {p.stock === 0 && <em> (agotado)</em>}
              </span>
              {autenticado && (
                <span className="acciones">
                  <button onClick={() => onCambiarStock(p, -1)}>−1</button>
                  <button onClick={() => onCambiarStock(p, 1)}>+1</button>
                  <button className="peligro" onClick={() => onEliminar(p.id)}>Eliminar</button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}