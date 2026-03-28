-- Categorias predefinidas
INSERT OR IGNORE INTO categorias (id, nombre, descripcion, activo) VALUES
(1, 'Aceites y lubricantes', 'Lubricantes y aceites para motor y transmision', 1),
(2, 'Llantas y neumaticos', 'Llantas y neumaticos para diferentes referencias', 1),
(3, 'Frenos (pastillas/bandas/cables)', 'Elementos del sistema de frenado', 1),
(4, 'Transmision (cadenas/piñones/corona)', 'Kit de arrastre y componentes', 1),
(5, 'Suspension (amortiguadores/resortes)', 'Partes de suspension y amortiguacion', 1),
(6, 'Filtros (aire/aceite/combustible)', 'Filtros para mantenimiento', 1),
(7, 'Electrico (bujias/baterias/luces/reguladores)', 'Sistema electrico de la moto', 1),
(8, 'Rodamientos y balineras', 'Rodamientos para ruedas y direccion', 1),
(9, 'Carburacion (carburadores/jets/filtros)', 'Partes de carburador y alimentacion', 1),
(10, 'Motor (pistones/segmentos/valvulas)', 'Partes internas de motor', 1),
(11, 'Carroceria (guardabarros/plasticos/espejos)', 'Partes externas de carroceria', 1),
(12, 'Pedales y manubrios (pedal crank/manilares/puños)', 'Controles y manubrio', 1),
(13, 'Parales y accesorios', 'Soportes, sliders y accesorios', 1),
(14, 'Herramientas', 'Herramienta para taller y usuario', 1),
(15, 'Otros repuestos', 'Repuestos varios', 1);

-- Proveedores de ejemplo
INSERT OR IGNORE INTO proveedores (id, nombre, ruc, direccion, telefono, email, contacto_principal, productos_suministra, activo) VALUES
(1, 'MotoPartes Andinas SAS', '901234567-1', 'Calle 13 #45-20, Bogota', '3205551001', 'ventas@motopartesandinas.co', 'Laura Gomez', 'Aceites, filtros, bujias, pastillas', 1),
(2, 'Importadora Ruta 2R', '900987654-3', 'Cra 50 #22-10, Medellin', '3104447788', 'comercial@ruta2r.co', 'Andres Herrera', 'Llantas, kits de transmision, rodamientos', 1),
(3, 'Repuestos del Valle Moto', '901112223-5', 'Av Roosevelt #33-18, Cali', '3152223344', 'pedidos@repuestosvallemoto.com', 'Diana Pardo', 'Carburadores, motor, carroceria', 1);

