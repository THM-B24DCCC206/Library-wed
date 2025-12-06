// frontend/src/components/Header.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext.jsx'; 
import { useSearch } from '../components/SearchContext.jsx';
import UserProfileMenu from './UserProfileMenu'; 
import { getCategories } from '../services/categoryService';

const Header = () => {
  const navigate = useNavigate();
  // Lấy trạng thái Auth
  const { user, isLoggedIn } = useAuth(); 
  // Lấy hàm cập nhật Search Context
  const { setSearchTerm } = useSearch(); 
  
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [categories, setCategories] = useState([{ value: '', name: 'Tất cả' }]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getCategories();
        if (!mounted) return;
        if (Array.isArray(data) && data.length > 0) {
          const normalized = data.map(cat => ({
            value: cat.category_id ?? cat.id ?? cat.value ?? '',
            name: cat.category_name ?? cat.name ?? String(cat.value ?? cat.category_id ?? cat.id ?? ''),
          }));
          setCategories([{ value: '', name: 'Tất cả' }, ...normalized]);
        } else {
          setCategories([{ value: '', name: 'Tất cả' }]);
        }
      } catch (err) {
        console.error('Lỗi khi load categories trong Header:', err);
        setCategories([{ value: '', name: 'Tất cả' }]);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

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
        <form onSubmit={handleSearchSubmit} className="flex-grow flex items-center bg-white rounded-lg shadow-md max-w-2xl mx-8">
            
            {/* Lựa chọn Thể loại */}
            <select name="category" className="p-3 bg-gray-100 text-gray-700 rounded-l-lg border-r border-gray-200 focus:outline-none">
              {Array.isArray(categories) && categories.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.name}</option>
              ))}
            </select>

            {/* Ô tìm kiếm: Controlled Component */}
            <input 
              type="text" 
              name="searchTerm"
              placeholder="Tìm kiếm tài liệu..." 
              value={localSearchTerm}
              onChange={handleInputChange} 
              className="flex-grow p-3 text-gray-800 focus:outline-none"
            />
            
            {/* Nút Tìm kiếm */}
            <button type="submit" className="p-3 text-gray-500 hover:text-indigo-600 transition duration-150">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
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