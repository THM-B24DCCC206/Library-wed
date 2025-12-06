// frontend/src/pages/LoanManagementPage.jsx
import React, { useState, useEffect } from 'react';
import { getLoans, updateLoanStatus, processReturn } from '../services/loanService.js';

const LoanManagementPage = () => {
    const [loans, setLoans] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [returnModalOpen, setReturnModalOpen] = useState(false);
    const [selectedLoan, setSelectedLoan] = useState(null); // kept but modal not used

    // --- FETCH LOANS ---
    const fetchLoans = async () => {
        setIsLoading(true);
        console.log('📍 Fetching loans...');
        const data = await getLoans();
        console.log('📍 Loans data:', data);
        setLoans(data);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchLoans();
    }, []);

    // --- FILTER LOANS ---
    const filteredLoans = loans.filter(loan => {
        const matchesStatus = filterStatus === 'All' || loan.status === filterStatus;
        const matchesSearch = 
            loan.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            loan.book_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            loan.email?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    // --- HANDLE STATUS UPDATE ---
    const handleStatusUpdate = async (loanId, newStatus) => {
        if (!window.confirm(`Bạn có chắc chắn muốn thực hiện hành động này?`)) {
            return;
        }

        try {
            if (newStatus === 'Returned') {
                await processReturn(loanId);
            } else {
                await updateLoanStatus(loanId, newStatus);
            }
            alert('Cập nhật thành công!');
            fetchLoans();
        } catch (error) {
            alert('Lỗi: ' + error.message);
        }
    };

    // --- HANDLE PARTIAL RETURN CONFIRM ---
    // no partial-return modal in original flow

    const getStatusBadge = (status) => {
        const configs = {
            'Pending': { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', label: '⏳ Chờ duyệt' },
            'Approved': { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', label: '✓ Đang mượn' },
            'Returned': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', label: '✓ Đã trả' },
            'Rejected': { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', label: '✕ Từ chối' },
        };
        const config = configs[status] || configs['Pending'];
        return config;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800">Quản lý Yêu cầu Mượn/Trả</h1>
                <span className="text-sm text-gray-500">Xem và xử lý các yêu cầu mượn sách</span>
            </div>

                {/* FILTER & SEARCH */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search Input */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">🔍 Tìm kiếm</label>
                            <input 
                                type="text"
                                placeholder="Tên, sách, email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>

                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">📊 Trạng thái</label>
                            <select 
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            >
                                <option value="All">Tất cả</option>
                                <option value="Pending">⏳ Chờ duyệt</option>
                                <option value="Approved">✓ Đang mượn</option>
                                <option value="Returned">✓ Đã trả</option>
                                <option value="Rejected">✕ Từ chối</option>
                            </select>
                        </div>

                        {/* Stats */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">📈 Tổng</label>
                            <div className="flex items-center space-x-2 text-2xl font-bold text-blue-600 mt-2">
                                <span>{filteredLoans.length}</span>
                                <span className="text-sm text-gray-500 font-normal">yêu cầu</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* LOADING / EMPTY STATE */}
                {isLoading ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">⏳ Đang tải dữ liệu...</p>
                    </div>
                ) : filteredLoans.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
                        <p className="text-gray-500 text-lg mb-2">📋 Không tìm thấy yêu cầu nào</p>
                        <p className="text-sm text-gray-400">Tất cả yêu cầu mượn sách đều đã được xử lý</p>
                    </div>
                ) : (
                    /* LOANS GRID */
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {filteredLoans.map((loan) => {
                            const status = getStatusBadge(loan.status);
                            const borrowDate = new Date(loan.borrow_date);
                            const dueDate = new Date(loan.due_date);
                            const today = new Date();
                            const daysRemaining = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                            const isOverdue = loan.status === 'Approved' && daysRemaining < 0;

                            return (
                                <div key={loan.id} className={`bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 ${status.border}`}>
                                    <div className="p-6">
                                        {/* Header */}
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex-1">
                                                <h3 className="text-lg font-bold text-gray-900">{loan.book_title}</h3>
                                                <p className="text-sm text-gray-500">Tác giả: {loan.author}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${status.bg} ${status.text} border ${status.border}`}>
                                                {status.label}
                                            </span>
                                        </div>

                                        {/* User Info */}
                                        <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm space-y-1">
                                            <p className="text-gray-600"><strong>👤 Người mượn:</strong> {loan.username}</p>
                                            <p className="text-gray-600"><strong>📧 Email:</strong> {loan.email}</p>
                                            <p className="text-gray-600"><strong>📕 Số lượng:</strong> {loan.quantity} quyển</p>
                                        </div>

                                        {/* Dates */}
                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <div className="bg-blue-50 rounded p-3 text-xs">
                                                <p className="text-gray-600">Ngày mượn</p>
                                                <p className="font-semibold text-gray-900">{borrowDate.toLocaleDateString('vi-VN')}</p>
                                            </div>
                                            <div className="bg-red-50 rounded p-3 text-xs">
                                                <p className="text-gray-600">Ngày trả dự kiến</p>
                                                <p className="font-semibold text-gray-900">{dueDate.toLocaleDateString('vi-VN')}</p>
                                            </div>
                                        </div>

                                        {/* Days Remaining */}
                                        {loan.status === 'Approved' && (
                                            <div className={`rounded p-3 mb-4 text-xs font-semibold ${
                                                isOverdue ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                            }`}>
                                                {isOverdue ? `⚠️ Quá hạn ${Math.abs(daysRemaining)} ngày` : `✓ Còn ${daysRemaining} ngày`}
                                            </div>
                                        )}

                                        {/* ID */}
                                        <p className="text-xs text-gray-400 mb-4">Mã: {loan.id}</p>

                                        {/* Actions */}
                                        <div className="flex gap-2 flex-wrap">
                                            {loan.status === 'Pending' && (
                                                <>
                                                    <button 
                                                        onClick={() => handleStatusUpdate(loan.id, 'Approved')}
                                                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm transition-colors"
                                                    >
                                                        ✓ Duyệt
                                                    </button>
                                                    <button 
                                                        onClick={() => handleStatusUpdate(loan.id, 'Rejected')}
                                                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm transition-colors"
                                                    >
                                                        ✕ Từ chối
                                                    </button>
                                                </>
                                            )}
                                            {loan.status === 'Approved' && (
                                                <button 
                                                    onClick={() => handleStatusUpdate(loan.id, 'Returned')}
                                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors"
                                                >
                                                    📗 Ghi nhận trả sách
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* no partial return modal */}
        </div>
    );
};


export default LoanManagementPage;