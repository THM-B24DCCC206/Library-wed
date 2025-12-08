import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getLoans } from '../services/loanService';
import { updateUser } from '../services/userService';

const UserDashboard = () => {
  const { user, isLoggedIn, signOut, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [loans, setLoans] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  // Redirect nếu chưa đăng nhập
  if (!isLoggedIn) {
    navigate('/login');
    return null;
  }

  // Fetch danh sách mượn sách của user
  useEffect(() => {
    const fetchUserLoans = async () => {
      setIsLoading(true);
      try {
        const allLoans = await getLoans();
        // Lọc chỉ lấy loans của user hiện tại
        const userLoans = allLoans.filter(loan => loan.user_id === user.id);
        setLoans(userLoans);
      } catch (error) {
        console.error('Lỗi khi lấy lịch sử mượn:', error);
        setLoans([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (activeTab === 'loans' && user?.id) {
      fetchUserLoans();
    }
  }, [activeTab, user?.id]);

  // Hàm xử lý Đăng xuất
  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateUser(user.id, {
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      });
      // Cập nhật user trong AuthContext
      updateUserProfile({
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      });
      alert('Cập nhật thông tin thành công!');
      setIsEditing(false);
    } catch (error) {
      alert('Cập nhật thất bại: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSaving(false);
    }
  };

  const getAvatarColor = (name) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'];
    const hash = name.charCodeAt(0);
    return colors[hash % colors.length];
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* ==================== SIDEBAR ==================== */}
      <aside className="w-64 bg-white shadow-lg p-6">
        
        {/* User Avatar & Name */}
        <div className="flex flex-col items-center mb-8 pb-8 border-b border-gray-200">
          <div className={`w-16 h-16 ${getAvatarColor(user.username)} rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3`}>
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <h3 className="text-lg font-bold text-gray-800">{user.username}</h3>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>

        {/* Menu Items */}
        <nav className="space-y-3">
          
          {/* Thông tin cá nhân */}
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'profile'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Thông tin cá nhân</span>
          </button>

          {/* Lịch sử mượn sách */}
          <button
            onClick={() => setActiveTab('loans')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'loans'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Lịch sử mượn sách</span>
          </button>

          {/* Divider */}
          <div className="border-t border-gray-200 my-4"></div>

          {/* Đăng xuất */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Đăng xuất</span>
          </button>
        </nav>
      </aside>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 p-8">
        
        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-gray-800">Thông tin cá nhân</h1>
              <button
                onClick={() => {
                  if (isEditing) {
                    setFormData({
                      username: user?.username || '',
                      email: user?.email || '',
                      phone: user?.phone || '',
                      address: user?.address || '',
                    });
                    setIsEditing(false);
                  } else {
                    setIsEditing(true);
                  }
                }}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>{isEditing ? 'Hủy' : 'Chỉnh sửa'}</span>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Họ và tên */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Họ và tên</label>
                {isEditing ? (
                  <input type="text" name="username" value={formData.username} onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" />
                ) : (
                  <p className="text-lg text-gray-800 font-semibold">{user.username}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Email</label>
                {isEditing ? (
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" />
                ) : (
                  <p className="text-lg text-gray-800 font-semibold">{user.email}</p>
                )}
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Số điện thoại</label>
                {isEditing ? (
                  <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Nhập số điện thoại" />
                ) : (
                  <p className="text-lg text-gray-800 font-semibold">{user.phone || 'Chưa cập nhật'}</p>
                )}
              </div>

              {/* Địa chỉ */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-2">Địa chỉ</label>
                {isEditing ? (
                  <input type="text" name="address" value={formData.address} onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Nhập địa chỉ" />
                ) : (
                  <p className="text-lg text-gray-800 font-semibold">{formData.address || 'Chưa cập nhật'}</p>
                )}
              </div>

            </div>

            {isEditing && (
              <div className="flex space-x-4 mt-8 pt-8 border-t border-gray-200">
                <button onClick={handleSave} disabled={isSaving} className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-green-400 transition font-medium">
                  💾 {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                <button onClick={() => {
                  setFormData({
                    username: user?.username || '',
                    email: user?.email || '',
                    phone: user?.phone || '',
                    address: user?.address || '',
                  });
                  setIsEditing(false);
                }} disabled={isSaving} className="flex-1 bg-gray-300 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-400 disabled:bg-gray-200 transition font-medium">
                  ❌ Hủy
                </button>
              </div>
            )}
          </div>
        )}

        {/* LOANS TAB */}
        {activeTab === 'loans' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8"> Lịch sử mượn sách</h1>
            
            {isLoading ? (
              <p className="text-center text-gray-500 py-8">Đang tải dữ liệu...</p>
            ) : loans.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <p className="text-lg">Bạn chưa mượn sách nào</p>
                <p className="text-sm mt-2">Hãy vào mục "Thư viện" để mượn sách!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {loans.map((loan) => {
                  const statusConfig = {
                    'Pending': { color: 'bg-orange-100', textColor: 'text-orange-600', label: '⏳ Chờ duyệt' },
                    'Approved': { color: 'bg-green-100', textColor: 'text-green-600', label: '✓ Đang mượn' },
                    'Returned': { color: 'bg-blue-100', textColor: 'text-blue-600', label: '✓ Đã trả' },
                    'Rejected': { color: 'bg-red-100', textColor: 'text-red-600', label: '✕ Từ chối' },
                  };
                  const status = statusConfig[loan.status] || statusConfig['Pending'];

                  return (
                    <div key={loan.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="w-16 h-20 bg-gray-200 rounded flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {loan.cover_url ? (
                            <img src={loan.cover_url} alt={loan.book_title} className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://via.placeholder.com/120x160?text=No+Image'} />
                          ) : (
                            <img src={'https://via.placeholder.com/120x160?text=No+Image'} alt="No cover" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800">{loan.book_title}</h3>
                          <p className="text-sm text-gray-600">Tác giả: {loan.author}</p>
                          <p className="text-sm text-gray-600">Số lượng: {loan.quantity}</p>
                          <p className="text-sm text-gray-600">Ngày mượn: {loan.borrow_date ? new Date(loan.borrow_date).toLocaleDateString('vi-VN') : 'N/A'}</p>
                          <p className="text-sm text-gray-600">Ngày trả: {loan.due_date ? new Date(loan.due_date).toLocaleDateString('vi-VN') : 'N/A'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 ${status.color} ${status.textColor} rounded-full text-sm font-medium`}>
                          {status.label}
                        </span>
                        <p className="text-xs text-gray-500 mt-2">Mã: {loan.id}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
};

export default UserDashboard;
