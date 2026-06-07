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

  // Validación de cédula ecuatoriana — Algoritmo Módulo 10
  validarCedula(cedula) {
    const limpia = cedula.replace(/\D/g, '');
    if (limpia.length !== 10) return false;

    const provincia = parseInt(limpia.substring(0, 2), 10);
    if (provincia < 1 || provincia > 24) return false;

    const tercerDigito = parseInt(limpia[2], 10);
    if (tercerDigito > 5) return false;

    const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    let suma = 0;

    for (let i = 0; i < 9; i++) {
      let valor = parseInt(limpia[i], 10) * coeficientes[i];
      if (valor >= 10) valor -= 9;
      suma += valor;
    }

    const digitoVerificador = parseInt(limpia[9], 10);
    const residuo = suma % 10;
    const resultado = residuo === 0 ? 0 : 10 - residuo;

    return resultado === digitoVerificador;
  }

  // Enmascarar cédula: 18******32
  enmascararCedula(cedula) {
    if (!cedula) return '';
    const limpia = cedula.replace(/\D/g, '');
    if (limpia.length !== 10) return cedula;
    return `${limpia.slice(0, 2)}${'*'.repeat(6)}${limpia.slice(8)}`;
  }

  // Enmascarar email: se***@gmail.com
  enmascararEmail(email) {
    if (!email) return '';
    const partes = email.split('@');
    if (partes.length !== 2) return email;
    const local = partes[0];
    const dominio = partes[1];
    if (local.length <= 2) {
      return `${local[0]}***@${dominio}`;
    }
    return `${local.slice(0, 2)}***@${dominio}`;
  }

  // Formatear teléfono censurado para tabla: +593962649823 → +593 *****9823
  formatTelefonoCensurado(telefono) {
    if (!telefono) return '';
    const sinPrefijo = telefono.replace(/^\+593/, '');
    if (sinPrefijo.length <= 4) return `+593 ${sinPrefijo}`;
    const censurado = '*'.repeat(sinPrefijo.length - 4) + sinPrefijo.slice(-4);
    return `+593 ${censurado}`;
  }

  // Censurar teléfono para input del modal (solo últimos 2 dígitos visibles)
  censurarTelefono(telefono) {
    if (!telefono) return '';
    const sinPrefijo = telefono.replace(/^\+593/, '');
    if (sinPrefijo.length <= 2) return `+593${sinPrefijo}`;
    return `+593${'*'.repeat(sinPrefijo.length - 2)}${sinPrefijo.slice(-2)}`;
  }
}

const apiService = new ApiService();
export default apiService;
