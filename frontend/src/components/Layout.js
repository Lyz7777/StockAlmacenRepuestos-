import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  AppstoreOutlined,
  BarChartOutlined,
  InboxOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  SwapOutlined,
  TagsOutlined,
  TruckOutlined
} from '@ant-design/icons';
import { Badge, Layout as AntLayout, Menu, Space, Typography } from 'antd';
import { useApp } from '../context/AppContext';

const { Header, Sider, Content, Footer } = AntLayout;

const menuItems = [
  { key: '/', label: 'Consulta Rapida', icon: <AppstoreOutlined /> },
  { key: '/ventas/nueva', label: 'Nueva Venta', icon: <ShoppingCartOutlined /> },
  { key: '/productos', label: 'Productos', icon: <InboxOutlined /> },
  { key: '/ventas', label: 'Historial Ventas', icon: <ShopOutlined /> },
  { key: '/categorias', label: 'Categorias', icon: <TagsOutlined /> },
  { key: '/proveedores', label: 'Proveedores', icon: <TruckOutlined /> },
  { key: '/movimientos', label: 'Movimientos', icon: <SwapOutlined /> },
  { key: '/ordenes-compra', label: 'Ordenes de Compra', icon: <AppstoreOutlined /> },
  { key: '/reportes', label: 'Reportes', icon: <BarChartOutlined /> }
];

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { productosStockBajo, ultimoBackup, setUltimoBackup } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const selected = useMemo(() => {
    const found = menuItems.find((i) => location.pathname === i.key || location.pathname.startsWith(`${i.key}/`));
    return [found ? found.key : '/'];
  }, [location.pathname]);

  useEffect(() => {
    if (!window.desktopApi?.onBackupEvent || !window.desktopApi?.getBackupStatus) {
      return;
    }

    window.desktopApi.getBackupStatus().then((status) => {
      if (status?.lastBackupAt) {
        setUltimoBackup(status.lastBackupAt);
      }
    });

    window.desktopApi.onBackupEvent((payload) => {
      if (payload?.timestamp) {
        setUltimoBackup(payload.timestamp);
      }
    });
  }, [setUltimoBackup]);

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed} width={250} theme="dark" style={{ background: '#1a2744' }}>
        <div style={{ color: 'white', padding: 16, fontWeight: 700, fontSize: 18 }}>Almacen Repuestos</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selected}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ background: '#1a2744' }}
        />
      </Sider>
      <AntLayout>
        <Header style={{ background: '#fff', padding: '0 16px', borderBottom: '1px solid #e5e7eb' }}>
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Typography.Title level={4} style={{ margin: 0, color: '#1a2744' }}>
              Sistema de Gestion de Repuestos
            </Typography.Title>
            <Space>
              <Badge count={productosStockBajo.length} showZero color="#f59e0b">
                <Typography.Text strong>Stock bajo</Typography.Text>
              </Badge>
              <Typography.Text>{dayjs().format('DD/MM/YYYY HH:mm')}</Typography.Text>
            </Space>
          </Space>
        </Header>
        <Content style={{ margin: 16 }}>
          <div className="page-enter" style={{ background: '#fff', padding: 16, borderRadius: 12, minHeight: 500 }}>{children}</div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          Ultimo backup: {ultimoBackup ? dayjs(ultimoBackup).format('DD/MM/YYYY HH:mm') : 'Sin registro'}
        </Footer>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
