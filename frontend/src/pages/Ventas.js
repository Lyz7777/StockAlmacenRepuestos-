import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { App, Button, DatePicker, Modal, Space, Table, Tag, Typography } from 'antd';
import { ventaService } from '../services/api';

const Ventas = () => {
  const { message } = App.useApp();
  const [ventas, setVentas] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [desde, setDesde] = useState(dayjs().subtract(30, 'day'));
  const [hasta, setHasta] = useState(dayjs());

  const cargar = async () => {
    const response = await ventaService.listarPorRango(desde.format('YYYY-MM-DD'), hasta.format('YYYY-MM-DD'));
    setVentas(response.data.content || response.data || []);
  };

  useEffect(() => {
    cargar();
  }, []);

  const columns = [
    { title: 'Factura', dataIndex: 'numeroFactura' },
    { title: 'Fecha', render: (_, row) => dayjs(row.fechaHora).format('DD/MM/YYYY HH:mm') },
    { title: 'Cliente', dataIndex: 'nombreCliente' },
    { title: 'Metodo', dataIndex: 'metodoPago' },
    { title: 'Total', render: (_, row) => `$ ${Number(row.total || 0).toLocaleString('es-CO')}` },
    { title: 'Estado', render: (_, row) => <Tag color={row.estado === 'CANCELADA' ? 'red' : 'green'}>{row.estado}</Tag> },
    {
      title: 'Acciones',
      render: (_, row) => (
        <Space>
          <Button onClick={async () => setDetalle((await ventaService.obtener(row.id)).data)}>Detalle</Button>
          {row.estado !== 'CANCELADA' && <Button danger onClick={async () => { await ventaService.anular(row.id); message.success('Venta anulada'); await cargar(); }}>Anular</Button>}
        </Space>
      )
    }
  ];

  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>Historial de Ventas</Typography.Title>
        <Space>
          <DatePicker value={desde} onChange={setDesde} format="DD/MM/YYYY" />
          <DatePicker value={hasta} onChange={setHasta} format="DD/MM/YYYY" />
          <Button type="primary" onClick={cargar}>Filtrar</Button>
        </Space>
      </Space>
      <Table rowKey="id" dataSource={ventas} columns={columns} />
      <Modal open={!!detalle} onCancel={() => setDetalle(null)} onOk={() => setDetalle(null)} title={`Detalle ${detalle?.numeroFactura || ''}`}>
        {detalle && (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Typography.Text>Cliente: {detalle.nombreCliente || 'N/A'}</Typography.Text>
            <Typography.Text>Metodo: {detalle.metodoPago || 'N/A'}</Typography.Text>
            <Typography.Text>Total: $ {Number(detalle.total || 0).toLocaleString('es-CO')}</Typography.Text>
            <Table
              rowKey={(r) => `${r.productoCodigoBarras}-${r.id}`}
              size="small"
              pagination={false}
              dataSource={detalle.detalles || []}
              columns={[
                { title: 'Producto', dataIndex: 'productoNombre' },
                { title: 'Cant.', dataIndex: 'cantidad' },
                { title: 'Precio', render: (_, r) => `$ ${Number(r.precioUnitario || 0).toLocaleString('es-CO')}` }
              ]}
            />
          </Space>
        )}
      </Modal>
    </>
  );
};

export default Ventas;
