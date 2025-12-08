
import axios from 'axios';

const API_AUTH_URL = 'http://localhost:5000/api/auth'; 


const setAuthData = ({ token, user }) => {
    
    sessionStorage.setItem('user', JSON.stringify(user));
    sessionStorage.setItem('token', token);
};


export const register = async (username, email, password, phone) => {
    const response = await axios.post(`${API_AUTH_URL}/register`, {
        username,
        email,
        password,
        phone,
    });
    return response.data;
};


export const login = async (email, password) => {
    const response = await axios.post(`${API_AUTH_URL}/login`, {
        email,
        password,
    });
    
    
    setAuthData(response.data); 
    return response.data;
};


export const logout = () => {
    
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
};


export const getCurrentUser = () => {
    const user = sessionStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};