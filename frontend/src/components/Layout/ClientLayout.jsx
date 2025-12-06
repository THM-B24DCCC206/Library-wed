// src/components/Layout/ClientLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../Header.jsx'; 
import Footer from '../Footer.jsx'; 
import HeroBanner from '../HeroBanner.jsx'; 

const ClientLayout = () => {
  const isHomePage = window.location.pathname === '/'; 

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* 1. Header */}
      <Header />
      
      {/* 2. Banner chỉ hiển thị trên trang chủ */}
      {isHomePage && <HeroBanner />}
      
      {/* 3. Vùng hiển thị nội dung trang */}
      <main className="container mx-auto p-4 md:p-8">
        <Outlet /> 
      </main>
      
      {/* 4. Footer */}
      <Footer />
    </div>
  );
};

export default ClientLayout;