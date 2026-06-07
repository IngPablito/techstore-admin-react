import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import apiService from '../services/ApiService';
import { toast, ToastContainer } from 'react-toastify';
import ProductModal from '../components/ProductModal';
import UserModal from '../components/UserModal';
import ConfirmModal from '../components/ConfirmModal';
import Table from '../components/ui/Table';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FiGlobe } from 'react-icons/fi';

// Diccionario i18n
const i18n = {
  es: {
    title: 'TechStore 360 — Panel Administrativo',
    refresh: 'Actualizar',
    logout: 'Cerrar sesión',
    view_data: 'Gestión de Datos',
    view_analytics: 'Analíticas',
    language: 'Idioma',
    products: 'Catálogo de Productos',
    new_product: 'Nuevo Producto',
    search_product: 'Buscar por nombre',
    users: 'Usuarios Registrados',
    new_user: 'Nuevo Usuario',
    search_user: 'Buscar por cédula',
    audit: 'Auditoría de Compras',
    search_audit: 'Buscar por ID Compra',
    id: 'ID',
    name: 'Nombre',
    price: 'Precio',
    stock: 'Stock',
    actions: 'Acciones',
    username: 'Usuario',
    billing_email: 'Email Facturación',
    fullname: 'Nombre Completo',
    cedula: 'Cédula',
    role: 'Rol',
    phone: 'Teléfono',
    edit: 'Editar',
    delete: 'Eliminar',
    purchase_id: 'ID Compra',
    user_id: 'Usuario',
    product_id: 'Producto',
    quantity: 'Cant.',
    total: 'Total',
    delete_product_title: 'Eliminar Producto',
    delete_product_confirm: 'Confirmar eliminación del producto.',
    delete_user_title: 'Eliminar Usuario',
    delete_user_confirm: 'Confirmar eliminación del usuario.',
    operation_success: 'Operación realizada con éxito',
    error_loading: 'Error técnico: No se pudieron cargar los datos.',
    error_auth: 'Error técnico: No se pudo autenticar correctamente.',
    error_save_product: 'Error técnico: No se pudo guardar el producto.',
    error_delete_product: 'Error técnico: No se pudo eliminar el producto.',
    error_save_user: 'Error técnico: No se pudo guardar el usuario.',
    error_delete_user: 'Error técnico: No se pudo eliminar el usuario.',
    kpi_total_sales: 'Total Ventas',
    kpi_total_clients: 'Total Clientes',
    kpi_total_products: 'Total Productos',
    analytics_stock: 'Stock de Productos',
    analytics_sales_distribution: 'Distribución de Ventas por Producto',
  },
  en: {
    title: 'TechStore 360 — Admin Panel',
    refresh: 'Refresh',
    logout: 'Sign Out',
    view_data: 'Data Management',
    view_analytics: 'Analytics',
    language: 'Language',
    products: 'Product Catalog',
    new_product: 'New Product',
    search_product: 'Search by name',
    users: 'Registered Users',
    new_user: 'New User',
    search_user: 'Search by cedula',
    audit: 'Purchase Audit',
    search_audit: 'Search by Purchase ID',
    id: 'ID',
    name: 'Name',
    price: 'Price',
    stock: 'Stock',
    actions: 'Actions',
    username: 'Username',
    billing_email: 'Billing Email',
    fullname: 'Full Name',
    cedula: 'Cedula',
    role: 'Role',
    phone: 'Phone',
    edit: 'Edit',
    delete: 'Delete',
    purchase_id: 'Purchase ID',
    user_id: 'User',
    product_id: 'Product',
    quantity: 'Qty',
    total: 'Total',
    delete_product_title: 'Delete Product',
    delete_product_confirm: 'Confirm product deletion.',
    delete_user_title: 'Delete User',
    delete_user_confirm: 'Confirm user deletion.',
    operation_success: 'Operation completed successfully',
    error_loading: 'Technical error: Could not load data.',
    error_auth: 'Technical error: Could not authenticate properly.',
    error_save_product: 'Technical error: Could not save product.',
    error_delete_product: 'Technical error: Could not delete product.',
    error_save_user: 'Technical error: Could not save user.',
    error_delete_user: 'Technical error: Could not delete user.',
    kpi_total_sales: 'Total Sales',
    kpi_total_clients: 'Total Clients',
    kpi_total_products: 'Total Products',
    analytics_stock: 'Product Stock',
    analytics_sales_distribution: 'Sales Distribution by Product',
  },
};

