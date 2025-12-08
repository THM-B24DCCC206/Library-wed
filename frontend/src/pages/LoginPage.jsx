
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../services/authService'; 
import { useAuth } from '../components/AuthContext.jsx'; 

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    
    
    const { signIn } = useAuth(); 

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        try {
            const result = await login(email, password); 
            
            signIn(result.user); 
            
            alert(`Đăng nhập thành công! Chào mừng, ${result.user.username || result.user.email}.`);
            
            
            if (result.user.role === 'Admin') {
                navigate('/admin'); 
            } else {
                navigate('/'); 
            }
            
        } catch (error) {
           
            console.error('Login error:', error);
            alert(error.response?.data?.message || "Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
                <h2 className="text-3xl font-bold text-center mb-2 text-gray-800">Đăng nhập</h2>
                <p className="text-center text-gray-500 mb-6">Chào mừng bạn quay trở lại!</p>

                <form onSubmit={handleLogin} className="space-y-6">
                    {/* Trường Email */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 required">Email</label>
                        <div className="relative">
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="example@gmail.com"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Trường Mật khẩu */}
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1 required">Mật khẩu</label>
                        <div className="relative">
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            />
                            <Link to="/forgot-password" className="text-sm text-blue-600 hover:underline float-right mt-1 block">
                                Quên mật khẩu?
                            </Link>
                        </div>
                    </div>
                    
                    {/* Nút Đăng nhập */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition shadow-lg disabled:bg-gray-400"
                    >
                        {isLoading ? 'Đang xác thực...' : 'Đăng nhập'}
                    </button>
                </form>

                <div className="text-center mt-6">
                    <p className="text-gray-600">
                        Chưa có tài khoản?{' '}
                        <Link to="/register" className="text-blue-600 font-semibold hover:underline">
                            Đăng ký ngay
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;