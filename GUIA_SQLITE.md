# Guía de SQLite para el Sistema de Inventario

## ✅ ¡No necesitas instalar nada!

SQLite es una base de datos embebida. El archivo de base de datos se crea automáticamente cuando inicias el backend.

---

## 🚀 Cómo ejecutar el sistema

### Terminal 1 - Backend:
```cmd
cd D:\Almacen\backend
mvn spring-boot:run
```

Espera hasta ver:
```
Started InventarioMotosApplication in X.XX seconds
```

**¡Listo!** El archivo `inventario_motos.db` se creará automáticamente en `D:\Almacen\backend\`

### Terminal 2 - Frontend:
```cmd
cd D:\Almacen\frontend
npm install
npm start
```

---

## ✅ Verificar que todo funciona

### 1. Verificar Backend:
Abre en el navegador: http://localhost:8080/swagger-ui.html

### 2. Verificar Frontend:
Abre en el navegador: http://localhost:3000

---

## 💾 Migrar a otro PC

Para mover el sistema a otro computador:

1. Copia toda la carpeta `D:\Almacen`
2. Asegúrate de incluir el archivo `inventario_motos.db` (está en `backend/`)
3. En el nuevo PC solo necesitas tener instalado:
   - Java 17+
   - Node.js 18+
   - Maven

¡Eso es todo! No hay que instalar ni configurar base de datos.

---

## 🔧 Ver datos de la base de datos (Opcional)

Si quieres ver/editar los datos directamente, puedes usar:

### Opción 1: DB Browser for SQLite (Recomendado)
1. Descarga de: https://sqlitebrowser.org/dl/
2. Abre el archivo `D:\Almacen\backend\inventario_motos.db`
3. Podrás ver todas las tablas y datos

### Opción 2: Extensión de VS Code
1. Instala la extensión "SQLite" o "SQLite Viewer"
2. Abre el archivo `.db` directamente

---

## 🗄️ Estructura de la Base de Datos

Las tablas se crean automáticamente:
- `categorias` - Categorías de productos
- `proveedores` - Proveedores
- `productos` - Inventario de productos
- `ventas` - Registro de ventas
- `detalle_ventas` - Detalles de cada venta
- `movimientos_inventario` - Historial de movimientos
- `ordenes_compra` - Órdenes de compra
- `detalle_ordenes_compra` - Detalles de órdenes

---

## 🔥 Comandos Útiles

```cmd
# Limpiar y recompilar el backend
cd D:\Almacen\backend
mvn clean install

# Ejecutar el backend
mvn spring-boot:run

# Si quieres empezar con base de datos limpia
# Simplemente elimina el archivo inventario_motos.db
del inventario_motos.db
```

---

## 🐛 Solución de Problemas

### Error: "Database is locked"
- Cierra cualquier programa que tenga abierto el archivo `.db`
- Reinicia el backend

### Error: "No suitable driver"
- Ejecuta `mvn clean install` para descargar las dependencias

### Quiero empezar de cero
- Detén el backend
- Elimina `inventario_motos.db`
- Vuelve a iniciar el backend

---

## 📊 Backup de la base de datos

Para hacer backup, simplemente copia el archivo:
```cmd
copy D:\Almacen\backend\inventario_motos.db D:\Almacen\backup\inventario_motos_backup.db
```

Para restaurar, copia el backup de vuelta:
```cmd
copy D:\Almacen\backup\inventario_motos_backup.db D:\Almacen\backend\inventario_motos.db
```

