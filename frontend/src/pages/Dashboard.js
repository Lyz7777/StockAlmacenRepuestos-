import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Col, Input, Row, Space, Tag, Typography, App } from 'antd';
import { productoService } from '../services/api';

const stockMeta = (stock, minimo) => {
  if (stock <= 0) return { color: 'red', text: 'AGOTADO' };
  if (stock <= minimo) return { color: 'orange', text: 'STOCK BAJO' };
  return { color: 'green', text: 'DISPONIBLE' };
};

const Dashboard = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState([]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const buscar = async (value) => {
    if (!value) return;
    try {
      setLoading(true);
      const byCode = await productoService.buscarBarcode(value.trim());
      setProducto(byCode.data);
    } catch {
      setProducto(null);
      message.warning('Producto no encontrado');
    } finally {
      setLoading(false);
    }
  };

  const buscarNombre = async (text) => {
    setQuery(text);
    if (text.length < 2) {
      setOptions([]);
      return;
    }
    const response = await productoService.buscarAutocomplete(text);
    setOptions((response.data || []).map((p) => ({ value: p.codigoBarras, label: `${p.nombre} - ${p.codigoBarras}`, producto: p })));
  };

  const modelos = useMemo(() => {
    if (!producto?.modelosCompatibles) return [];
    return producto.modelosCompatibles.split(',').map((m) => m.trim()).filter(Boolean);
  }, [producto]);

  const stock = stockMeta(producto?.stockActual || 0, producto?.stockMinimo || 0);

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <Typography.Title level={2} style={{ textAlign: 'center', marginBottom: 0 }}>Consulta Rapida de Repuestos</Typography.Title>
      <Row justify="center">
        <Col xs={24} md={18} lg={14}>
          <Input.Search
            ref={inputRef}
            size="large"
            value={query}
            placeholder="Escanea codigo de barras o escribe nombre"
            enterButton="Buscar"
            loading={loading}
            onChange={(e) => buscarNombre(e.target.value)}
            onSearch={buscar}
          />
        </Col>
      </Row>

      <Row justify="center">
        <Col xs={24} md={20} lg={16}>
          <Card>
            {!producto && <Typography.Text type="secondary">Escanea un codigo para ver informacion del producto.</Typography.Text>}
            {producto && (
              <Space direction="vertical" style={{ width: '100%' }} size={14}>
                <Typography.Title level={3} style={{ margin: 0 }}>{producto.nombre}</Typography.Title>
                <Typography.Text>{producto.descripcion || 'Sin descripcion'}</Typography.Text>
                <Space wrap>
                  <Tag color="blue">Categoria: {producto.categoriaNombre || 'N/A'}</Tag>
                  <Tag>Marca: {producto.marca || 'N/A'}</Tag>
                  <Tag color={stock.color}>{stock.text}</Tag>
                </Space>
                <Space wrap>
                  {modelos.map((m) => (<Tag key={m}>{m}</Tag>))}
                </Space>
                <div className="price-big">$ {Number(producto.precioVenta || 0).toLocaleString('es-CO')}</div>
                <Typography.Text>
                  <span className="stock-dot" style={{ background: stock.color }} />
                  Stock disponible: {producto.stockActual}
                </Typography.Text>
                <Space>
                  <Button onClick={() => { setProducto(null); setQuery(''); inputRef.current?.focus(); }}>Limpiar</Button>
                  <Button type="primary" onClick={() => navigate('/ventas/nueva', { state: { productoInicial: producto } })}>Agregar a venta</Button>
                </Space>
              </Space>
            )}
          </Card>
        </Col>
      </Row>
    </Space>
  );
};

export default Dashboard;
