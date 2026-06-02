import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { signOut, onAuthStateChanged } from 'firebase/auth';

export default function Dashboard() {
  const navigate = useNavigate();

  // ==========================================
  // 1. ESTADOS (Inicializados siempre como array vacío)
  // ==========================================
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [compras, setCompras] = useState([]);

  const [nombreForm, setNombreForm] = useState('');
  const [precioForm, setPrecioForm] = useState('');
  const [stockForm, setStockForm] = useState('');
  const [imagenUrlForm, setImagenUrlForm] = useState('');

  // ==========================================
  // 2. FETCH GET PRINCIPAL (Defensivo y preciso)
  // ==========================================
  const cargarDatosDelBackend = async (usuarioActual) => {
    try {
      const tokenJWT = await usuarioActual.getIdToken();
      const headers = { 'Authorization': `Bearer ${tokenJWT}` };

      // A. Productos: Accedemos a .data
      const resProductos = await fetch('https://techstore-api-1-5grr.onrender.com/productos', { headers });
      if (resProductos.ok) {
        const json = await resProductos.json();
        setProductos(json.data || []);
      }

      // B. Usuarios: Accedemos a .data
      const resUsuarios = await fetch('https://techstore-api-1-5grr.onrender.com/usuarios', { headers });
      if (resUsuarios.ok) {
        const json = await resUsuarios.json();
        setUsuarios(json.data || []);
      }

      // C. Compras: Accedemos a .data
      const resCompras = await fetch('https://techstore-api-1-5grr.onrender.com/compras', { headers });
      if (resCompras.ok) {
        const json = await resCompras.json();
        setCompras(json.data || []);
      }
    } catch (error) {
      console.error("Error al descargar datos del backend:", error);
    }
  };

  // ==========================================
  // 3. CONTROL DE SESIÓN
  // ==========================================
  useEffect(() => {
    const desuscribir = onAuthStateChanged(auth, (usuario) => {
      if (usuario) {
        cargarDatosDelBackend(usuario);
      } else {
        navigate('/login');
      }
    });
    return () => desuscribir();
  }, [navigate]);

  // ==========================================
  // 4. FETCH POST (Crear Producto - imagen_url)
  // ==========================================
  const manejarCrearProducto = async (e) => {
    e.preventDefault();
    try {
      const usuarioActual = auth.currentUser;
      const tokenJWT = await usuarioActual.getIdToken();
      
      const respuesta = await fetch('https://techstore-api-1-5grr.onrender.com/productos', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': `Bearer ${tokenJWT}` 
        },
        body: JSON.stringify({ 
          nombre: nombreForm, 
          precio: parseFloat(precioForm), 
          stock: parseInt(stockForm), 
          imagen_url: imagenUrlForm 
        })
      });

      if (respuesta.ok || respuesta.status === 201) {
        alert('✅ Producto guardado.');
        setNombreForm(''); setPrecioForm(''); setStockForm(''); setImagenUrlForm('');
        cargarDatosDelBackend(usuarioActual);
      } else {
        alert("❌ Error al guardar producto.");
      }
    } catch (error) { 
      console.error(error); 
    }
  };

  // ==========================================
  // 5. FETCH DELETE
  // ==========================================
  const manejarEliminarProducto = async (id) => {
    if (!window.confirm("⚠️ ¿Eliminar este producto?")) return;
    try {
      const usuarioActual = auth.currentUser;
      const tokenJWT = await usuarioActual.getIdToken();
      const respuesta = await fetch(`https://techstore-api-1-5grr.onrender.com/productos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${tokenJWT}` }
      });
      if (respuesta.ok || respuesta.status === 204) {
        cargarDatosDelBackend(usuarioActual);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const manejarCierreSesion = async () => {
    await signOut(auth);
    navigate('/login');
  };

  // ==========================================
  // 6. RENDERIZADO
  // ==========================================
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Panel Administrativo - TechStore 360</h2>
        <button onClick={manejarCierreSesion} style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cerrar Sesión</button>
      </div>
      <hr style={{ margin: '20px 0' }} />

      <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '5px', marginBottom: '20px', border: '1px solid #ddd' }}>
        <h3>Agregar Nuevo Producto</h3>
        <form onSubmit={manejarCrearProducto} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}><label>Nombre:</label><input type="text" value={nombreForm} onChange={(e) => setNombreForm(e.target.value)} required /></div>
          <div style={{ display: 'flex', flexDirection: 'column' }}><label>Precio ($):</label><input type="number" step="0.01" value={precioForm} onChange={(e) => setPrecioForm(e.target.value)} required /></div>
          <div style={{ display: 'flex', flexDirection: 'column' }}><label>Stock:</label><input type="number" value={stockForm} onChange={(e) => setStockForm(e.target.value)} required /></div>
          <div style={{ display: 'flex', flexDirection: 'column' }}><label>URL Imagen:</label><input type="url" value={imagenUrlForm} onChange={(e) => setImagenUrlForm(e.target.value)} required /></div>
          <button type="submit" style={{ padding: '9px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Guardar</button>
        </form>
      </div>

      <h3 style={{ color: '#007bff' }}>Catálogo de Productos</h3>
      <table border="1" cellPadding="12" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
        <thead><tr style={{ backgroundColor: '#f4f4f4' }}><th>ID</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>
        <tbody>
          {productos?.map((p) => <tr key={p.id}><td>{p.id}</td><td>{p.nombre}</td><td>{Number(p.precio).toFixed(2)}</td><td>{p.stock}</td><td><button onClick={() => manejarEliminarProducto(p.id)} style={{ backgroundColor: '#dc3545', color: 'white' }}>Eliminar</button></td></tr>)}
        </tbody>
      </table>

      <h3 style={{ color: '#28a745' }}>Usuarios Registrados</h3>
      <table border="1" cellPadding="12" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
        <thead><tr style={{ backgroundColor: '#f4f4f4' }}><th>ID</th><th>Email</th><th>Nombre Completo</th><th>Rol</th></tr></thead>
        <tbody>
          {usuarios?.map((u) => <tr key={u.id}><td>{u.id}</td><td>{u.usuario}</td><td>{u.nombre_completo}</td><td>{u.rol}</td></tr>)}
        </tbody>
      </table>

      <h3 style={{ color: '#ffc107' }}>Auditoría de Compras</h3>
      <table border="1" cellPadding="12" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
        <thead><tr style={{ backgroundColor: '#f4f4f4' }}><th>ID Compra</th><th>ID Usuario</th><th>ID Producto</th><th>Cant.</th><th>Total</th></tr></thead>
        <tbody>
          {compras?.map((c) => <tr key={c.compra_id}><td>{c.compra_id}</td><td>{c.usuario_id}</td><td>{c.producto_id}</td><td>{c.cantidad}</td><td>{Number(c.total).toFixed(2)}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}