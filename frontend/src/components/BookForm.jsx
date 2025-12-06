// src/components/Book/BookForm.jsx
import React, { useState, useEffect } from 'react';
import { getCategories } from '../services/categoryService.js';

const initialBookState = {
  id: undefined,
  title: '',
  author: '',
  category_id: null, 
  isbn: '',
  total_quantity: 1,
  description: '',
  cover_url: 'https://via.placeholder.com/150/0e842e',
};

const BookForm = ({ bookToEdit, onSubmit, onClose }) => {
  const [formData, setFormData] = useState(initialBookState);
  const isEditing = !!bookToEdit; 
  // Lấy dữ liệu sách hiện tại nếu đang chỉnh sửa
  useEffect(() => {
    let mounted = true;
    const applyEdit = async () => {
      if (!isEditing) {
        setFormData(initialBookState);
        return;
      }

      // Nếu đang chỉnh sửa, map dữ liệu trả về từ backend sang formData
      const incoming = bookToEdit || {};
      const data = { ...initialBookState };
      data.id = incoming.id;
      data.title = incoming.title || '';
      data.author = incoming.author || '';
      data.isbn = incoming.isbn || incoming.ISBN || '';
      // prefer total_quantity, nếu không có thì fallback vào available_quantity
      data.total_quantity = incoming.total_quantity ?? incoming.totalQuantity ?? incoming.total ?? incoming.available_quantity ?? 1;
      data.description = incoming.description || '';
      data.cover_url = incoming.cover_url || incoming.coverImageUrl || initialBookState.cover_url;

      // Nếu backend trả category_id thì dùng thẳng, còn nếu chỉ có category_name sẽ map sau khi load categories
      data.category_id = incoming.category_id ?? null;

      setFormData(data);
    };

    applyEdit();

    return () => { mounted = false; };
  }, [bookToEdit, isEditing]);

  // Load categories for select
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const cats = await getCategories();
      if (!mounted) return;
      setCategories(cats);

      
      setFormData(prev => ({
        ...prev,
        category_id: prev.category_id ?? (cats[0]?.id ?? null),
      }));
    };
    load();
    return () => { mounted = false; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'total_quantity' ? parseInt(value, 10) : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: formData.title,
      author: formData.author,
      category_id: formData.category_id ? parseInt(formData.category_id, 10) : null,
      total_quantity: parseInt(formData.total_quantity, 10) || 1,
      cover_url: formData.cover_url,
      description: formData.description,
      id: formData.id,
    };

    onSubmit(payload, isEditing);
    onClose(); 
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Tiêu đề Sách */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Tiêu đề Sách *</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Tác giả */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Tác giả *</label>
        <input
          type="text"
          name="author"
          value={formData.author}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Thể loại  */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Thể loại</label>
        <select
          name="category_id"
          value={formData.category_id ?? ''}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {categories.length === 0 ? (
            <option value="">(Không có thể loại)</option>
          ) : (
            categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.category_name}</option>
            ))
          )}
        </select>
      </div>

      {/* Số lượng và ISBN (Trên cùng một dòng) */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Số lượng *</label>
          <input
              type="number"
              name="total_quantity"
              value={formData.total_quantity}
              onChange={handleChange}
              required
              min="1"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Mã ISBN</label>
          <input
            type="text"
            name="isbn"
            value={formData.isbn}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
      
      {/* Mô tả */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Mô tả</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
        ></textarea>
      </div>
      
      {/* Nút Submit */}
      <div className="pt-4 border-t border-gray-100 flex justify-end space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Hủy
        </button>
        <button
          type="submit"
          className={`py-2 px-4 rounded-md shadow-sm text-sm font-medium text-white 
            ${isEditing ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {isEditing ? 'Lưu Thay Đổi' : 'Thêm Sách Mới'}
        </button>
      </div>
    </form>
  );
};

export default BookForm;