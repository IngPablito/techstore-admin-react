class ApiService {
  constructor(baseUrl = 'https://techstore-api-1-5grr.onrender.com') {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  async request(path, options = {}) {
    const url = `${this.baseUrl}${path}`;
    const headers = Object.assign({}, options.headers || {});

    if (options.body && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const res = await fetch(url, Object.assign({}, options, { headers }));

    if (!res.ok) {
      const text = await res.text();
      let message = text || res.statusText || 'Request failed';
      try {
        const json = JSON.parse(text || '{}');
        message = json.message || json.error || message;
      } catch {
        // ignore
      }
      const error = new Error(message);
      error.status = res.status;
      throw error;
    }

    const text = await res.text();
    if (!text) return null;
    try {
      const json = JSON.parse(text);
      return json.data !== undefined ? json.data : json;
    } catch {
      return text;
    }
  }

  // Productos
  getProductos() {
    return this.request('/productos');
  }

  createProducto(payload) {
    return this.request('/productos', { method: 'POST', body: JSON.stringify(payload) });
  }

  updateProducto(id, payload) {
    return this.request(`/productos/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  }

  deleteProducto(id) {
    return this.request(`/productos/${id}`, { method: 'DELETE' });
  }

  // Usuarios
  getUsuarios() {
    return this.request('/usuarios');
  }

  createUsuario(payload) {
    return this.request('/usuarios', { method: 'POST', body: JSON.stringify(payload) });
  }

  updateUsuario(id, payload) {
    return this.request(`/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  }

  deleteUsuario(id) {
    return this.request(`/usuarios/${id}`, { method: 'DELETE' });
  }

  // Compras
  getCompras() {
    return this.request('/compras');
  }

  // Validación de cédula (10 dígitos Ecuador)
  validarCedula(cedula) {
    const limpia = cedula.replace(/\D/g, '');
    return limpia.length === 10 && /^\d{10}$/.test(limpia);
  }

  // Enmascarar cédula: 18******32
  enmascararCedula(cedula) {
    if (!cedula) return '';
    const limpia = cedula.replace(/\D/g, '');
    if (limpia.length !== 10) return cedula;
    return `${limpia.slice(0, 2)}${'*'.repeat(6)}${limpia.slice(8)}`;
  }
}

const apiService = new ApiService();
export default apiService;
