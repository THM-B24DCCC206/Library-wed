// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css'; 
import { BrowserRouter } from 'react-router-dom';
import { SearchProvider } from './components/SearchContext.jsx'; // Đảm bảo file này tồn tại
import { AuthProvider } from './components/AuthContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SearchProvider> 
          <AuthProvider> 
              <App />
          </AuthProvider>
      </SearchProvider>
    </BrowserRouter>
  </React.StrictMode>,
);