// frontend/src/services/categoryService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const getCategories = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/categories`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.error('Lỗi khi lấy categories:', error);
    return [];
  }
};

export const createCategory = async (categoryName) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/categories`, { category_name: categoryName });
    return response.data;
  } catch (error) {
    console.error('Lỗi khi tạo category:', error);
    throw error;
  }
};

export const updateCategory = async (categoryId, categoryName) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/categories/${categoryId}`, { category_name: categoryName });
    return response.data;
  } catch (error) {
    console.error('Lỗi khi cập nhật category:', error);
    throw error;
  }
};

export const deleteCategory = async (categoryId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/categories/${categoryId}`);
    return response.data;
  } catch (error) {
    console.error('Lỗi khi xóa category:', error);
    throw error;
  }
};
