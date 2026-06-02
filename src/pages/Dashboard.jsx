import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import apiService from '../services/ApiService';
import { toast } from 'react-toastify';
import ProductForm from '../components/ProductForm';
import Table from '../components/ui/Table';

export default function Dashboard() {
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [compras, setCompras] = useState([]);

  const cargarDatos = async () => {
    try {
      const [p, u, c] = await Promise.all([
        apiService.getProductos(),
        apiService.getUsuarios(),
        apiService.getCompras(),
      ]);
      setProductos(p || []);
      setUsuarios(u || []);
      setCompras(c || []);
    } catch (err) {
      console.error('Error cargando datos:', err);
      toast.error('Error: No se pudieron cargar los datos.');
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();
          apiService.setToken(token);
          await cargarDatos();
        } catch (err) {
          console.error('Auth token error:', err);
          toast.error('Error: No se pudo autenticar correctamente.');
        }
      } else {
        navigate('/login');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleCreateProducto = async (payload) => {
    try {
      await apiService.createProducto(payload);
      toast.success('Operación realizada con éxito');
      await cargarDatos();
    } catch (err) {
      console.error('Crear producto error:', err);
      toast.error('Error: ' + (err.message || 'No se pudo crear el producto.'));
    }
  };

  const handleDeleteProducto = async (id) => {
    if (!window.confirm('Confirmar eliminación del producto.')) return;
    try {
      await apiService.deleteProducto(id);
      toast.success('Operación realizada con éxito');
      await cargarDatos();
    } catch (err) {
      console.error('Eliminar producto error:', err);
      toast.error('Error: ' + (err.message || 'No se pudo eliminar el producto.'));
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-vh-100 bg-dark text-light">
      <nav className="navbar navbar-dark bg-dark border-bottom border-secondary">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">TechStore 360 — Panel Administrativo</span>
          <div>
            <button className="btn btn-primary me-2" onClick={cargarDatos}>Actualizar</button>
            <button className="btn btn-outline-light" onClick={handleSignOut}>Cerrar sesión</button>
          </div>
        </div>
      </nav>

      <main className="container-fluid mt-5">
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="card bg-dark text-light shadow-lg rounded-3 mb-4">
              <div className="card-body">
                <h5 className="card-title">Agregar Nuevo Producto</h5>
                <ProductForm onCreate={handleCreateProducto} />
              </div>
            </div>
            <div className="card bg-dark text-light shadow-lg rounded-3">
              <div className="card-body">
                <h5 className="card-title">Catálogo de Productos</h5>
                <Table
                  columns={[
                    { key: 'id', label: 'ID' },
                    { key: 'nombre', label: 'Nombre' },
                    { key: 'precio', label: 'Precio' },
                    { key: 'stock', label: 'Stock' },
                    { key: 'acciones', label: 'Acciones' },
                  ]}
                  data={productos}
                  dark
                  renderRow={(p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.nombre}</td>
                      <td>{Number(p.precio).toFixed(2)}</td>
                      <td>{p.stock}</td>
                      <td>
                        <button className="btn btn-outline-light btn-sm" onClick={() => handleDeleteProducto(p.id)}>Eliminar</button>
                      </td>
                    </tr>
                  )}
                />
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="card bg-dark text-light shadow-lg rounded-3 mb-4">
              <div className="card-body">
                <h5 className="card-title">Usuarios Registrados</h5>
                <Table
                  columns={[
                    { key: 'id', label: 'ID' },
                    { key: 'usuario', label: 'Email' },
                    { key: 'nombre_completo', label: 'Nombre Completo' },
                    { key: 'rol', label: 'Rol' },
                  ]}
                  data={usuarios}
                  dark
                  renderRow={(u) => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.usuario}</td>
                      <td>{u.nombre_completo}</td>
                      <td>{u.rol}</td>
                    </tr>
                  )}
                />
              </div>
            </div>

            <div className="card bg-dark text-light shadow-lg rounded-3">
              <div className="card-body">
                <h5 className="card-title">Auditoría de Compras</h5>
                <Table
                  columns={[
                    { key: 'compra_id', label: 'ID Compra' },
                    { key: 'usuario_id', label: 'ID Usuario' },
                    { key: 'producto_id', label: 'ID Producto' },
                    { key: 'cantidad', label: 'Cant.' },
                    { key: 'total', label: 'Total' },
                  ]}
                  data={compras}
                  dark
                  renderRow={(c) => (
                    <tr key={c.compra_id}>
                      <td>{c.compra_id}</td>
                      <td>{c.usuario_id}</td>
                      <td>{c.producto_id}</td>
                      <td>{c.cantidad}</td>
                      <td>{Number(c.total).toFixed(2)}</td>
                    </tr>
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}