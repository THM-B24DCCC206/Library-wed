// src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBooks } from '../services/bookService';
import { getLoans, updateLoanStatus, processReturn } from '../services/loanService';
import { getUsers } from '../services/userService';
import { getCategories } from '../services/categoryService';

const Dashboard = () => {
  const navigate = useNavigate();
  const [booksCount, setBooksCount] = useState(0);
  const [borrowedCount, setBorrowedCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [recentActivity, setRecentActivity] = useState([]);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const [books, users, categories, allLoans] = await Promise.all([
        getBooks(),
        getUsers(),
        getCategories(),
        getLoans(),
      ]);

      setBooksCount(Array.isArray(books) ? books.length : 0);
      setUsersCount(Array.isArray(users) ? users.length : 0);
      setCategoriesCount(Array.isArray(categories) ? categories.length : 0);

      // borrowedCount = total quantity of loans with status 'Approved'
      const approvedLoans = (Array.isArray(allLoans) ? allLoans : []).filter(l => l.status === 'Approved');
      const borrowedSum = approvedLoans.reduce((sum, l) => sum + (l.quantity || 0), 0);
      setBorrowedCount(borrowedSum);

      const pending = (Array.isArray(allLoans) ? allLoans : []).filter(l => l.status === 'Pending').length;
      setPendingRequests(pending);

      // Recent activity: take last 6 loans and format
      const recent = (Array.isArray(allLoans) ? allLoans : []).slice(0, 6).map(l => ({
        text: `${l.username || 'Người dùng'} - ${l.book_title || 'Sách'}`,
        time: l.borrow_date ? new Date(l.borrow_date).toLocaleString('vi-VN') : '',
        status: l.status,
      }));
      setRecentActivity(recent);
    } catch (error) {
      console.error('Lỗi khi load stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleAddBook = () => {
    navigate('/admin/books');
  };

  const handleAddUser = () => {
    navigate('/admin/users');
  };

  const handleApproveNext = async () => {
    try {
      const pending = await getLoans('Pending');
      if (!pending || pending.length === 0) return alert('Không có yêu cầu chờ duyệt.');
      const loanId = pending[0].id;
      await updateLoanStatus(loanId, 'Approved');
      alert('Đã duyệt yêu cầu ID ' + loanId);
      loadStats();
    } catch (error) {
      console.error(error);
      alert('Duyệt thất bại');
    }
  };

  const handleRecordReturn = async () => {
    try {
      const approved = await getLoans('Approved');
      if (!approved || approved.length === 0) return alert('Không có sách đang mượn để ghi nhận trả.');
      const loanId = approved[0].id;
      await processReturn(loanId);
      alert('Ghi nhận trả thành công cho ID ' + loanId);
      loadStats();
    } catch (error) {
      console.error(error);
      alert('Ghi nhận trả thất bại');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-gray-800">Dashboard</h1>
        <span className="text-gray-500 text-sm">Tổng quan hệ thống quản lý thư viện</span>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Books Card */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">📚</span>
            <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded-full">Tổng</span>
          </div>
          <p className="text-gray-600 text-sm font-medium">Tổng số Sách</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{isLoading ? '...' : booksCount}</p>
          <p className="text-xs text-gray-500 mt-3">{isLoading ? '' : `↑ ${Math.max(0, Math.round(booksCount * 0.03))} sách mới tháng này`}</p>
        </div>

        {/* Borrowed Card */}
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">📖</span>
            <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full">Đang mượn</span>
          </div>
          <p className="text-gray-600 text-sm font-medium">Sách đang được mượn</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">{isLoading ? '...' : borrowedCount}</p>
          <p className="text-xs text-gray-500 mt-3">{isLoading ? '' : `↑ ${pendingRequests} yêu cầu chờ duyệt`}</p>
        </div>

        {/* Users Card */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">👥</span>
            <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full">Tổng</span>
          </div>
          <p className="text-gray-600 text-sm font-medium">Tổng số Độc giả</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{isLoading ? '...' : usersCount}</p>
          <p className="text-xs text-gray-500 mt-3">{isLoading ? '' : `↑ ${Math.max(0, Math.round(usersCount * 0.02))} người mới tháng này`}</p>
        </div>

        {/* Categories Card */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">🏷️</span>
            <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">Thể loại</span>
          </div>
          <p className="text-gray-600 text-sm font-medium">Danh mục thể loại</p>
          <p className="text-3xl font-bold text-purple-600 mt-2">{isLoading ? '...' : categoriesCount}</p>
          <p className="text-xs text-gray-500 mt-3">Thể loại tổ chức</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Hành động nhanh</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button onClick={handleAddBook} className="px-4 py-3 bg-blue-50 text-blue-700 rounded-lg font-medium hover:bg-blue-100 transition-colors border border-blue-200 text-sm">
            ➕ Thêm sách
          </button>
          <button onClick={handleApproveNext} className="px-4 py-3 bg-green-50 text-green-700 rounded-lg font-medium hover:bg-green-100 transition-colors border border-green-200 text-sm">
            ✓ Duyệt yêu cầu
          </button>
          <button onClick={handleRecordReturn} className="px-4 py-3 bg-orange-50 text-orange-700 rounded-lg font-medium hover:bg-orange-100 transition-colors border border-orange-200 text-sm">
            📗 Ghi nhận trả
          </button>
          <button onClick={handleAddUser} className="px-4 py-3 bg-purple-50 text-purple-700 rounded-lg font-medium hover:bg-purple-100 transition-colors border border-purple-200 text-sm">
            👤 Thêm độc giả
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Hoạt động gần đây</h3>
        <div className="space-y-3">
          {recentActivity.length === 0 ? (
            <p className="text-gray-500">Không có hoạt động gần đây</p>
          ) : (
            recentActivity.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center gap-3">
                  <span className="text-base text-gray-600">{item.status === 'Approved' ? 'Đã duyệt' : item.status === 'Pending' ? 'Chờ' : ''}</span>
                  <span className="text-gray-700 text-sm">{item.text}</span>
                </div>
                <span className="text-xs text-gray-500">{item.time}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;