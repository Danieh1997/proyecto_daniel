import { useEffect, useState } from 'react'
import { api } from './services/api'
import { useAuth } from './context/AuthContext'
import Login from './components/Login'
import ProductoForm from './components/ProductoForm'
import ProductoLista from './components/ProductoLista'
import './App.css'

export default function App() {
  const { autenticado, usuario, token, logout } = useAuth()
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.listar()
      .then(datos => setProductos(datos))
      .catch(err => setError(err.message))
      .finally(() => setCargando(false))
  }, [])

  function manejarError(err) {
    if (err.status === 401) logout()
    setError(err.message)
  }

  function handleCreado(nuevo) {
    setProductos([...productos, nuevo])
    setError('')
  }

  async function handleEliminar(id) {
    try {
      await api.eliminar(id, token)
      setProductos(productos.filter(p => p.id !== id))
      setError('')
    } catch (err) {
      manejarError(err)
    }
  }

  async function handleCambiarStock(producto, cantidad) {
    try {
      const actualizado = await api.actualizar(producto.id, { stock: producto.stock + cantidad }, token)
      setProductos(productos.map(p => (p.id === actualizado.id ? actualizado : p)))
      setError('')
    } catch (err) {
      manejarError(err)
    }
  }

  return (
    <div className="contenedor">
      <header>
        <h1>Gestión de productos</h1>
        {autenticado && (
          <span>
            Hola, <strong>{usuario}</strong>{' '}
            <button onClick={logout}>Cerrar sesión</button>
          </span>
        )}
      </header>

      {error && <p className="error">{error}</p>}

      {autenticado ? (
        <ProductoForm onCreado={handleCreado} />
      ) : (
        <>
          <p className="aviso">Inicia sesión para crear, modificar o eliminar productos.</p>
          <Login />
        </>
      )}

      {cargando ? <p>Cargando productos…</p> : (
        <ProductoLista
          productos={productos}
          onEliminar={handleEliminar}
          onCambiarStock={handleCambiarStock}
        />
      )}
    </div>
  )
}