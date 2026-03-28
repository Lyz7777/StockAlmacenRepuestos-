# Almacen Repuestos de Motos

Aplicacion offline para gestion de inventario, ventas y consulta rapida de repuestos.

## Stack
- Backend: Spring Boot 3 + SQLite (`backend`)
- Frontend: React + Ant Design (`frontend`)
- Desktop: Electron + electron-builder (`electron`)

## Cambios implementados
- Nuevos campos en productos: `precio_compra`, `modelos_compatibles`, `unidad`.
- Nuevos campos en ventas: `nombre_cliente`, `telefono_cliente`, `metodo_pago`, `numero_factura`.
- Nuevo modulo backend `inventario_fisico` con endpoints:
  - `POST /api/inventario-fisico/sesion`
  - `POST /api/inventario-fisico/item`
  - `GET /api/inventario-fisico/sesion/{id}/resumen`
- Endpoints adicionales:
  - `GET /api/productos/barcode/{codigo}`
  - `GET /api/productos/search?q=...`
  - `PUT /api/ventas/{id}/anular`
  - `GET /api/reportes/ventas-por-dia`
  - `GET /api/reportes/top-productos`
  - `GET /api/reportes/valor-inventario`
  - `GET /api/health`
- `data.sql` con categorias, proveedores, 20 productos y 10 ventas de muestra.
- Frontend migrado a Ant Design con pantalla principal de consulta rapida.
- Electron inicia backend, espera healthcheck y ejecuta backup automatico cada 24h si hay internet.

## Ejecucion en desarrollo
1. Backend:
   - Compila el JAR con Maven hacia `backend/target/inventario-motos-1.0.0.jar`.
2. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm start`
3. Desktop:
   - En raiz: `npm install`
   - `npm run dev`

## Empaquetado
- `npm run dist`
- Genera instalador Windows NSIS (`.exe`) con `electron-builder`.

## Configuracion backup
Archivo: `electron/config.json`
- `backupPath`: ruta destino de copias (`.db`)
- `backupIntervalHours`: intervalo en horas
- `connectivityHost`: host para verificar conectividad
