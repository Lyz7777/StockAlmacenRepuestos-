import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { productoService } from '../services/api';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe usarse dentro de AppProvider');
  }
  return ctx;
};

export const AppProvider = ({ children }) => {
  const [productosStockBajo, setProductosStockBajo] = useState([]);
  const [ultimoBackup, setUltimoBackup] = useState(null);

  const cargarProductosStockBajo = useCallback(async () => {
    const response = await productoService.stockBajo();
    setProductosStockBajo(response.data || []);
  }, []);

  const value = useMemo(() => ({
    productosStockBajo,
    ultimoBackup,
    setUltimoBackup,
    cargarProductosStockBajo
  }), [productosStockBajo, ultimoBackup, cargarProductosStockBajo]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContext;
