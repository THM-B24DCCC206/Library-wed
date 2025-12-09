
import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard.jsx';
import Modal from '../components/Modal.jsx';
import LoanRequestForm from '../components/LoanRequestForm.jsx';
import { useSearch } from '../components/SearchContext.jsx'; 
import { getBooks } from '../services/bookService.js'; 

const BookCatalogPage = () => {
    const { searchTerm } = useSearch(); 
    const [books, setBooks] = useState([]); 
    const [isLoading, setIsLoading] = useState(true); 
    const [isLoanModalOpen, setIsLoanModalOpen] = useState(false); 
    const [bookToLoan, setBookToLoan] = useState(null);
    const [loanMessage, setLoanMessage] = useState('');

    // --- HÀM TẢI DỮ LIỆU SÁCH ---
    useEffect(() => {
        const fetchBooks = async () => {
            setIsLoading(true);
            try {
                const data = await getBooks();
                setBooks(Array.isArray(data) ? data : []); 
            } catch (error) {
                console.error("Lỗi tải sách từ API:", error);
                setBooks([]);
            }
            setIsLoading(false);
        };
        fetchBooks();
    }, []); 

    // --- LỌC SÁCH  ---
    const filteredBooks = Array.isArray(books) 
        ? books.filter(book =>
            (book.title && book.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (book.author && book.author.toLowerCase().includes(searchTerm.toLowerCase()))
        )
        : []; 

    // --- XỬ LÝ YÊU CẦU MƯỢN ---
    const handleBorrow = (bookId) => {
        const book = books.find(b => b.id === bookId);
        if (!book) return; 

        if (book.quantity <= 0) {
             setLoanMessage("Sách đã hết! Vui lòng chọn sách khác.");
             setIsLoanModalOpen(true);
             return;
        }
        setBookToLoan(book);
        setLoanMessage('');
        setIsLoanModalOpen(true);
    };

    const handleLoanSuccess = (message) => {
        setLoanMessage(message);
        // Cập nhật lại sách sau khi mượn thành công
        const fetchBooks = async () => {
            try {
                const data = await getBooks();
                setBooks(Array.isArray(data) ? data : []); 
            } catch (error) {
                console.error("Lỗi tải sách từ API:", error);
            }
        };
        fetchBooks();
    };

    return (
        <div className="p-6">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Tất cả Sách trong Thư viện</h1>
                <p className="text-gray-600 mb-4">Khám phá kho sách — tìm được là mượn ngay!</p>

                {/* Summary bar */}
                <div className="flex items-center justify-between mb-6 gap-4">
                    <div className="text-sm text-gray-600">Hiển thị <span className="font-semibold text-gray-800">{filteredBooks.length}</span> kết quả</div>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600 mr-2">Sắp xếp:</label>
                        <select className="text-sm p-2 border rounded-md bg-white">
                            <option value="new">Mới nhất</option>
                            <option value="popular">Phổ biến</option>
                            <option value="alpha">A → Z</option>
                        </select>
                    </div>
                </div>
            
            {/* Vùng hiển thị sách */}
            {isLoading ? (
                <p className="text-center text-lg mt-8">Đang tải danh mục sách...</p>
            ) : filteredBooks.length === 0 ? (
                <p className="text-center text-lg mt-8">
                    Không tìm thấy sách nào phù hợp với từ khóa "{searchTerm}".
                </p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {filteredBooks.map(book => (
                        <BookCard 
                            key={book.id} 
                            book={book} 
                            onBorrow={() => handleBorrow(book.id)} 
                            isAdminView={false} 
                        />
                    ))}
                </div>
            )}
            
            {/* MODAL Yêu cầu Mượn */}
            <Modal 
                isOpen={isLoanModalOpen} 
                onClose={() => setIsLoanModalOpen(false)}
                title={loanMessage ? "Thông báo" : "Yêu cầu Mượn Sách"}
            >
                {loanMessage ? (
                    <p className="text-center text-lg py-4">{loanMessage}</p>
                ) : bookToLoan && (
                    <LoanRequestForm
                        bookId={bookToLoan.id}
                        bookTitle={bookToLoan.title}
                        onClose={() => setIsLoanModalOpen(false)}
                        onSuccess={handleLoanSuccess}
                    />
                )}
            </Modal>
        </div>
    );
};

export default BookCatalogPage;