-- Productos de ejemplo
INSERT OR IGNORE INTO productos (
  codigo_barras, codigo_interno, nombre, descripcion, marca, modelo_compatible, modelos_compatibles,
  categoria_id, precio_compra, precio_venta, unidad, stock_actual, stock_minimo, proveedor_id,
  fecha_ingreso, ubicacion, imagen_url, activo, fecha_creacion
) VALUES
('770100000001', 'PRD-ACE-001', 'Aceite 4T 20W50 1L', 'Aceite mineral para moto 4 tiempos', 'Motul', 'AKT 125', 'AKT 125,Pulsar 135,Yamaha YBR 125', 1, 22000, 32000, 'litro', 35, 10, 1, date('now'), 'Estante A1', NULL, 1, datetime('now')),
('770100000002', 'PRD-ACE-002', 'Aceite 4T 10W40 1L', 'Aceite semisintetico alto rendimiento', 'Yamalube', 'Yamaha YBR 125', 'Yamaha YBR 125,Honda Wave 110', 1, 26000, 38000, 'litro', 28, 8, 1, date('now'), 'Estante A1', NULL, 1, datetime('now')),
('770100000003', 'PRD-LLA-001', 'Llanta delantera 2.75-18', 'Neumatico para uso urbano', 'Pirelli', 'Pulsar 135', 'Pulsar 135,AKT 125,Suzuki GN 125', 2, 95000, 139000, 'unidad', 12, 4, 2, date('now'), 'Estante B2', NULL, 1, datetime('now')),
('770100000004', 'PRD-LLA-002', 'Llanta trasera 90/90-18', 'Neumatico trasero radial', 'Michelin', 'Yamaha YBR 125', 'Yamaha YBR 125,Honda Wave 110', 2, 112000, 165000, 'unidad', 9, 3, 2, date('now'), 'Estante B2', NULL, 1, datetime('now')),
('770100000005', 'PRD-FRE-001', 'Pastillas de freno delanteras', 'Juego de pastillas para disco', 'Galfer', 'Pulsar 135', 'Pulsar 135,AKT 125', 3, 18000, 32000, 'par', 40, 12, 1, date('now'), 'Estante C1', NULL, 1, datetime('now')),
('770100000006', 'PRD-FRE-002', 'Cable de freno trasero', 'Cable reforzado para freno de tambor', 'RCM', 'Honda Wave 110', 'Honda Wave 110,Suzuki AX4', 3, 9000, 18000, 'unidad', 25, 10, 1, date('now'), 'Estante C1', NULL, 1, datetime('now')),
('770100000007', 'PRD-TRA-001', 'Cadena 428H reforzada', 'Cadena transmision alta resistencia', 'DID', 'AKT 125', 'AKT 125,Pulsar 135', 4, 42000, 69000, 'unidad', 18, 6, 2, date('now'), 'Estante D3', NULL, 1, datetime('now')),
('770100000008', 'PRD-TRA-002', 'Kit arrastre completo 428', 'Cadena + pinon + corona', 'Riffel', 'Pulsar 135', 'Pulsar 135,Suzuki GN 125', 4, 98000, 155000, 'kit', 11, 4, 2, date('now'), 'Estante D3', NULL, 1, datetime('now')),
('770100000009', 'PRD-SUS-001', 'Amortiguador trasero 330mm', 'Amortiguador gas para uso urbano', 'Endurance', 'AKT 125', 'AKT 125,Honda Wave 110', 5, 78000, 125000, 'unidad', 10, 3, 3, date('now'), 'Estante E1', NULL, 1, datetime('now')),
('770100000010', 'PRD-FIL-001', 'Filtro de aceite roscado', 'Filtro para cambio de aceite', 'Hiflofiltro', 'Pulsar 135', 'Pulsar 135,Yamaha YBR 125', 6, 11000, 22000, 'unidad', 50, 15, 1, date('now'), 'Estante A2', NULL, 1, datetime('now')),
('770100000011', 'PRD-FIL-002', 'Filtro de aire espuma', 'Filtro lavable para carburada', 'UniFilter', 'AKT 125', 'AKT 125,Suzuki AX4', 6, 14500, 28000, 'unidad', 30, 10, 1, date('now'), 'Estante A2', NULL, 1, datetime('now')),
('770100000012', 'PRD-ELE-001', 'Bujia NGK CR7HSA', 'Bujia de encendido estandar', 'NGK', 'Honda Wave 110', 'Honda Wave 110,AKT 125,Yamaha YBR 125', 7, 7000, 15000, 'unidad', 80, 20, 1, date('now'), 'Estante F1', NULL, 1, datetime('now')),
('770100000013', 'PRD-ELE-002', 'Bateria 12N7A-3A', 'Bateria sellada 12V', 'Yuasa', 'Suzuki GN 125', 'Suzuki GN 125,AKT 125', 7, 98000, 145000, 'unidad', 8, 3, 2, date('now'), 'Estante F2', NULL, 1, datetime('now')),
('770100000014', 'PRD-ROD-001', 'Balinera delantera 6202', 'Rodamiento rueda delantera', 'SKF', 'Yamaha YBR 125', 'Yamaha YBR 125,Pulsar 135', 8, 12000, 23000, 'par', 26, 8, 2, date('now'), 'Estante G1', NULL, 1, datetime('now')),
('770100000015', 'PRD-CAR-001', 'Carburador completo 125cc', 'Carburador para motos 125cc', 'Keihin', 'AKT 125', 'AKT 125,Honda Wave 110,Suzuki AX4', 9, 145000, 220000, 'unidad', 6, 2, 3, date('now'), 'Estante H1', NULL, 1, datetime('now')),
('770100000016', 'PRD-MOT-001', 'Kit piston 125cc', 'Piston, anillos y pin', 'Federal', 'Suzuki GN 125', 'Suzuki GN 125,AKT 125', 10, 88000, 136000, 'kit', 7, 2, 3, date('now'), 'Estante H2', NULL, 1, datetime('now')),
('770100000017', 'PRD-CAR-002', 'Espejo derecho universal', 'Espejo rosca 10mm', 'Genrico', 'Universal', 'AKT 125,Pulsar 135,Yamaha YBR 125,Honda Wave 110', 11, 14000, 28000, 'unidad', 22, 6, 3, date('now'), 'Estante I1', NULL, 1, datetime('now')),
('770100000018', 'PRD-MAN-001', 'Punios de goma', 'Juego de punios antideslizantes', 'ProGrip', 'Universal', 'AKT 125,Pulsar 135,Yamaha YBR 125', 12, 12000, 24000, 'par', 32, 10, 3, date('now'), 'Estante I2', NULL, 1, datetime('now')),
('770100000019', 'PRD-ACC-001', 'Paral lateral reforzado', 'Paral lateral de acero', 'RoadTech', 'Pulsar 135', 'Pulsar 135,AKT 125', 13, 27000, 47000, 'unidad', 15, 5, 2, date('now'), 'Estante J1', NULL, 1, datetime('now')),
('770100000020', 'PRD-HER-001', 'Llave bujia 16mm', 'Herramienta para cambio de bujia', 'Truper', 'Universal', 'AKT 125,Pulsar 135,Yamaha YBR 125,Honda Wave 110,Suzuki GN 125', 14, 8500, 16000, 'unidad', 45, 12, 1, date('now'), 'Estante K1', NULL, 1, datetime('now'));

