// src/components/BookCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Component hiển thị thông tin sách dưới dạng thẻ (Card)
 * @param {object} book - Dữ liệu sách (từ API Backend).
 * @param {function} onBorrow - Hàm xử lý khi người dùng bấm nút Mượn.
 * @param {boolean} isAdminView - Nếu true, hiển thị nút Quản lý.
 */
const BookCard = ({ book, onBorrow, onManage, isAdminView = false }) => {
    const quantity = book.available_quantity || 0; 
    const isOutOfStock = quantity <= 0;

    return (
        // Thẻ bao bọc: Hiệu ứng "nổi" khi di chuột
        <div className="group bg-white rounded-xl shadow-lg hover:shadow-2xl 
                        transform hover:-translate-y-1 transition-all duration-300 
                        overflow-hidden border border-gray-100 cursor-pointer">
            
            {/* Ảnh bìa */}
            <Link to={`/books/${book.id}`} className="block overflow-hidden h-72">
                <img 
                    src={book.cover_url || 'https://via.placeholder.com/400x600?text=No+Image'} 
                    alt={book.title} 
                    // Hiệu ứng phóng to ảnh
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    onError={(e) => e.target.src = 'https://via.placeholder.com/400x600?text=Image+Missing'}
                />
            </Link>
            
            <div className="p-4 flex flex-col justify-between h-auto">
                {/* Tiêu đề */}
                <Link to={`/books/${book.id}`} className="block">
                    <h3 className="text-lg font-extrabold text-gray-900 line-clamp-2 
                                   hover:text-indigo-700 transition duration-150">
                        {book.title}
                    </h3>
                </Link>
                
                {/* Thông tin phụ */}
                <p className="text-sm text-gray-500 mt-1">
                    Tác giả: <span className="font-medium text-gray-700">{book.author}</span>
                </p>
                
                {/* Badge Trạng thái tồn kho */}
                <p className={`text-sm font-semibold mt-3 px-2 py-0.5 inline-block w-fit rounded-full 
                                ${isOutOfStock ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {isOutOfStock ? 'Đã hết sách' : `Còn: ${quantity} quyển`}
                </p>

                {/* --- Khu vực Nút Hành động --- */}
                <div className="mt-4">
                    {isAdminView ? (
                        // ADMIN VIEW: Nút Quản lý/Chỉnh sửa
                        <div className="flex space-x-2">
                            <button
                                onClick={() => onManage(book)}
                                className="flex-1 py-2 rounded-lg font-semibold text-sm bg-yellow-500 text-white hover:bg-yellow-600 transition-colors" 
                            >
                                ⚙️ Sửa
                            </button>
                            <button 
                                onClick={() => alert(`Xóa sách ID: ${book.id}`)}
                                className="py-2 px-3 rounded-lg font-semibold text-sm bg-red-500 text-white hover:bg-red-600 transition-colors" 
                            >
                                🗑️
                            </button>
                        </div>
                    ) : (
                        // CLIENT VIEW: Nút Mượn ngay
                        <button
                            onClick={() => onBorrow(book.id)}
                            disabled={isOutOfStock}
                            className={`w-full py-2 rounded-full font-semibold transition duration-150 shadow-md 
                                ${isOutOfStock 
                                    ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700'}`
                            }
                        >
                            {isOutOfStock ? 'Hết sách' : 'Mượn ngay'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookCard;