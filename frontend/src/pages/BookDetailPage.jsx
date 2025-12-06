// frontend/src/pages/BookDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import LoanRequestForm from '../components/LoanRequestForm.jsx'; 
import Modal from '../components/Modal.jsx';
import { getBooks } from '../services/bookService.js'; 

const BookDetailPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [book, setBook] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Dữ liệu chi tiết mẫu (dùng tạm nếu thiếu từ DB)
    const mockDetails = {
        publisher: "Nhà xuất bản Văn Học",
        company: "SBOOKS",
        pages: 300,
        year: 2019,
        language: "Tiếng Việt",
        description: "Mỗi một người bước đến cuối cuộc đời mình đều có ý nghĩa và giá trị khác nhau. Họ như là một lữ khách, dù cho có ở lại với mình đến hết cuộc đời hay không. Tâm An cũng vậy, cậu luôn cho mình là một lữ khách. Với bất cứ nơi nào Tâm An đi đến, cậu sẽ góp nhặt từng mảnh chuyện thường ngày trong cuộc hành trình của mình rồi viết nên 'Lữ khách ven đường'."
    };

    // --- TẢI DỮ LIỆU SÁCH ---
    useEffect(() => {
        const fetchBookDetails = async () => {
            setIsLoading(true);
            try {
                const allBooks = await getBooks(); 
                const foundBook = allBooks.find(b => String(b.id) === id); 

                if (foundBook) {
                    setBook(foundBook);
                } else {
                    alert('Sách không tồn tại!');
                    navigate('/'); 
                }
            } catch (error) {
                console.error("Lỗi khi tải chi tiết sách:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchBookDetails();
    }, [id, navigate]); 

    if (isLoading) {
        return <p className="text-lg text-center mt-8">Đang tải thông tin chi tiết sách...</p>;
    }

    if (!book) {
        return null;
    }

    // Gộp thông tin chi tiết
    const details = { ...mockDetails, ...book };
    const isAvailable = details.available_quantity > 0;

    const handleLoanSuccess = (message) => {
        alert(message);
    };

    return (
        <div className="p-8 bg-white rounded-lg shadow-2xl min-h-screen">
            
            <div className="flex flex-col md:flex-row gap-12">
                
                {/* 1. Vùng Ảnh bìa */}
                <div className="md:w-1/3 flex-shrink-0">
                    <img 
                        src={details.cover_url || 'https://via. placeholder.com/400x600?text=No+Image'} 
                        alt={details.title} 
                        className="w-full max-w-sm rounded-xl shadow-2xl mx-auto"
                    />
                </div>

                {/* 2. Vùng Tiêu đề và Chi tiết/Form */}
                <div className="md:w-2/3">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{details.title}</h1>
                    <p className="text-xl text-gray-600 font-semibold mb-6 border-b pb-4">Tác giả: {details.author}</p>
                    
                    {/* Bảng Chi tiết */}
                    <div className="bg-gray-50 p-6 rounded-lg mb-8 shadow-inner">
                        <h2 className="text-xl font-bold text-indigo-700 mb-4">Thông tin Chi tiết</h2>
                        <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                            <p className="font-semibold text-gray-700">Nhà xuất bản:</p><p className="text-gray-600">{details.publisher || 'N/A'}</p>
                            <p className="font-semibold text-gray-700">Công ty phát hành:</p><p className="text-gray-600">{details.company || 'N/A'}</p>
                            <p className="font-semibold text-gray-700">Số trang:</p><p className="text-gray-600">{details.pages} trang</p>
                            <p className="font-semibold text-gray-700">Năm xuất bản:</p><p className="text-gray-600">{details.year || 'N/A'}</p>
                            <p className="font-semibold text-gray-700">Ngôn ngữ:</p><p className="text-gray-600">{details.language}</p>
                            <p className="font-semibold text-gray-700">Thể loại:</p><p className="text-gray-600">{details.category_name || 'Không rõ'}</p>
                        </div>
                    </div>

                    {/* Vùng Mượn Sách */}
                    <div className="p-6 border border-green-300 bg-green-50 rounded-lg shadow-md">
                        <p className={`text-2xl font-bold mb-4 ${isAvailable ? 'text-green-800' : 'text-red-800'}`}>
                            {isAvailable ? `Số lượng còn lại: ${details.available_quantity} quyển` : 'Đã hết sách!'}
                        </p>
                        
                        {isAvailable ? (
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-bold text-lg transition"
                            >
                                📖 Mượn sách
                            </button>
                        ) : (
                            <button disabled className="w-full bg-gray-400 text-white py-3 rounded-md font-semibold cursor-not-allowed">
                                Không thể mượn
                            </button>
                        )}
                    </div>
                </div>
            </div>
            
            {/* 3. Mô tả Sách (Toàn bộ chiều rộng - Giống mẫu) */}
            <div className="mt-12 pt-8 border-t border-gray-200">
                 <h2 className="text-2xl font-bold mb-4 text-gray-800">Mô tả Sách</h2>
                 <p className="text-gray-700 leading-relaxed">
                    {details.description || mockDetails.description}
                 </p>
            </div>

            {/* Modal Mượn Sách */}
            <Modal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="📖 Mượn sách"
            >
                <LoanRequestForm
                    bookId={details.book_id}
                    bookTitle={details.title}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={(message) => {
                        handleLoanSuccess(message);
                        setIsModalOpen(false);
                    }}
                />
            </Modal>
        </div>
    );
};

export default BookDetailPage;