-- Ventas de ejemplo (ultimos 30 dias)
INSERT OR IGNORE INTO ventas (id, fecha_hora, total, estado, observaciones, nombre_cliente, telefono_cliente, metodo_pago, numero_factura)
VALUES
(1, datetime('now','-1 day'), 79000, 'COMPLETADA', 'Venta mostrador', 'Carlos Ruiz', '3120001111', 'EFECTIVO', 'FAC-2026-0001'),
(2, datetime('now','-2 day'), 47000, 'COMPLETADA', 'Venta rapida', 'Andrea Lopez', '3002223333', 'NEQUI', 'FAC-2026-0002'),
(3, datetime('now','-3 day'), 165000, 'COMPLETADA', 'Combo llanta', NULL, NULL, 'TRANSFERENCIA', 'FAC-2026-0003'),
(4, datetime('now','-5 day'), 61000, 'COMPLETADA', NULL, 'Luis Pardo', '3147770000', 'DAVIPLATA', 'FAC-2026-0004'),
(5, datetime('now','-7 day'), 220000, 'COMPLETADA', 'Carburador', 'Sergio Mena', '3131212121', 'EFECTIVO', 'FAC-2026-0005'),
(6, datetime('now','-10 day'), 53000, 'COMPLETADA', NULL, NULL, NULL, 'NEQUI', 'FAC-2026-0006'),
(7, datetime('now','-14 day'), 144000, 'COMPLETADA', 'Mantenimiento', 'Jhon Calle', '3209876543', 'TRANSFERENCIA', 'FAC-2026-0007'),
(8, datetime('now','-18 day'), 64000, 'COMPLETADA', NULL, 'Mariana Solis', '3115556666', 'EFECTIVO', 'FAC-2026-0008'),
(9, datetime('now','-21 day'), 98000, 'COMPLETADA', NULL, NULL, NULL, 'DAVIPLATA', 'FAC-2026-0009'),
(10, datetime('now','-26 day'), 31000, 'COMPLETADA', 'Accesorios', 'Pedro Leon', '3180000000', 'EFECTIVO', 'FAC-2026-0010');

INSERT OR IGNORE INTO detalle_ventas (id, venta_id, producto_codigo, cantidad, precio_unitario, subtotal) VALUES
(1, 1, '770100000001', 1, 32000, 32000),
(2, 1, '770100000005', 1, 32000, 32000),
(3, 1, '770100000012', 1, 15000, 15000),
(4, 2, '770100000019', 1, 47000, 47000),
(5, 3, '770100000004', 1, 165000, 165000),
(6, 4, '770100000006', 1, 18000, 18000),
(7, 4, '770100000017', 1, 28000, 28000),
(8, 4, '770100000020', 1, 16000, 16000),
(9, 5, '770100000015', 1, 220000, 220000),
(10, 6, '770100000010', 1, 22000, 22000),
(11, 6, '770100000012', 1, 15000, 15000),
(12, 6, '770100000018', 1, 24000, 24000),
(13, 7, '770100000008', 1, 155000, 155000),
(14, 8, '770100000005', 2, 32000, 64000),
(15, 9, '770100000013', 1, 145000, 145000),
(16, 10, '770100000017', 1, 28000, 28000),
(17, 10, '770100000012', 1, 15000, 15000);
