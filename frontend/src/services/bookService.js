// frontend/src/services/bookService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; 

export const getBooks = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/books`);
        return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        console.error('Lỗi khi gọi API books:', error);
        return []; 
    }
};

export const addBook = async (bookData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/books`, bookData);
        return response.data; 
    } catch (error) {
        console.error('Lỗi khi thêm sách:', error);
        throw error;
    }
};

// ... (Thêm updateBook và deleteBook nếu cần)
export const deleteBook = async (bookId) => {
    try {
        // Gọi API DELETE /api/books/:id
        await axios.delete(`${API_BASE_URL}/books/${bookId}`);
        return true; // Trả về true nếu xóa thành công
    } catch (error) {
        console.error(`Lỗi khi xóa sách ID ${bookId}:`, error);
        throw error;
    }
};
export const updateBook = async (bookId, bookData) => {
    try {
        // Gọi API PUT /api/books/:id
        const response = await axios.put(`${API_BASE_URL}/books/${bookId}`, bookData);
        return response.data;
    } catch (error) {
        console.error(`Lỗi khi cập nhật sách ID ${bookId}:`, error);
        throw error;
    }
};

export const getBookById = async (bookId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/books/${bookId}`);
        return response.data;
    } catch (error) {
        console.error(`Lỗi khi lấy sách ID ${bookId}:`, error);
        return null;
    }
};