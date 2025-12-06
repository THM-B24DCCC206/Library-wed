// src/components/AdminLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import SidebarMenuItem from './SidebarMenuItem.jsx'; 
import { NavLink } from 'react-router-dom';


const adminNavItems = [
  { name: 'Dashboard', path: '/admin', icon: '🏠' }, 
  { 
    name: 'Thư viện', 
    icon: '📚', 
    children: [
        { name: 'Kho sách', path: '/admin/books' },         
        
    ] 
  },
  { name: 'Quản lý danh mục', path: '/admin/categories', icon: '🏷️' }, 
  { name: 'Quản lý thẻ', path: '/admin/card-management', icon: '💳' },
  { name: 'Quản lý mượn trả', path: '/admin/loans', icon: '📜' },
  { name: 'Quản lý người đọc', path: '/admin/users', icon: '👥' },
  
  
];

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen">

      {/* Sidebar: single column with icons + labels (compact, like reference image) */}
      <aside className="w-64 min-h-screen bg-white sticky top-0 border-r border-gray-200">
        <div className="bg-blue-600 text-white p-4">
          <div>
            <span className="text-lg font-bold block">VNSC</span>
            <span className="text-xs block opacity-90">Quản lý thư viện</span>
          </div>
        </div>

        <nav className="p-3">
          {adminNavItems.map((item, index) => (
            <SidebarMenuItem key={index} item={item} />
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-white shadow-sm flex items-center justify-between px-6 border-b border-gray-100">
          <span className="text-lg font-semibold text-gray-800">Dashboard</span>
          <div className="flex items-center space-x-3 text-sm text-gray-700">
            <span>Minh</span>
          </div>
        </header>

        <main className="flex-1 p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;