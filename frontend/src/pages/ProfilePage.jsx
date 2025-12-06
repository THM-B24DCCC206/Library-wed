import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../components/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { getLoans, processReturn } from '../services/loanService';
import PartialReturnModal from '../components/PartialReturnModal';

const ProfilePage = () => {
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    studentId: user?.student_id || '',
  });

  const [loans, setLoans] = useState([]);
  const [loansLoading, setLoansLoading] = useState(false);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const loanSectionRef = useRef(null);

  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Vui lòng đăng nhập để xem thông tin cá nhân</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Quay lại Đăng nhập
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Đang tải...</p>
      </div>
    );
  }

  // Fetch user loans
  useEffect(() => {
    const fetchUserLoans = async () => {
      setLoansLoading(true);
      try {
        const allLoans = await getLoans();
        const userLoans = Array.isArray(allLoans) ? allLoans.filter(l => l.user_id === user.id) : [];
        setLoans(userLoans);
      } catch (err) {
        console.error('Lỗi khi lấy lịch sử mượn:', err);
        setLoans([]);
      } finally {
        setLoansLoading(false);
      }
    };

    if (user?.id) fetchUserLoans();
  }, [user?.id]);

  // Scroll to history if requested
  useEffect(() => {
    if (location?.hash === '#history' && loanSectionRef.current) {
      setTimeout(() => loanSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  }, [location?.hash, loansLoading]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    // TODO: Gọi API cập nhật thông tin
    setIsEditing(false);
  };

  const getAvatarColor = (name) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'];
    const hash = name?.charCodeAt(0) || 0;
    return colors[hash % colors.length];
  };

  const getStatusConfig = (status) => {
    const configs = {
      'Pending': { color: 'bg-orange-100', textColor: 'text-orange-600', label: '⏳ Chờ duyệt' },
      'Approved': { color: 'bg-green-100', textColor: 'text-green-600', label: '✓ Đang mượn' },
      'Returned': { color: 'bg-blue-100', textColor: 'text-blue-600', label: '✓ Đã trả' },
      'Rejected': { color: 'bg-red-100', textColor: 'text-red-600', label: '✕ Từ chối' },
    };
    return configs[status] || configs['Pending'];
  };

  const handleReturnClick = (loan) => {
    setSelectedLoan(loan);
    setReturnModalOpen(true);
  };

  const handleReturnConfirm = async (quantity) => {
    setReturnModalOpen(false);
    try {
      await processReturn(selectedLoan.id, quantity);
      const allLoans = await getLoans();
      const userLoans = Array.isArray(allLoans) ? allLoans.filter(l => l.user_id === user.id) : [];
      setLoans(userLoans);
      alert(`Ghi nhận trả ${quantity} quyển thành công!`);
    } catch (error) {
      alert('Trả sách thất bại: ' + (error.response?.data?.message || error.message));
    } finally {
      setSelectedLoan(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Thông tin cá nhân</h1>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <span>{isEditing ? 'Hủy' : 'Chỉnh sửa'}</span>
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center space-x-6 mb-8 pb-8 border-b border-gray-200">
            <div className="w-24 h-24 rounded-full overflow-hidden shadow-lg">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                  <img
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.username || 'User')}&background=7c3aed&color=fff&size=256`}
                    alt={user.username}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{user.username}</h2>
              <p className="text-gray-600">{user.role === 'Admin' ? '👤 Quản trị viên' : '📚 Độc giả'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên</label>
              {isEditing ? (
                <input type="text" name="username" value={formData.username} onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" />
              ) : (
                <p className="text-gray-800 font-medium">{formData.username}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              {isEditing ? (
                <input type="email" name="email" value={formData.email} onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" />
              ) : (
                <p className="text-gray-800 font-medium">{formData.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
              {isEditing ? (
                <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Nhập số điện thoại" />
              ) : (
                <p className="text-gray-800 font-medium">{formData.phone || 'Chưa cập nhật'}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ</label>
              {isEditing ? (
                <input type="text" name="address" value={formData.address} onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Nhập địa chỉ" />
              ) : (
                <p className="text-gray-800 font-medium">{formData.address || 'Chưa cập nhật'}</p>
              )}
            </div>

          </div>

          {isEditing && (
            <div className="flex space-x-4 mt-8 pt-8 border-t border-gray-200">
              <button onClick={handleSave} className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium">💾 Lưu thay đổi</button>
              <button onClick={() => setIsEditing(false)} className="flex-1 bg-gray-300 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-400 transition font-medium">❌ Hủy</button>
            </div>
          )}
        </div>

        Loan History Section
        <div ref={loanSectionRef} id="history" className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📚 Lịch sử mượn sách</h2>

          {loansLoading ? (
            <div className="text-center py-12"><p className="text-gray-500">Đang tải dữ liệu...</p></div>
          ) : loans.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center border border-gray-200">
              <p className="text-lg text-gray-600">Bạn chưa mượn sách nào</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loans.map((loan) => {
                const status = getStatusConfig(loan.status);
                const borrowDate = new Date(loan.borrow_date);
                const dueDate = new Date(loan.due_date);
                const today = new Date();
                const daysRemaining = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                const isOverdue = loan.status === 'Approved' && daysRemaining < 0;

                return (
                  <div key={loan.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-200 overflow-hidden">
                    <div className="flex items-start gap-4 p-4">
                      {/* Left: thumbnail */}
                      <div className="w-20 h-28 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center">
                        {loan.cover_url ? (
                          <img src={loan.cover_url} alt={loan.book_title} className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://via.placeholder.com/120x160?text=No+Image'} />
                        ) : (
                          <img src={'https://via.placeholder.coxm/120x160?text=No+Image'} alt="No cover" className="w-full h-full object-cover" />
                        )}
                      </div>

                      {/* Right: details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-gray-900 line-clamp-2 mb-1">{loan.book_title}</h3>
                            <p className="text-sm text-gray-600 mb-2">Tác giả: {loan.author}</p>
                          </div>

                          <div className="text-right">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${status.color} ${status.textColor}`}>
                              {status.label}
                            </span>
                            <div className="text-xs text-gray-400 mt-2">Mã: {loan.id}</div>
                          </div>
                        </div>

                        <div className="mt-3 text-xs text-gray-600 flex items-center justify-between">
                          <div>
                            <p>Mượn: {borrowDate.toLocaleDateString('vi-VN')}</p>
                            <p>Trả: {dueDate.toLocaleDateString('vi-VN')}</p>
                            <p className="font-bold text-blue-600">Số lượng: {loan.quantity} quyển</p>
                          </div>

                          <div className="w-40">
                            {loan.status === 'Approved' && (
                              <>
                                {isOverdue ? (
                                  <div className="text-xs bg-red-100 text-red-700 p-2 rounded mb-2 font-bold text-center">⚠️ Quá hạn {Math.abs(daysRemaining)} ngày</div>
                                ) : (
                                  <div className="text-xs bg-green-100 text-green-700 p-2 rounded mb-2 font-bold text-center">✓ Còn {daysRemaining} ngày</div>
                                )}
                                <button onClick={() => handleReturnClick(loan)} className="w-full px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition">Trả sớm</button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {returnModalOpen && selectedLoan && (
            <PartialReturnModal
              maxQuantity={selectedLoan.quantity}
              onConfirm={handleReturnConfirm}
              onCancel={() => { setReturnModalOpen(false); setSelectedLoan(null); }}
            />
          )}
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;
