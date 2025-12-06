// frontend/src/services/authService.js
import axios from 'axios';

const API_AUTH_URL = 'http://localhost:5000/api/auth'; 

/**
 * Hàm lưu token và user info vào Session Storage (phiên sẽ tự động xóa khi đóng trình duyệt)
 */
const setAuthData = ({ token, user }) => {
    // SỬ DỤNG SESSION STORAGE
    sessionStorage.setItem('user', JSON.stringify(user));
    sessionStorage.setItem('token', token);
};

/**
 * [CLIENT] Đăng ký
 */
export const register = async (username, email, password, phone) => {
    const response = await axios.post(`${API_AUTH_URL}/register`, {
        username,
        email,
        password,
        phone,
    });
    return response.data;
};

/**
 * [CLIENT] Đăng nhập
 */
export const login = async (email, password) => {
    const response = await axios.post(`${API_AUTH_URL}/login`, {
        email,
        password,
    });
    
    // Lưu token và user info vào Session Storage
    setAuthData(response.data); 
    return response.data;
};

/**
 * [CLIENT] Đăng xuất
 */
export const logout = () => {
    // Xóa vĩnh viễn khỏi Session Storage
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
};

/**
 * [CLIENT] Lấy thông tin user hiện tại
 */
export const getCurrentUser = () => {
    // Đọc từ Session Storage
    const user = sessionStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};