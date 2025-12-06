// frontend/src/services/userService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const getUsers = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/users`);
        return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        console.error('Lỗi khi gọi API users:', error);
        return [];
    }
};

export const getUserById = async (userId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/users/${userId}`);
        return response.data;
    } catch (error) {
        console.error(`Lỗi khi lấy user ID ${userId}:`, error);
        throw error;
    }
};

export const updateUser = async (userId, userData) => {
    try {
        const response = await axios.put(`${API_BASE_URL}/users/${userId}`, userData);
        return response.data;
    } catch (error) {
        console.error(`Lỗi khi cập nhật user ID ${userId}:`, error);
        throw error;
    }
};

export const deleteUser = async (userId) => {
    try {
        await axios.delete(`${API_BASE_URL}/users/${userId}`);
        return true;
    } catch (error) {
        console.error(`Lỗi khi xóa user ID ${userId}:`, error);
        throw error;
    }
};
