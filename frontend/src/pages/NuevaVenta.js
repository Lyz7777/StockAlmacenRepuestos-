import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { App, Button, Card, Col, Divider, Form, Input, InputNumber, Modal, Row, Select, Space, Table, Typography } from 'antd';
import { productoService, ventaService } from '../services/api';

const metodos = ['EFECTIVO', 'TRANSFERENCIA', 'NEQUI', 'DAVIPLATA'];

const NuevaVenta = () => {
  const { message } = App.useApp();
  const location = useLocation();
  const inputRef = useRef(null);
  const [codigo, setCodigo] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [cliente, setCliente] = useState({ nombreCliente: '', telefonoCliente: '', metodoPago: 'EFECTIVO', recibido: null });
  const [resumen, setResumen] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const agregarProducto = (producto) => {
    setCarrito((prev) => {
      const found = prev.find((p) => p.codigoBarras === producto.codigoBarras);
      if (found) {
        if (found.cantidad + 1 > producto.stockActual) {
          message.error('No puedes vender mas del stock disponible');
          return prev;
        }
        return prev.map((p) => p.codigoBarras === producto.codigoBarras ? { ...p, cantidad: p.cantidad + 1 } : p);
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
    setCodigo('');
    inputRef.current?.focus();
  };

  useEffect(() => {
    inputRef.current?.focus();
    if (location.state?.productoInicial) {
      agregarProducto(location.state.productoInicial);
    }
  }, [location.state]);

  const total = useMemo(() => carrito.reduce((acc, item) => acc + item.cantidad * Number(item.precioVenta || 0), 0), [carrito]);
  const vuelto = useMemo(() => {
    if (cliente.metodoPago !== 'EFECTIVO' || !cliente.recibido) return 0;
    return Number(cliente.recibido) - total;
  }, [cliente, total]);

  const buscarYAgregar = async () => {
    if (!codigo.trim()) return;
    try {
      const response = await productoService.buscarBarcode(codigo.trim());
      agregarProducto(response.data);
    } catch {
      message.warning('Producto no encontrado. Puedes crearlo desde modulo Productos.');
    }
  };

  const registrarVenta = async () => {
    if (!carrito.length) {
      message.error('El carrito esta vacio');
      return;
    }
    if (cliente.metodoPago === 'EFECTIVO' && (cliente.recibido == null || Number(cliente.recibido) < total)) {
      message.error('Valor recibido insuficiente');
      return;
    }
    setGuardando(true);
    try {
      const payload = {
        nombreCliente: cliente.nombreCliente || null,
        telefonoCliente: cliente.telefonoCliente || null,
        metodoPago: cliente.metodoPago,
        detalles: carrito.map((item) => ({ productoCodigoBarras: item.codigoBarras, cantidad: item.cantidad }))
      };
      const response = await ventaService.crear(payload);
      setResumen(response.data);
      setCarrito([]);
      setCliente({ nombreCliente: '', telefonoCliente: '', metodoPago: 'EFECTIVO', recibido: null });
      message.success('Venta registrada');
    } finally {
      setGuardando(false);
    }
  };

  const columns = [
    { title: 'Codigo', dataIndex: 'codigoBarras' },
    { title: 'Producto', dataIndex: 'nombre' },
    {
      title: 'Cantidad',
      render: (_, row) => (
        <InputNumber
          min={1}
          max={row.stockActual}
          value={row.cantidad}
          onChange={(value) => setCarrito((prev) => prev.map((p) => p.codigoBarras === row.codigoBarras ? { ...p, cantidad: value || 1 } : p))}
        />
      )
    },
    { title: 'Precio', render: (_, row) => `$ ${Number(row.precioVenta || 0).toLocaleString('es-CO')}` },
    { title: 'Subtotal', render: (_, row) => `$ ${Number(row.precioVenta * row.cantidad).toLocaleString('es-CO')}` },
    {
      title: '',
      render: (_, row) => <Button danger onClick={() => setCarrito((prev) => prev.filter((p) => p.codigoBarras !== row.codigoBarras))}>Quitar</Button>
    }
  ];

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={16}>
        <Card title="Carrito de venta">
          <Space.Compact style={{ width: '100%' }}>
            <Input ref={inputRef} value={codigo} onChange={(e) => setCodigo(e.target.value)} onPressEnter={buscarYAgregar} placeholder="Escanea codigo de barras" />
            <Button type="primary" onClick={buscarYAgregar}>Agregar</Button>
          </Space.Compact>
          <Divider />
          <Table rowKey="codigoBarras" dataSource={carrito} columns={columns} pagination={false} />
        </Card>
      </Col>
      <Col xs={24} lg={8}>
        <Card title="Datos de factura">
          <Form layout="vertical">
            <Form.Item label="Nombre cliente (opcional)"><Input value={cliente.nombreCliente} onChange={(e) => setCliente((p) => ({ ...p, nombreCliente: e.target.value }))} /></Form.Item>
            <Form.Item label="Telefono cliente (opcional)"><Input value={cliente.telefonoCliente} onChange={(e) => setCliente((p) => ({ ...p, telefonoCliente: e.target.value }))} /></Form.Item>
            <Form.Item label="Metodo de pago">
              <Select value={cliente.metodoPago} options={metodos.map((m) => ({ value: m, label: m }))} onChange={(v) => setCliente((p) => ({ ...p, metodoPago: v }))} />
            </Form.Item>
            {cliente.metodoPago === 'EFECTIVO' && (
              <Form.Item label="Recibido">
                <InputNumber style={{ width: '100%' }} min={0} value={cliente.recibido} onChange={(v) => setCliente((p) => ({ ...p, recibido: v }))} />
              </Form.Item>
            )}
          </Form>
          <Typography.Title level={4}>Total: $ {Number(total).toLocaleString('es-CO')}</Typography.Title>
          {cliente.metodoPago === 'EFECTIVO' && <Typography.Text>Vuelto: $ {Number(vuelto).toLocaleString('es-CO')}</Typography.Text>}
          <Divider />
          <Button type="primary" block loading={guardando} onClick={registrarVenta}>Registrar venta</Button>
        </Card>
      </Col>
      <Modal open={!!resumen} onCancel={() => setResumen(null)} onOk={() => setResumen(null)} title="Venta registrada" okText="Nueva venta">
        {resumen && (
          <Space direction="vertical">
            <Typography.Text strong>Factura: {resumen.numeroFactura}</Typography.Text>
            <Typography.Text>Fecha: {new Date(resumen.fechaHora).toLocaleString('es-CO')}</Typography.Text>
            <Typography.Text>Metodo pago: {resumen.metodoPago || 'N/A'}</Typography.Text>
            <Typography.Text>Total: $ {Number(resumen.total || 0).toLocaleString('es-CO')}</Typography.Text>
          </Space>
        )}
      </Modal>
    </Row>
  );
};

export default NuevaVenta;
