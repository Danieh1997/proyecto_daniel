import { useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const VACIO = { nombre: '', precio: '', stock: '' }

export default function ProductoForm({ onCreado }) {
  const { token } = useAuth()
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const nuevo = await api.crear(
        { nombre: form.nombre, precio: form.precio, stock: Number(form.stock || 0) },
        token
      )
      onCreado(nuevo)
      setForm(VACIO)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="tarjeta" onSubmit={handleSubmit}>
      <h2>Nuevo producto</h2>
      <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={handleChange} required />
      <input name="precio" type="number" step="0.01" placeholder="Precio (€)" value={form.precio} onChange={handleChange} required />
      <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} />
      <button type="submit">Añadir</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}