// src/App.jsx

import React from 'react';
import { Routes, Route } from 'react-router-dom';

// LAYOUTS:
import AdminLayout from './components/AdminLayout.jsx'; 
import ClientLayout from './components/Layout/ClientLayout.jsx'; 

// PAGES (Admin Pages):
import Dashboard from './pages/Dashboard.jsx'; 
import BookManagementPage from './pages/BookManagementPage.jsx'; 
import UserManagementPage from './pages/UserManagementPage.jsx';
import LoanManagementPage from './pages/LoanManagementPage.jsx'; 
import CategoryManagementPage from './pages/CategoryManagementPage.jsx';


// PAGES (Client Pages):
import BookCatalogPage from './pages/BookCatalogPage.jsx'; 
import BookDetailPage from './pages/BookDetailPage.jsx'; 
import LoginPage from './pages/LoginPage.jsx'; 
import RegisterPage from './pages/RegisterPage.jsx'; 
import UserDashboard from './pages/UserDashboard.jsx';
import LoanHistoryPage from './pages/LoanHistoryPage.jsx'; 


function App() {
  return (
    <Routes>
      
      {/* ======================================================================= */}
      {/* 1. TOÀN MÀN HÌNH (NO LAYOUT) ROUTES - CHO ĐĂNG NHẬP/ĐĂNG KÝ */}
      {/* ======================================================================= */}
      <Route path="/login" element={<LoginPage />} />       {/* Tách khỏi ClientLayout */}
      <Route path="/register" element={<RegisterPage />} />   {/* Tách khỏi ClientLayout */}
      <Route path="/profile" element={<UserDashboard />} />   {/* Trang dashboard với sidebar */}
      
      
      {/* ======================================================================= */}
      {/* 2. CLIENT ROUTES (Dùng ClientLayout - Có Header/Banner) */}
      {/* ======================================================================= */}
      <Route element={<ClientLayout />}>
        
        {/* Trang chủ */}
        <Route path="/" element={<BookCatalogPage />} /> 
        
        {/* Trang Chi tiết sách */}
        <Route path="/books/:id" element={<BookDetailPage />} /> 
        
        {/* Lịch sử mượn của độc giả */}
        <Route path="/history" element={<LoanHistoryPage />} />
      </Route>
      
      {/* ======================================================================= */}
      {/* 3. ADMIN ROUTES (Giao diện Quản lý) */}
      {/* ======================================================================= */}
      <Route path="/admin" element={<AdminLayout />}> 
        
        <Route index element={<Dashboard />} /> 
        <Route path="books" element={<BookManagementPage />} />
        <Route path="categories" element={<CategoryManagementPage />} />
        <Route path="users" element={<UserManagementPage />} /> 
        <Route path="loans" element={<LoanManagementPage />} />
        <Route path="statistics" element={<h1>📊 Báo cáo & Thống kê</h1>} />
        
      </Route>

      {/* Trang 404 */}
      <Route path="*" element={<h1>404 - Trang không tồn tại</h1>} />
      
    </Routes>
  );
}

export default App;