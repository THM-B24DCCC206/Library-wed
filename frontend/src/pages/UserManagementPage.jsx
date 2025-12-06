// src/pages/UserManagementPage.jsx
import React, { useState, useEffect } from 'react';
import UserDetailModal from '../components/UserDetailModal.jsx';
import { getUsers, deleteUser, updateUser } from '../services/userService';

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false); 
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch users khi component mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const data = await getUsers();
        setUsers(data);
      } catch (error) {
        console.error('Lỗi khi lấy danh sách user:', error);
        alert('Lỗi khi tải danh sách user');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUsers();
  }, []);

  // Xử lý khi nhấn Xem Chi tiết
  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };
  
  // Xử lý thay đổi vai trò
  const handleRoleChange = async (userId, newRole) => {
    try {
      const user = users.find(u => u.id === userId);
      await updateUser(userId, { ...user, role: newRole });
      
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));
      alert('Cập nhật vai trò thành công!');
    } catch (error) {
      console.error('Lỗi cập nhật vai trò:', error);
      alert('Lỗi cập nhật vai trò');
    }
  };

  // Xử lý xóa user
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Bạn có chắc muốn xóa user này?')) {
      return;
    }
    
    try {
      await deleteUser(userId);
      setUsers(users.filter(u => u.id !== userId));
      alert('Xóa user thành công!');
    } catch (error) {
      console.error('Lỗi xóa user:', error);
      alert('Lỗi xóa user');
    }
  };

  // Filter users theo tìm kiếm
  const filteredUsers = users.filter(user =>
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-800">Quản lý Người đọc</h2>
        <button className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors shadow-sm">
          + Thêm Tài Khoản
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <input
          type="text"
          placeholder="🔍 Tìm kiếm theo tên hoặc email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-500">⏳ Đang tải dữ liệu...</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">MÃ ĐỘC GIÃ</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">TÊN</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">EMAIL</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">QUYỀN</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">ĐANG MƯỢN</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">HÀNH ĐỘNG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">CD{user.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{user.username}</td>
                    <td className="px-6 py-4 text-sm text-blue-600">{user.email}</td>
                    <td className="px-6 py-4 text-sm">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="User">User</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-orange-600">{user.current_loans || 0}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleViewDetails(user)}
                        className="px-3 py-1 text-xs bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 font-medium transition-colors border border-blue-200"
                      >
                        👁️ Xem
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="px-3 py-1 text-xs bg-red-50 text-red-700 rounded-md hover:bg-red-100 font-medium transition-colors border border-red-200"
                      >
                        🗑️ Xóa
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    Không tìm thấy người dùng nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Chi tiết Người dùng */}
      <UserDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={selectedUser}
      />
    </div>
  );
};

export default UserManagementPage;