
import React, { useState, useEffect } from 'react';
import Modal from './Modal.jsx'; 
import { getLoans } from '../services/loanService.js';

const UserDetailModal = ({ user, isOpen, onClose }) => {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        if (user && isOpen) {
            const loadLoanHistory = async () => {
                try {
                    const loans = await getLoans();
                    setHistory(loans);
                } catch (error) {
                    console.error('Lỗi tải lịch sử mượn:', error);
                    setHistory([]);
                }
            };
            loadLoanHistory();
        }
    }, [user, isOpen]);

    if (!user) return null; 
    
    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={`Chi tiết Độc giả`}
        >
            <div className="space-y-4">
                {/* Thông tin chung */}
                <div className="border-b pb-3">
                    <p className="text-lg font-semibold text-gray-700">Thông tin chung</p>
                    <p className="text-sm">Email: {user.email}</p>
                    <p className="text-sm">Sách đang mượn: <span className="font-medium text-red-600">{user.loanCount}</span></p>
                </div>

                {/* Lịch sử Mượn/Đọc */}
                <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Lịch sử Mượn sách</h4>
                    <div className="max-h-60 overflow-y-auto border rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Tên sách</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Ngày mượn</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {history && history.length > 0 ? (
                                    history.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{item.book_title || item.bookTitle}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">{item.borrow_date || item.borrowDate}</td>
                                            <td className={`px-4 py-2 whitespace-nowrap text-sm font-semibold ${item.status === 'Approved' ? 'text-orange-500' : 'text-green-500'}`}>
                                                {item.status}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="px-4 py-2 text-center text-sm text-gray-500">Không có dữ liệu</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default UserDetailModal;