// frontend/src/components/Header.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext.jsx'; 
import { useSearch } from '../components/SearchContext.jsx';
import UserProfileMenu from './UserProfileMenu';

const Header = () => {
  const navigate = useNavigate();
  // Lấy trạng thái Auth
  const { user, isLoggedIn } = useAuth(); 
  // Lấy hàm cập nhật Search Context
  const { setSearchTerm } = useSearch(); 
  
  const [localSearchTerm, setLocalSearchTerm] = useState('');

  // Hàm xử lý thay đổi khi người dùng gõ
  const handleInputChange = (e) => {
    const newTerm = e.target.value;
    setLocalSearchTerm(newTerm);
    setSearchTerm(newTerm); // 👈 Cập nhật Context để lọc sách ngay lập tức
  };

  // Hàm xử lý khi nhấn nút Tìm kiếm (nếu muốn lọc thêm theo thể loại)
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const category = e.target.elements.category.value;
    console.log(`Tìm kiếm: ${localSearchTerm}, Thể loại: ${category}`);
    // Hiện tại chỉ cần cập nhật setSearchTerm (đã làm trong onChange)
  };

  return (
    <header className="bg-gradient-to-r from-blue-700 to-indigo-800 shadow-xl sticky top-0 z-40 py-3">
      <div className="container mx-auto flex items-center justify-between px-6">
        
        {/* 1. Logo VNSC */}
        <Link to="/" className="flex items-center flex-shrink-0">
          <span className="text-3xl md:text-4xl font-extrabold text-white tracking-wide">
            VNSC
          </span>
        </Link>
        
        {/* 2. Thanh tìm kiếm trung tâm */}
        <form onSubmit={handleSearchSubmit} className="flex-grow flex items-center bg-white rounded-full shadow-lg max-w-2xl mx-8 px-4 py-2 hover:shadow-xl transition-shadow duration-300">

            {/* Icon tìm kiếm */}
            <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>

            {/* Ô tìm kiếm */}
            <input 
              type="text" 
              name="searchTerm"
              placeholder="Tìm kiếm sách, tác giả..." 
              value={localSearchTerm}
              onChange={handleInputChange} 
              className="flex-grow p-2 text-gray-800 focus:outline-none bg-transparent text-sm"
            />
            
            {/* Nút Tìm kiếm */}
            <button type="submit" className="ml-2 px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition duration-150 font-medium text-sm">
                Tìm
            </button>
        </form>

        {/* 3. Các nút điều hướng và Đăng nhập/Xuất */}
        <nav className="flex items-center space-x-4 flex-shrink-0">
            {isLoggedIn ? (
                // HIỂN THỊ USER PROFILE MENU
                <>
                  {user.role === 'Admin' && (
                     <Link to="/admin" className="text-white text-sm hover:text-indigo-200 hidden lg:block font-medium">(Admin)</Link>
                  )}
                  <UserProfileMenu />
                </>
            ) : (
                // HIỂN THỊ NÚT ĐĂNG NHẬP
                <>
                    <span className="text-white text-sm"></span>
                    <Link to="/login" className="bg-white text-indigo-700 py-2 px-6 rounded-lg font-semibold shadow-md hover:bg-gray-100 transition duration-150">
                        Đăng nhập
                    </Link>
                </>
            )}
        </nav>
      </div>
    </header>
  );
};

export default Header;