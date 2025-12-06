// src/components/Footer.jsx
import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-gray-800 text-white mt-12 py-8">
            <div className="container mx-auto px-8 text-center">
                <p className="text-xl font-bold mb-2">Thư Viện Số LIB MNG</p>
                <p className="text-sm text-gray-400">© 2025. Tất cả quyền được bảo lưu.</p>
                <div className="mt-4 space-x-4 text-sm">
                    <a href="#" className="hover:text-indigo-400">Điều khoản</a>
                    <a href="#" className="hover:text-indigo-400">Liên hệ</a>
                    <a href="#" className="hover:text-indigo-400">Hỗ trợ</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;