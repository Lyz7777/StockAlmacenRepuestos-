# Motorcycle Parts Inventory 🏍️

Offline desktop app for a motorcycle-parts store: inventory, sales and quick part lookup, with no internet connection required.

> 🇪🇸 [Versión en español](README.es.md)

> **Problem:** small parts stores track stock on paper or spreadsheets, can't find parts quickly and lose sales history. This app runs on a single Windows PC, works offline and backs itself up automatically.


## Features

- **Products**: purchase/sale price, compatible models, unit, category and supplier
- **Quick lookup**: search by name or **barcode** (`GET /api/productos/barcode/{code}`)
- **Sales**: customer data, payment method, invoice number, **void a sale** (`PUT /api/ventas/{id}/anular`)
- **Physical inventory counts**: open a count session, scan items, get a discrepancy summary
- **Reports**: sales per day, top products, total inventory value
- **Desktop packaging**: Electron starts the backend, waits for `/api/health`, then opens the UI
- **Automatic backups**: copies the SQLite database every 24 h when a connection is available

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3, Spring Data JPA, SQLite |
| Frontend | React, Ant Design |
| Desktop | Electron, electron-builder (NSIS installer) |

## Architecture

```
electron/   → main process: starts backend JAR, health check, backup scheduler
frontend/   → React + Ant Design SPA (talks to the API on localhost)
backend/    → Spring Boot REST API + SQLite (data.sql seeds sample data)
```

## Getting started

**Prerequisites:** JDK 17, Maven, Node.js 18+

```bash
# 1. Backend
cd backend && mvn package        # → target/inventario-motos-1.0.0.jar

# 2. Frontend (dev)
cd ../frontend && npm install && npm start

# 3. Desktop app (dev)
cd .. && npm install && npm run dev
```

Build the Windows installer with `npm run dist`.

Backup settings live in `electron/config.json` (`backupPath`, `backupIntervalHours`, `connectivityHost`).

## API overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/productos/search?q=` | Search products |
| GET | `/api/productos/barcode/{code}` | Find by barcode |
| PUT | `/api/ventas/{id}/anular` | Void a sale |
| POST | `/api/inventario-fisico/sesion` | Start a stock count |
| GET | `/api/reportes/top-productos` | Best-selling products |
| GET | `/api/health` | Health check |

## Roadmap

- [ ] Unit tests for services (JUnit 5 + Mockito)
- [ ] CI with GitHub Actions (build + tests)
- [ ] English UI option

## Author

**Liz Castiblanco**: [GitHub](https://github.com/Lyz7777) · [LinkedIn](https://www.linkedin.com/in/lyz-castiblanco-2a7834338)