// Componente KPI Card
function KpiCard({ label, value, icon = '📊' }) {
  return (
    <div className="card bg-muted-panel text-muted-primary border-0 shadow-lg rounded-3">
      <div className="card-body text-center">
        <div className="fs-1 mb-2">{icon}</div>
        <p className="text-muted-light mb-1">{label}</p>
        <h3 className="mb-0">{value}</h3>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [lang, setLang] = useState('es');
  const t = i18n[lang];
  const [activeView, setActiveView] = useState('data'); // 'data' o 'analytics'

  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [compras, setCompras] = useState([]);

  // Estados de búsqueda
  const [productSearchName, setProductSearchName] = useState('');
  const [usersSearchCedula, setUsersSearchCedula] = useState('');
  const [comprasSearchId, setComprasSearchId] = useState('');

  // Estados de modales de producto
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Estados de modales de usuario
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Estados de modal de confirmación
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({ title: '', message: '', onConfirm: () => {} });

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
      toast.error(t.error_loading);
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
          toast.error(t.error_auth);
        }
      } else {
        navigate('/login');
      }
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Producto handlers
  const handleOpenNewProduct = () => {
    setEditingProduct(null);
    setShowProductModal(true);
  };

  const handleEditProduct = (p) => {
    setEditingProduct(p);
    setShowProductModal(true);
  };

  const handleSaveProduct = async (payload) => {
    try {
      if (editingProduct && editingProduct.id) {
        await apiService.updateProducto(editingProduct.id, payload);
      } else {
        await apiService.createProducto(payload);
      }
      setShowProductModal(false);
      toast.success(t.operation_success);
      await cargarDatos();
    } catch (err) {
      console.error('Producto save error:', err);
      toast.error(t.error_save_product + ' ' + (err.message || ''));
    }
  };

  const handleDeleteProduct = (id) => {
    setConfirmConfig({
      title: t.delete_product_title,
      message: t.delete_product_confirm,
      onConfirm: async () => {
        try {
          await apiService.deleteProducto(id);
          toast.success(t.operation_success);
          await cargarDatos();
        } catch (err) {
          console.error('Eliminar producto error:', err);
          toast.error(t.error_delete_product + ' ' + (err.message || ''));
        }
      },
    });
    setShowConfirmModal(true);
  };

  // Usuario handlers
  const handleOpenNewUser = () => {
    setEditingUser(null);
    setShowUserModal(true);
  };

  const handleEditUser = (u) => {
    setEditingUser(u);
    setShowUserModal(true);
  };

  const handleSaveUser = async (payload) => {
    try {
      if (editingUser && editingUser.id) {
        await apiService.updateUsuario(editingUser.id, payload);
      } else {
        await apiService.createUsuario(payload);
      }
      setShowUserModal(false);
      toast.success(t.operation_success);
      await cargarDatos();
    } catch (err) {
      console.error('Usuario save error:', err);
      toast.error(t.error_save_user + ' ' + (err.message || ''));
    }
  };

  const handleDeleteUser = (id) => {
    setConfirmConfig({
      title: t.delete_user_title,
      message: t.delete_user_confirm,
      onConfirm: async () => {
        try {
          await apiService.deleteUsuario(id);
          toast.success(t.operation_success);
          await cargarDatos();
        } catch (err) {
          console.error('Eliminar usuario error:', err);
          toast.error(t.error_delete_user + ' ' + (err.message || ''));
        }
      },
    });
    setShowConfirmModal(true);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/login');
  };

  // Filtrar datos
  const filteredProductos = productSearchName
    ? productos.filter(p => p.nombre.toLowerCase().includes(productSearchName.toLowerCase()))
    : productos;

  const filteredUsuarios = usersSearchCedula
    ? usuarios.filter(u => (u.cedula || '').includes(usersSearchCedula))
    : usuarios;

  const filteredCompras = comprasSearchId
    ? compras.filter(c => String(c.compra_id) === String(comprasSearchId))
    : compras;

  // Datos cruzados para compras (mapear usuario_id y producto_id a nombres)
  const comprasConDatos = filteredCompras.map(c => {
    const usuario = usuarios.find(u => u.id === c.usuario_id);
    const producto = productos.find(p => p.id === c.producto_id);
    return {
      ...c,
      nombreUsuario: usuario?.nombre_completo || 'Desconocido',
      nombreProducto: producto?.nombre || 'Desconocido',
    };
  });

  // KPIs
  const totalVentas = compras.reduce((sum, c) => sum + (Number(c.total) || 0), 0);
  const totalClientes = new Set(compras.map(c => c.usuario_id)).size;
  const totalProductos = productos.length;

  // Datos para gráficos
  const stockData = productos.map(p => ({
    nombre: p.nombre.substring(0, 15),
    stock: p.stock,
  }));

  const salesByProduct = compras.reduce((acc, c) => {
    const existing = acc.find(item => item.producto_id === c.producto_id);
    if (existing) {
      existing.cantidad += c.cantidad;
      existing.total += Number(c.total);
    } else {
      const producto = productos.find(p => p.id === c.producto_id);
      acc.push({
        producto_id: c.producto_id,
        nombre: producto?.nombre.substring(0, 15) || 'Desconocido',
        cantidad: c.cantidad,
        total: Number(c.total),
      });
    }
    return acc;
  }, []);

  const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'];

  return (
    <div className="min-vh-100 bg-muted-dark text-muted-primary">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-muted-dark border-bottom border-muted">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <span className="navbar-brand mb-0 h1">{t.title}</span>
          <div className="d-flex gap-2 align-items-center">
            {/* Language Toggle Button */}
            <div className="btn-group" role="group">
              <button
                type="button"
                className={`btn btn-sm ${lang === 'es' ? 'btn-muted-primary' : 'btn-outline-secondary'}`}
                onClick={() => setLang('es')}
                title="Español"
              >
                <FiGlobe className="me-1" size={16} style={{ display: 'inline' }} />
                <span className="d-none d-sm-inline">Español</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm ${lang === 'en' ? 'btn-muted-primary' : 'btn-outline-secondary'}`}
                onClick={() => setLang('en')}
                title="English"
              >
                <FiGlobe className="me-1" size={16} style={{ display: 'inline' }} />
                <span className="d-none d-sm-inline">English</span>
              </button>
            </div>
            <button className="btn btn-muted-primary btn-sm" onClick={cargarDatos}>{t.refresh}</button>
            <button className="btn btn-outline-danger btn-sm" onClick={handleSignOut}>{t.logout}</button>
          </div>
        </div>
      </nav>

      {/* Tabs para cambiar entre vistas */}
      <div className="container-fluid px-4 mt-4">
        <ul className="nav nav-pills mb-4" role="tablist">
          <li className="nav-item">
            <button
              className={`nav-link ${activeView === 'data' ? 'active bg-muted-info' : 'bg-muted-panel text-muted-light'}`}
              onClick={() => setActiveView('data')}
            >
              {t.view_data}
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeView === 'analytics' ? 'active bg-muted-info' : 'bg-muted-panel text-muted-light'}`}
              onClick={() => setActiveView('analytics')}
            >
              {t.view_analytics}
            </button>
          </li>
        </ul>
      </div>

      <main className="container-fluid px-4 pb-5">
        {/* VISTA 1: GESTIÓN DE DATOS */}
        {activeView === 'data' && (
          <div className="row g-4 g-lg-5">
            <div className="col-12 col-lg-6">
              <div className="card bg-muted-panel text-muted-primary border-0 shadow-lg rounded-3">
                <div className="card-body d-flex flex-column h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="card-title mb-0">{t.products}</h5>
                    <button className="btn btn-sm btn-muted-success shadow-sm rounded-pill" onClick={handleOpenNewProduct}>{t.new_product}</button>
                  </div>
                  <div className="mb-3">
                    <input
                      className="form-control form-control-dark w-100"
                      placeholder={t.search_product}
                      value={productSearchName}
                      onChange={(e) => setProductSearchName(e.target.value)}
                    />
                  </div>
                  <Table
                    columns={[
                      { key: 'nombre', label: t.name },
                      { key: 'precio', label: t.price },
                      { key: 'stock', label: t.stock },
                      { key: 'acciones', label: t.actions },
                    ]}
                    data={filteredProductos}
                    dark
                    renderRow={(p) => (
                      <tr key={p.id}>
                        <td className="align-middle">{p.nombre}</td>
                        <td className="align-middle">${Number(p.precio).toFixed(2)}</td>
                        <td className="align-middle">{p.stock}</td>
                        <td className="align-middle">
                          <div className="btn-group" role="group">
                            <button className="btn btn-outline-muted-info btn-sm" onClick={() => handleEditProduct(p)}>{t.edit}</button>
                            <button className="btn btn-outline-muted-danger btn-sm" onClick={() => handleDeleteProduct(p.id)}>{t.delete}</button>
                          </div>
                        </td>
                      </tr>
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="card bg-muted-panel text-muted-primary border-0 shadow-lg rounded-3 mb-4">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="card-title mb-0">{t.users}</h5>
                    <button className="btn btn-sm btn-muted-success shadow-sm rounded-pill" onClick={handleOpenNewUser}>{t.new_user}</button>
                  </div>
                  <div className="mb-3">
                    <input
                      className="form-control form-control-dark w-100"
                      placeholder={t.search_user}
                      value={usersSearchCedula}
                      onChange={(e) => setUsersSearchCedula(e.target.value)}
                    />
                  </div>
                  <Table
                    columns={[
                      { key: 'usuario', label: t.username },
                      { key: 'nombre_completo', label: t.fullname },
                      { key: 'cedula', label: t.cedula },
                      { key: 'email', label: t.billing_email },
                      { key: 'telefono', label: t.phone },
                      { key: 'acciones', label: t.actions },
                    ]}
                    data={filteredUsuarios}
                    dark
                    tableClassName="table-sm fs-6"
                    renderRow={(u) => (
                      <tr key={u.id}>
                        <td className="align-middle text-truncate" style={{ maxWidth: '120px' }}>{u.usuario}</td>
                        <td className="align-middle" style={{ whiteSpace: 'normal', wordWrap: 'break-word', minWidth: '120px' }}>{u.nombre_completo}</td>
                        <td className="align-middle">{apiService.enmascararCedula(u.cedula)}</td>
                        <td className="align-middle" style={{ whiteSpace: 'normal', wordWrap: 'break-word', minWidth: '150px' }}>{apiService.enmascararEmail(u.email)}</td>
                        <td className="align-middle" style={{ whiteSpace: 'nowrap' }}>{apiService.formatTelefonoCensurado(u.telefono) || '—'}</td>
                        <td className="align-middle">
                          <div className="btn-group" role="group">
                            <button className="btn btn-outline-muted-info btn-sm" onClick={() => handleEditUser(u)}>{t.edit}</button>
                            <button className="btn btn-outline-muted-danger btn-sm" onClick={() => handleDeleteUser(u.id)}>{t.delete}</button>
                          </div>
                        </td>
                      </tr>
                    )}
                  />
                </div>
              </div>

              <div className="card bg-muted-panel text-muted-primary border-0 shadow-lg rounded-3">
                <div className="card-body">
                  <h5 className="card-title mb-3">{t.audit}</h5>
                  <div className="mb-3">
                    <input
                      className="form-control form-control-dark w-100"
                      placeholder={t.search_audit}
                      value={comprasSearchId}
                      onChange={(e) => setComprasSearchId(e.target.value)}
                    />
                  </div>
                  <Table
                    columns={[
                      { key: 'compra_id', label: t.purchase_id },
                      { key: 'nombreUsuario', label: t.user_id },
                      { key: 'nombreProducto', label: t.product_id },
                      { key: 'cantidad', label: t.quantity },
                      { key: 'total', label: t.total },
                    ]}
                    data={comprasConDatos}
                    dark
                    tableClassName="table-sm fs-6"
                    renderRow={(c) => (
                      <tr key={c.compra_id}>
                        <td className="align-middle">{c.compra_id}</td>
                        <td className="align-middle text-truncate" style={{ maxWidth: '100px' }}>{c.nombreUsuario}</td>
                        <td className="align-middle text-truncate" style={{ maxWidth: '100px' }}>{c.nombreProducto}</td>
                        <td className="align-middle">{c.cantidad}</td>
                        <td className="align-middle">${Number(c.total).toFixed(2)}</td>
                      </tr>
                    )}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VISTA 2: ANALÍTICAS */}
        {activeView === 'analytics' && (
          <div>
            {/* KPIs */}
            <div className="row g-4 mb-5">
              <div className="col-12 col-md-4">
                <KpiCard label={t.kpi_total_sales} value={`$${totalVentas.toFixed(2)}`} icon="💰" />
              </div>
              <div className="col-12 col-md-4">
                <KpiCard label={t.kpi_total_clients} value={totalClientes} icon="👥" />
              </div>
              <div className="col-12 col-md-4">
                <KpiCard label={t.kpi_total_products} value={totalProductos} icon="📦" />
              </div>
            </div>

            {/* Gráficos */}
            <div className="row g-4">
              {/* Gráfico de Barras - Stock */}
              <div className="col-12 col-lg-6">
                <div className="card bg-muted-panel text-muted-primary border-0 shadow-lg rounded-3">
                  <div className="card-body">
                    <h5 className="card-title mb-4">{t.analytics_stock}</h5>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={stockData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                        <XAxis dataKey="nombre" stroke="#999" />
                        <YAxis stroke="#999" />
                        <Tooltip contentStyle={{ backgroundColor: '#222', border: 'none' }} />
                        <Legend />
                        <Bar dataKey="stock" fill="#6366f1" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Gráfico de Pastel - Distribución de Ventas */}
              <div className="col-12 col-lg-6">
                <div className="card bg-muted-panel text-muted-primary border-0 shadow-lg rounded-3">
                  <div className="card-body">
                    <h5 className="card-title mb-4">{t.analytics_sales_distribution}</h5>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={salesByProduct}
                          dataKey="cantidad"
                          nameKey="nombre"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label
                        >
                          {salesByProduct.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#222', border: 'none' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <ProductModal show={showProductModal} onHide={() => setShowProductModal(false)} onSave={handleSaveProduct} initial={editingProduct} />
      <UserModal show={showUserModal} onHide={() => setShowUserModal(false)} onSave={handleSaveUser} initial={editingUser} existingUsers={usuarios} />
      <ConfirmModal show={showConfirmModal} onHide={() => setShowConfirmModal(false)} {...confirmConfig} />

      <ToastContainer position="bottom-right" theme="dark" />
    </div>
  );
}