import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

export default function Dashboard() {
  const navigate = useNavigate();

  // ==========================================
  // 1. ESTADOS VACÍOS (Preparados para Render)
  // ==========================================
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [compras, setCompras] = useState([]);

  // Estados del Formulario (Ajustado a imagenUrlForm)
  const [nombreForm, setNombreForm] = useState('');
  const [precioForm, setPrecioForm] = useState('');
  const [stockForm, setStockForm] = useState('');
  const [imagenUrlForm, setImagenUrlForm] = useState('');

  // ==========================================
  // 2. FETCH GET (Carga Inicial Unificada)
  // ==========================================
  const cargarDatosDelBackend = async () => {
    try {
      const usuarioActual = auth.currentUser;
      if (!usuarioActual) return;
      const tokenJWT = await usuarioActual.getIdToken();
      
      // Regla general: Todas las peticiones llevan este header
      const headers = { 'Authorization': `Bearer ${tokenJWT}` };

      // A. Petición de Productos (Ruta sin '/api/' y extrayendo '.data')
      const resProductos = await fetch('https://techstore-api-1-5grr.onrender.com/productos', { headers });
      if (resProductos.ok) {
        const jsonProductos = await resProductos.json();
        if (jsonProductos.success) {
          setProductos(jsonProductos.data);
        }
      }

      // B. Petición de Usuarios Registrados
      const resUsuarios = await fetch('https://techstore-api-1-5grr.onrender.com/api/usuarios', { headers });
      if (resUsuarios.ok) {
        const jsonUsuarios = await resUsuarios.json();
        setUsuarios(jsonUsuarios);
      }

      // C. Petición de Compras
      const resCompras = await fetch('https://techstore-api-1-5grr.onrender.com/api/compra', { headers });
      if (resCompras.ok) {
        const jsonCompras = await resCompras.json();
        setCompras(jsonCompras);
      }
    } catch (error) {
      console.error("Error crítico al descargar datos:", error);
    }
  };

  // Se ejecuta automáticamente al entrar al Dashboard
  useEffect(() => {
    cargarDatosDelBackend();
  }, []);

  // ==========================================
  // 3. FETCH POST (Crear Producto Real)
  // ==========================================
// ==========================================
  // 3. FETCH POST (Crear Producto Real - Corregido)
  // ==========================================
  const manejarCrearProducto = async (e) => {
    e.preventDefault();
    try {
      const tokenJWT = await auth.currentUser.getIdToken();
      
      // CORRECCIÓN: Agregado el '/api/' a la ruta
      const respuesta = await fetch('https://techstore-api-1-5grr.onrender.com/api/productos', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': `Bearer ${tokenJWT}` 
        },
        body: JSON.stringify({ 
          nombre: nombreForm, 
          precio: parseFloat(precioForm), 
          stock: parseInt(stockForm), 
          imagenUrl: imagenUrlForm // CORRECCIÓN: Ahora en camelCase como pidió Julio
        })
      });

      if (respuesta.ok) {
        setNombreForm(''); 
        setPrecioForm(''); 
        setStockForm(''); 
        setImagenUrlForm('');
        cargarDatosDelBackend();
      } else {
        alert("Fallo al guardar en el servidor. Código: " + respuesta.status);
      }
    } catch (error) { 
      console.error("Error de red al crear producto:", error); 
    }
  };

  // ==========================================
  // NUEVO: FETCH DELETE (Eliminar Producto)
  // ==========================================
  const manejarEliminarProducto = async (id) => {
    // Una pequeña confirmación para evitar borrados accidentales
    if (!window.confirm("¿Estás seguro de que deseas eliminar este producto?")) return;

    try {
      const tokenJWT = await auth.currentUser.getIdToken();
      
      const respuesta = await fetch(`https://techstore-api-1-5grr.onrender.com/api/productos/${id}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${tokenJWT}` 
        }
      });

      // Validamos si el servidor responde con 204 (No Content) o 200 (OK)
      if (respuesta.status === 204 || respuesta.ok) {
        // Actualizamos la tabla visualmente filtrando el producto eliminado
        setProductos(productos.filter((producto) => producto.id !== id));
      } else {
        alert("Error al eliminar el producto. Código: " + respuesta.status);
      }
    } catch (error) {
      console.error("Error de red al eliminar producto:", error);
    }
  };

  // ==========================================
  // 4. CERRAR SESIÓN
  // ==========================================
  const manejarCierreSesion = async () => {
    await signOut(auth);
    navigate('/login');
  };

  // ==========================================
  // 5. RENDERIZADO VISUAL (HTML)
  // ==========================================
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Panel Administrativo - TechStore 360</h2>
        <button onClick={manejarCierreSesion} style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Cerrar Sesión
        </button>
      </div>
      <hr style={{ margin: '20px 0' }} />

      {/* Formulario de Alta de Productos */}
      <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '5px', marginBottom: '20px', border: '1px solid #ddd' }}>
        <h3 style={{ marginTop: 0 }}>Agregar Nuevo Producto</h3>
        <form onSubmit={manejarCrearProducto} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Nombre:</label>
            <input type="text" value={nombreForm} onChange={(e) => setNombreForm(e.target.value)} required style={{ padding: '8px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Precio ($):</label>
            <input type="number" step="0.01" value={precioForm} onChange={(e) => setPrecioForm(e.target.value)} required style={{ padding: '8px', width: '100px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Stock:</label>
            <input type="number" value={stockForm} onChange={(e) => setStockForm(e.target.value)} required style={{ padding: '8px', width: '80px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>URL Imagen:</label>
            <input type="url" value={imagenUrlForm} onChange={(e) => setImagenUrlForm(e.target.value)} required style={{ padding: '8px', width: '250px' }} placeholder="http://..." />
          </div>
          <button type="submit" style={{ padding: '9px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', height: 'fit-content' }}>
            Guardar
          </button>
        </form>
      </div>

      {/* Tabla 1: Catálogo (Con opción de Eliminar) */}
      <h3 style={{ color: '#333', borderBottom: '2px solid #007bff', paddingBottom: '5px' }}>Catálogo de Productos</h3>
      <table border="1" cellPadding="12" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginBottom: '30px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4' }}>
            <th>ID</th> 
            <th>Nombre del Producto</th> 
            <th>Precio ($)</th> 
            <th>Stock</th>
            <th>Acciones</th> {/* NUEVA COLUMNA */}
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr key={producto.id}>
              <td>{producto.id}</td> 
              <td>{producto.nombre}</td> 
              <td>{Number(producto.precio).toFixed(2)}</td> 
              <td>{producto.stock}</td>
              {/* NUEVO BOTÓN ELIMINAR */}
              <td>
                <button 
                  onClick={() => manejarEliminarProducto(producto.id)}
                  style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Tabla 2: Usuarios (Mapeo Ajustado a variables de Julio) */}
      <h3 style={{ color: '#333', borderBottom: '2px solid #28a745', paddingBottom: '5px' }}>Usuarios Registrados</h3>
      <table border="1" cellPadding="12" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginBottom: '30px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4' }}>
            <th>ID Firebase</th> <th>Usuario</th> <th>Nombre Completo</th> <th>Rol</th> <th>Fecha Creación</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id}>
              <td><code style={{ backgroundColor: '#eee', padding: '2px 5px', borderRadius: '3px' }}>{usuario.uidFirebase}</code></td> 
              <td>{usuario.nombreUsuario}</td> 
              <td>{usuario.nombreCompleto}</td>
              <td>{usuario.rol}</td>
              <td>{usuario.fechaCreacion}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Tabla 3: Auditoría de Compras (Mapeo Ajustado a variables de Julio) */}
      <h3 style={{ color: '#333', borderBottom: '2px solid #ffc107', paddingBottom: '5px' }}>Auditoría de Compras</h3>
      <table border="1" cellPadding="12" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginBottom: '30px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4' }}>
            <th>ID Compra</th> <th>ID Usuario</th> <th>ID Producto</th> <th>Cant.</th> <th>Total ($)</th> <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {compras.map((compra) => (
            <tr key={compra.id}>
              <td>{compra.id}</td> 
              <td><code style={{ backgroundColor: '#eee', padding: '2px 5px', borderRadius: '3px' }}>{compra.usuarioId}</code></td> 
              <td>{compra.productoId}</td> 
              <td>{compra.cantidad}</td> 
              <td><strong>{Number(compra.total).toFixed(2)}</strong></td>
              <td>{compra.fechaCompra}</td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}