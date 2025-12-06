// frontend/src/components/LoanRequestForm.jsx
import React, { useState, useEffect } from 'react';
import { requestLoan } from '../services/loanService.js';
import { useAuth } from './AuthContext.jsx';
import { getUserById } from '../services/userService';
import { getBookById } from '../services/bookService';

const LoanRequestForm = ({ bookId, bookTitle, onClose, onSuccess }) => {
    const { user } = useAuth();
    
    const [quantity, setQuantity] = useState(1);
    const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    const [isLoading, setIsLoading] = useState(false);
    const [userInfo, setUserInfo] = useState(null);
    const [bookInfo, setBookInfo] = useState(null);
    const [maxAllowed, setMaxAllowed] = useState(10);

    useEffect(() => {
        const loadContext = async () => {
            if (!user?.id) return;
            try {
                const u = await getUserById(user.id);
                setUserInfo(u || null);
                const b = await getBookById(bookId);
                setBookInfo(b || null);
                const remainingQuota = (u?.loan_quota ?? 0) - (u?.current_loans ?? 0);
                const available = b?.available_quantity ?? 0;
                const allowed = Math.max(0, Math.min(10, remainingQuota, available));
                setMaxAllowed(allowed);
                if (allowed < 1) {
                    setQuantity(0);
                } else {
                    setQuantity(prev => Math.min(Math.max(1, prev), allowed));
                }
            } catch (err) {
                console.error('Lỗi khi lấy thông tin contextual:', err);
            }
        };
        loadContext();
    }, [user?.id, bookId]);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user) {
            alert('Vui lòng đăng nhập để mượn sách!');
            return;
        }
        
        setIsLoading(true);

        // final client-side check for quota/stock
        const remainingQuota = (userInfo?.loan_quota ?? 0) - (userInfo?.current_loans ?? 0);
        const available = bookInfo?.available_quantity ?? 0;
        const allowed = Math.max(0, Math.min(10, remainingQuota, available));
        if (allowed <= 0) {
            alert('Bạn không thể mượn sách vào lúc này (hết hạn mức hoặc hết sách). Vui lòng trả sách hoặc thử lại sau.');
            setIsLoading(false);
            return;
        }
        if (quantity > allowed) {
            alert(`Bạn chỉ có thể mượn tối đa ${allowed} quyển hiện tại. Vui lòng điều chỉnh số lượng.`);
            setIsLoading(false);
            return;
        }

        try {
            const loanDetails = {
                bookId: bookId,
                userId: user.id,
                quantity,
                dueDate: dueDate, 
            };
            
            await requestLoan(loanDetails);
            onSuccess(`Yêu cầu mượn sách "${bookTitle}" đã được gửi thành công. Admin sẽ xem xét và duyệt yêu cầu của bạn.`);
        } catch (error) {
            let message = 'Lỗi gửi yêu cầu. ';
            message += error.response?.data?.message || "Không thể kết nối đến máy chủ.";
            alert(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Thông tin sách */}
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-600">Sách: <span className="font-bold text-gray-800">{bookTitle}</span></p>
            </div>

            {/* Thông tin người mượn */}
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <p className="text-sm text-gray-600">Bạn: <span className="font-bold text-gray-800">{user?.username}</span></p>
                <p className="text-sm text-gray-600">Email: <span className="font-semibold text-gray-700">{user?.email}</span></p>
            </div>

            {/* Số lượng */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Số lượng</label>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setQuantity(prev => Math.max(maxAllowed > 0 ? 1 : 0, prev - 1))}
                        disabled={maxAllowed <= 0 || quantity <= (maxAllowed > 0 ? 1 : 0)}
                        className={`px-4 py-2 rounded-md font-bold text-lg transition-colors ${maxAllowed <= 0 ? 'bg-gray-200 cursor-not-allowed' : 'bg-gray-200 hover:bg-gray-300'}`}
                    >
                        −
                    </button>
                    <input 
                        type="number" 
                        value={quantity} 
                        onChange={e => {
                            const raw = parseInt(e.target.value);
                            const minVal = maxAllowed > 0 ? 1 : 0;
                            const maxVal = Math.max(0, maxAllowed);
                            if (isNaN(raw)) return;
                            if (raw < minVal) setQuantity(minVal);
                            else if (raw > maxVal) setQuantity(maxVal);
                            else setQuantity(raw);
                        }} 
                        min={maxAllowed > 0 ? 1 : 0} 
                        max={Math.max(0, maxAllowed)}
                        disabled={maxAllowed <= 0}
                        className="flex-1 p-2 border border-gray-300 rounded-md text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                        required 
                    />
                    <button
                        type="button"
                        onClick={() => setQuantity(prev => Math.min(maxAllowed, prev + 1))}
                        disabled={maxAllowed <= 0 || quantity >= maxAllowed}
                        className={`px-4 py-2 rounded-md font-bold text-lg transition-colors ${maxAllowed <= 0 ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
                    >
                        +
                    </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Quota còn lại: {(userInfo?.loan_quota ?? '-') - (userInfo?.current_loans ?? '-') } | Tồn kho: {bookInfo?.available_quantity ?? '-'}</p>
                {maxAllowed <= 0 && (
                    <p className="text-sm text-red-600 mt-2">Bạn đã đạt hạn mức mượn hoặc sách đã hết. Vui lòng trả sách trước khi mượn thêm.</p>
                )}
            </div>

            {/* Ngày trả */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày trả dự kiến</label>
                <input 
                    type="date" 
                    value={dueDate} 
                    onChange={e => setDueDate(e.target.value)} 
                    className="w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                    required 
                />
            </div>

            {/* Nút gửi */}
            <button
                type="submit"
                disabled={isLoading || maxAllowed <= 0}
                className="w-full py-2 px-4 bg-indigo-600 text-white rounded-lg font-semibold text-sm
                           hover:bg-indigo-700 disabled:bg-gray-400 transition duration-150 mt-2"
            >
                {isLoading ? '⏳ Đang gửi...' : (maxAllowed <= 0 ? 'Không thể gửi (hết hạn mức/kho)' : '✓ Gửi yêu cầu')} 
            </button>
        </form>
    );                                  
};

export default LoanRequestForm