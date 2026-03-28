import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

export const productoService = {
  listar: (page = 0, size = 20, sortBy = 'nombre', sortDirection = 'ASC') =>
    api.get(`/productos?page=${page}&size=${size}&sortBy=${sortBy}&sortDirection=${sortDirection}`),
  obtener: (codigoBarras) => api.get(`/productos/${codigoBarras}`),
  buscarBarcode: (codigo) => api.get(`/productos/barcode/${codigo}`),
  buscarAutocomplete: (q) => api.get(`/productos/search?q=${encodeURIComponent(q)}`),
  busquedaGeneral: (texto) => api.get(`/productos/buscar?texto=${encodeURIComponent(texto)}`),
  stockBajo: () => api.get('/productos/stock-bajo'),
  crear: (body) => api.post('/productos', body),
  actualizar: (codigoBarras, body) => api.put(`/productos/${codigoBarras}`, body),
  eliminar: (codigoBarras) => api.delete(`/productos/${codigoBarras}`)
};

export const ventaService = {
  listar: (page = 0, size = 20) => api.get(`/ventas?page=${page}&size=${size}`),
  listarPorRango: (desde, hasta) => api.get(`/ventas?desde=${desde}&hasta=${hasta}`),
  obtener: (id) => api.get(`/ventas/${id}`),
  crear: (body) => api.post('/ventas', body),
  anular: (id) => api.put(`/ventas/${id}/anular`)
};

export const categoriaService = {
  listar: () => api.get('/categorias')
};

export const proveedorService = {
  listar: () => api.get('/proveedores')
};

export const inventarioFisicoService = {
  crearSesion: () => api.post('/inventario-fisico/sesion'),
  registrarItem: (body) => api.post('/inventario-fisico/item', body),
  resumenSesion: (id) => api.get(`/inventario-fisico/sesion/${id}/resumen`)
};

export const reporteService = {
  dashboard: () => api.get('/reportes/dashboard'),
  ventasPorDia: (desde, hasta) => api.get(`/reportes/ventas-por-dia?desde=${desde}&hasta=${hasta}`),
  topProductos: (desde, hasta) => api.get(`/reportes/top-productos?desde=${desde}&hasta=${hasta}`),
  valorInventario: () => api.get('/reportes/valor-inventario')
};

export const healthService = {
  check: () => api.get('/health')
};

export default api;
