import React, { useEffect, useMemo, useState } from 'react';
import { App, Button, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import { categoriaService, productoService, proveedorService } from '../services/api';

const stockTag = (stock, min) => {
  if (stock <= 0) return <Tag color="red">Agotado</Tag>;
  if (stock <= min) return <Tag color="orange">Stock bajo</Tag>;
  return <Tag color="green">Disponible</Tag>;
};

const Productos = () => {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [modelosText, setModelosText] = useState('');
  const [form] = Form.useForm();

  const cargar = async () => {
    setLoading(true);
    try {
      const [prods, cats, provs] = await Promise.all([
        productoService.listar(0, 200),
        categoriaService.listar(),
        proveedorService.listar()
      ]);
      setProductos(prods.data.content || []);
      setCategorias(cats.data || []);
      setProveedores(provs.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const margin = useMemo(() => {
    const pc = Number(form.getFieldValue('precioCompra') || 0);
    const pv = Number(form.getFieldValue('precioVenta') || 0);
    if (!pc || !pv) return 0;
    return ((pv - pc) / pc) * 100;
  }, [form.getFieldValue('precioCompra'), form.getFieldValue('precioVenta')]);

  const guardar = async () => {
    const values = await form.validateFields();
    const payload = {
      ...values,
      modelosCompatibles: values.modelosCompatibles?.join(',') || '',
      precioCompra: Number(values.precioCompra || 0),
      precioVenta: Number(values.precioVenta || 0)
    };
    if (editing) {
      await productoService.actualizar(editing.codigoBarras, payload);
      message.success('Producto actualizado');
    } else {
      await productoService.crear(payload);
      message.success('Producto creado');
    }
    setOpen(false);
    setEditing(null);
    form.resetFields();
    setModelosText('');
    cargar();
  };

  const columns = [
    { title: 'Codigo', dataIndex: 'codigoBarras' },
    { title: 'Nombre', dataIndex: 'nombre' },
    { title: 'Categoria', dataIndex: 'categoriaNombre' },
    { title: 'Marca', dataIndex: 'marca' },
    { title: 'Unidad', dataIndex: 'unidad' },
    { title: 'Precio venta', render: (_, row) => `$ ${Number(row.precioVenta || 0).toLocaleString('es-CO')}` },
    { title: 'Stock', render: (_, row) => <Space>{row.stockActual} {stockTag(row.stockActual, row.stockMinimo)}</Space> },
    {
      title: 'Acciones',
      render: (_, row) => (
        <Space>
          <Button onClick={() => {
            setEditing(row);
            form.setFieldsValue({
              ...row,
              modelosCompatibles: row.modelosCompatibles ? row.modelosCompatibles.split(',').map((m) => m.trim()).filter(Boolean) : []
            });
            setOpen(true);
          }}>Editar</Button>
          <Button danger onClick={async () => { await productoService.eliminar(row.codigoBarras); await cargar(); }}>Eliminar</Button>
        </Space>
      )
    }
  ];

  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>Productos</Typography.Title>
        <Button type="primary" onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}>Nuevo producto</Button>
      </Space>
      <Table rowKey="codigoBarras" loading={loading} dataSource={productos} columns={columns} />
      <Modal open={open} title={editing ? 'Editar producto' : 'Nuevo producto'} onCancel={() => setOpen(false)} onOk={guardar} width={900}>
        <Form layout="vertical" form={form}>
          <Space style={{ display: 'flex' }}>
            <Form.Item name="codigoBarras" label="Codigo de barras" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="codigoInterno" label="Codigo interno"><Input /></Form.Item>
            <Form.Item name="unidad" label="Unidad"><Select options={[{ value: 'unidad' }, { value: 'litro' }, { value: 'par' }, { value: 'kit' }]} /></Form.Item>
          </Space>
          <Form.Item name="nombre" label="Nombre" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="descripcion" label="Descripcion"><Input.TextArea rows={2} /></Form.Item>
          <Space style={{ display: 'flex' }}>
            <Form.Item name="marca" label="Marca"><Input /></Form.Item>
            <Form.Item name="categoriaId" label="Categoria"><Select options={categorias.map((c) => ({ value: c.id, label: c.nombre }))} /></Form.Item>
            <Form.Item name="proveedorId" label="Proveedor"><Select options={proveedores.map((p) => ({ value: p.id, label: p.nombre }))} /></Form.Item>
          </Space>
          <Form.Item name="modelosCompatibles" label="Modelos compatibles (Enter para agregar)">
            <Select mode="tags" tokenSeparators={[',']} value={form.getFieldValue('modelosCompatibles')} onSearch={setModelosText} searchValue={modelosText} onInputKeyDown={(e) => { if (e.key === 'Enter') setModelosText(''); }} />
          </Form.Item>
          <Space style={{ display: 'flex' }}>
            <Form.Item name="precioCompra" label="Precio compra"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="precioVenta" label="Precio venta"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="stockActual" label="Stock actual"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="stockMinimo" label="Stock minimo"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          </Space>
          <Typography.Text type="secondary">Margen estimado: {Number.isFinite(margin) ? margin.toFixed(2) : '0.00'}%</Typography.Text>
        </Form>
      </Modal>
    </>
  );
};

export default Productos;
