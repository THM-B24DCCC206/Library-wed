// frontend/src/pages/CategoryManagementPage.jsx
import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal.jsx';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/categoryService.js';

const CategoryManagementPage = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');

  const load = async () => {
    setIsLoading(true);
    try {
      const data = await getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Lỗi khi tải categories:', error);
      setCategories([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setName(''); setIsModalOpen(true); };
  const openEdit = (cat) => { setEditing(cat); setName(cat.category_name); setIsModalOpen(true); };

  const handleSave = async () => {
    try {
      if (editing) {
        await updateCategory(editing.id, name);
        alert('Cập nhật thể loại thành công');
      } else {
        await createCategory(name);
        alert('Tạo thể loại thành công');
      }
      setIsModalOpen(false);
      load();
    } catch (error) {
      alert('Lỗi khi lưu thể loại: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Xóa thể loại "${cat.category_name}"?`)) return;
    try {
      await deleteCategory(cat.id);
      alert('Xóa thành công');
      load();
    } catch (error) {
      alert('Lỗi khi xóa thể loại: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-800">Quản lý Thể loại</h2>
        <button onClick={openCreate} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm">
          + Thêm thể loại
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <span className="text-gray-500">⏳ Đang tải...</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
          <p className="text-gray-500 text-lg">📋 Chưa có thể loại nào</p>
          <button onClick={openCreate} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">
            Thêm thể loại đầu tiên
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Tên thể loại</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map(cat => (
                <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">#{cat.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{cat.category_name}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => openEdit(cat)} className="px-3 py-1 text-xs bg-yellow-50 text-yellow-700 rounded-md hover:bg-yellow-100 font-medium transition-colors border border-yellow-200">
                      ✏️ Sửa
                    </button>
                    <button onClick={() => handleDelete(cat)} className="px-3 py-1 text-xs bg-red-50 text-red-700 rounded-md hover:bg-red-100 font-medium transition-colors border border-red-200">
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editing ? '✏️ Sửa thể loại' : '➕ Thêm thể loại'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tên thể loại *</label>
            <input 
              autoFocus
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="Nhập tên thể loại..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors text-sm">
              Hủy
            </button>
            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors text-sm">
              💾 Lưu
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CategoryManagementPage;
