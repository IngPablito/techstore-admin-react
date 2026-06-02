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
      } catch (e) {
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
    } catch (e) {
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

  deleteProducto(id) {
    return this.request(`/productos/${id}`, { method: 'DELETE' });
  }

  // Usuarios
  getUsuarios() {
    return this.request('/usuarios');
  }

  // Compras
  getCompras() {
    return this.request('/compras');
  }
}

const apiService = new ApiService();
export default apiService;
