import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getLoans, processReturn, updateDueDate } from '../services/loanService';
import PartialReturnModal from '../components/PartialReturnModal';

const LoanHistoryPage = () => {
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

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

    if (user?.id) {
      fetchUserLoans();
    }
  }, [user?.id]);

  const getStatusConfig = (status) => {
    const configs = {
      'Pending': { color: 'bg-orange-100', textColor: 'text-orange-600', label: '⏳ Chờ duyệt' },
      'Approved': { color: 'bg-green-100', textColor: 'text-green-600', label: '✓ Đang mượn' },
      'Returned': { color: 'bg-blue-100', textColor: 'text-blue-600', label: '✓ Đã trả' },
      'Rejected': { color: 'bg-red-100', textColor: 'text-red-600', label: '✕ Từ chối' },
    };
    return configs[status] || configs['Pending'];
  };

  // Open modal to choose partial/full return
  const handleReturnClick = (loan) => {
    setSelectedLoan(loan);
    setReturnModalOpen(true);
  };

  const handleReturnConfirm = async (quantity) => {
    setReturnModalOpen(false);
    try {
      await processReturn(selectedLoan.id, quantity);
      alert('Ghi nhận trả thành công.');
      const allLoans = await getLoans();
      const userLoans = allLoans.filter(l => l.user_id === user.id);
      setLoans(userLoans);
    } catch (err) {
      console.error(err);
      alert('Trả sách thất bại: ' + (err.response?.data?.message || err.message));
    } finally {
      setSelectedLoan(null);
    }
  };

  // Xóa 1 mục lịch sử trên giao diện (client-side)
  const handleDeleteLoan = async (loanId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa mục lịch sử mượn này không ?')) return;
    // Hiện tại backend không có endpoint DELETE /api/loans/:id, nên ta xóa client-side
    setLoans(prev => prev.filter(l => l.id !== loanId));
  };

  // Thay đổi ngày trả
  const handleEditDueDate = async (loan) => {
    // Prompt user for new date in YYYY-MM-DD format (prefill current due_date)
    const current = loan.due_date ? new Date(loan.due_date).toISOString().slice(0,10) : '';
    const input = window.prompt('Nhập ngày trả mới (YYYY-MM-DD):', current);
    if (!input) return;
    // Basic validation YYYY-MM-DD
    const iso = input.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      alert('Định dạng ngày không hợp lệ. Vui lòng dùng YYYY-MM-DD.');
      return;
    }
    try {
      await updateDueDate(loan.id, iso);
      // reload loans
      const allLoans = await getLoans();
      const userLoans = allLoans.filter(l => l.user_id === user.id);
      setLoans(userLoans);
      alert('Cập nhật ngày trả thành công.');
    } catch (err) {
      console.error(err);
      alert('Cập nhật ngày trả thất bại: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📚 Lịch sử mượn sách</h1>
          <p className="text-gray-600">Xem tất cả các yêu cầu mượn sách của bạn</p>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Đang tải dữ liệu...</p>
          </div>
        ) : loans.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C6.5 6.253 2 10.998 2 17.25m20-11.002c-3.5 0-8 4.745-8 11.002" />
            </svg>
            <p className="text-lg text-gray-600">Bạn chưa mượn sách nào</p>
            <p className="text-sm text-gray-500 mt-2">Hãy vào mục "Thư viện" để mượn sách!</p>
            <button 
              onClick={() => navigate('/')}
              className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Xem thư viện
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {loans.map((loan) => {
              const status = getStatusConfig(loan.status);
              const borrowDate = new Date(loan.borrow_date);
              const dueDate = new Date(loan.due_date);
              const today = new Date();
              const daysRemaining = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
              const isOverdue = loan.status === 'Approved' && daysRemaining < 0;

              return (
                <div key={loan.id} className="relative bg-white rounded-xl shadow-sm hover:shadow-lg transition-all overflow-hidden border border-gray-100">
                  {/* Delete X positioned top-right */}
                  <button
                    onClick={() => handleDeleteLoan(loan.id)}
                    className="absolute right-3 top-3 inline-flex items-center justify-center w-7 h-7 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                    title="Xóa lịch sử"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>

                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 gap-4">
                    
                    {/* Book Info with Cover */}
                    <div className="flex-1 w-full md:w-auto">
                      <div className="flex items-start gap-4">
                        {/* Book Cover */}
                        <div className="w-20 h-28 flex-shrink-0 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg shadow-sm flex items-center justify-center overflow-hidden border border-gray-200">
                          {loan.cover_url ? (
                            <img 
                              src={loan.cover_url} 
                              alt={loan.book_title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <svg className="w-10 h-10 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
                            </svg>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-gray-900 line-clamp-2">{loan.book_title}</h3>
                          <p className="text-sm text-gray-600 mt-1">Tác giả: <span className="font-medium text-gray-800">{loan.author}</span></p>
                          <p className="text-sm text-gray-600 mt-1">Số lượng: <span className="font-bold text-blue-600 text-base">{loan.quantity} quyển</span></p>
                          <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                            <div className="bg-blue-50 rounded-lg p-2">
                              <p className="text-gray-600 text-xs">Ngày mượn</p>
                              <p className="font-semibold text-gray-900">{borrowDate.toLocaleDateString('vi-VN')}</p>
                            </div>
                            <div className="bg-red-50 rounded-lg p-2 relative">
                              <p className="text-gray-600 text-xs">Ngày trả</p>
                              <div className="flex items-center justify-between">
                                <p className="font-semibold text-gray-900">{dueDate.toLocaleDateString('vi-VN')}</p>
                                <button
                                  onClick={() => handleEditDueDate(loan)}
                                  className="ml-2 inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-500 hover:text-indigo-700 hover:bg-indigo-50 transition"
                                  title="Chỉnh ngày trả"
                                >
                                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 20h9" />
                                    <path d="M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4 12.5-12.5z" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status & Days */}
                    <div className="w-full md:w-auto md:text-right flex md:flex-col gap-3 md:gap-2">
                      <span className={`inline-block px-4 py-2 rounded-full text-xs font-bold ${status.color} ${status.textColor}`}>
                        {status.label}
                      </span>
                      
                      {loan.status === 'Approved' && (
                        <div className={`text-xs font-bold py-2 px-3 rounded-lg ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {isOverdue ? `⚠️ Quá hạn ${Math.abs(daysRemaining)} ngày` : `✓ Còn ${daysRemaining} ngày`}
                        </div>
                      )}

                      <p className="text-xs text-gray-500 py-2">Mã: <span className="font-mono font-medium text-gray-700">{loan.id}</span></p>
                      {loan.status === 'Approved' && (
                        <div className="mt-2">
                          <button
                            onClick={() => handleReturnClick(loan)}
                            className="px-3 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
                          >Trả sớm</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal trả sách sớm (trả một phần hoặc toàn bộ) */}
        {returnModalOpen && selectedLoan && (
          <PartialReturnModal
            maxQuantity={selectedLoan.quantity}
            onConfirm={handleReturnConfirm}
            onCancel={() => {
              setReturnModalOpen(false);
              setSelectedLoan(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default LoanHistoryPage;
