import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, App as AntApp, theme } from 'antd';
import esES from 'antd/locale/es_ES';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import App from './App';
import { AppProvider } from './context/AppContext';
import './styles.css';

dayjs.locale('es');

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <ConfigProvider
        locale={esES}
        theme={{
          algorithm: theme.defaultAlgorithm,
          token: {
            colorPrimary: '#1a2744',
            colorInfo: '#1a2744',
            colorSuccess: '#2e7d32',
            colorWarning: '#f59e0b',
            colorError: '#d32f2f',
            borderRadius: 10,
            fontFamily: 'Segoe UI, Tahoma, sans-serif'
          }
        }}
      >
        <AntApp>
          <AppProvider>
            <App />
          </AppProvider>
        </AntApp>
      </ConfigProvider>
    </BrowserRouter>
  </React.StrictMode>
);
