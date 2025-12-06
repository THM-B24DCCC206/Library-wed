// src/components/UserDetailModal.jsx (Đã sửa import)
import React from 'react';
import Modal from './Modal.jsx'; // SỬA: Import ngay bên cạnh trong components

// Dữ liệu mẫu về lịch sử mượn
const mockLoanHistory = [
    { id: 1, bookTitle: "Lữ Khách Ven Đường", borrowDate: "2024-11-01", expectedReturn: "2024-12-01", status: "Đang mượn" },
    { id: 2, bookTitle: "Góc Sân và Khoảng Trời", borrowDate: "2024-10-15", expectedReturn: "2024-11-15", status: "Đã trả" },
];

const UserDetailModal = ({ user, isOpen, onClose }) => {
    if (!user) return null; 

    const history = mockLoanHistory; 
    
    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={`Chi tiết Độc giả: ${user.name}`}
        >
            <div className="space-y-4">
                {/* Thông tin chung */}
                <div className="border-b pb-3">
                    <p className="text-lg font-semibold text-gray-700">Thông tin chung</p>
                    <p className ="text-sm" >Mã độc giả: <span className="font-medium text-indigo-600">{user.studentId}</span></p>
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
                                {history.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{item.bookTitle}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">{item.borrowDate}</td>
                                        <td className={`px-4 py-2 whitespace-nowrap text-sm font-semibold ${item.status === 'Đang mượn' ? 'text-orange-500' : 'text-green-500'}`}>
                                            {item.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default UserDetailModal;