// frontend/src/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authService'; // 👈 IMPORT SERVICE ĐĂNG KÝ

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (password !== confirmPassword) {
            alert("Mật khẩu xác nhận không khớp!");
            setIsLoading(false);
            return;
        }

        try {
            // 👈 GỌI API ĐĂNG KÝ THẬT
            await register(username, email, password, phone); 
            
            alert("Đăng ký thành công! Vui lòng đăng nhập.");
            navigate('/login'); 
        } catch (error) {
            // Xử lý lỗi trả về từ Backend (ví dụ: Email đã tồn tại)
            alert(error.response?.data?.message || "Đăng ký thất bại: Vui lòng kiểm tra thông tin.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
                <h2 className="text-3xl font-bold text-center mb-2 text-gray-800">Đăng ký Tài khoản</h2>
                <p className="text-center text-gray-500 mb-8">Tạo tài khoản độc giả mới.</p>

                <form onSubmit={handleRegister} className="space-y-4">
                    
                    {/* Trường Username */}
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 required">Tên đăng nhập</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            placeholder="Nguyễn Văn A"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    
                    {/* Trường Email */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 required">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="example@email.com"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Trường Số điện thoại */}
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 required">Số điện thoại</label>
                        <input
                            id="phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                            placeholder="0912345678"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Trường Mật khẩu */}
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 required">Mật khẩu</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    
                    {/* Trường Xác nhận mật khẩu */}
                    <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 required">Xác nhận mật khẩu</label>
                        <input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                        {password && confirmPassword && password !== confirmPassword && (
                            <p className="text-red-500 text-sm mt-1">Mật khẩu không khớp.</p>
                        )}
                    </div>

                    {/* Nút Đăng ký */}
                    <button
                        type="submit"
                        disabled={isLoading || password !== confirmPassword || !username || !email || !phone}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition shadow-lg disabled:bg-gray-400 mt-6"
                    >
                        {isLoading ? 'Đang xử lý...' : 'Đăng ký'}
                    </button>
                </form>

                <div className="text-center mt-6">
                    <p className="text-gray-600">
                        Đã có tài khoản?{' '}
                        <Link to="/login" className="text-blue-600 font-semibold hover:underline">
                            Đăng nhập
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;        