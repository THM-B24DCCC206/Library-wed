// frontend/src/pages/BookManagementPage.jsx
import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard.jsx'; 
import SearchBox from '../components/SearchBox.jsx'; 
import Modal from '../components/Modal.jsx'; 
import BookForm from '../components/BookForm.jsx'; 
import { getBooks, addBook, updateBook, deleteBook } from '../services/bookService.js'; 

const BookManagementPage = () => {
    const [books, setBooks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false); 
    const [editingBook, setEditingBook] = useState(null); // Lưu trữ sách đang chỉnh sửa
    const [searchTerm, setSearchTerm] = useState('');

    // --- LOGIC TẢI DỮ LIỆU TỪ API ---
    const fetchBooks = async () => {
        setIsLoading(true);
        try {
            const data = await getBooks();
            // Đảm bảo data là mảng
            setBooks(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Lỗi tải dữ liệu sách:", error);
            setBooks([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    // --- HÀM QUẢN LÝ MODAL VÀ CRUD ---

    // 1. Mở Modal cho chế độ Thêm mới
    const handleAddNew = () => {
        setEditingBook(null); 
        setIsModalOpen(true);
    };

    // 2. Mở Modal cho chế độ Chỉnh sửa (Đã khắc phục lỗi ReferenceError)
    const handleEdit = (book) => {
        setEditingBook(book); 
        setIsModalOpen(true);
    };

    // 3. Xử lý Submit Form (Thêm mới hoặc Chỉnh sửa)
    const handleFormSubmit = async (formData, isEditing) => {
        try {
            if (isEditing) {
                await updateBook(formData.id, formData);
                alert('Cập nhật sách thành công!');
            } else {
                await addBook(formData);
                alert('Thêm sách mới thành công!');
            }
            fetchBooks(); // Tải lại danh sách sau khi thay đổi
        } catch (error) {
            alert(`Lưu dữ liệu thất bại. Lỗi: ${error.response?.data?.message || 'Lỗi kết nối.'}`);
        } finally {
            setIsModalOpen(false); 
        }
    };
    
    // 4. Xử lý Tìm kiếm Frontend
    const handleSearch = (term) => {
        setSearchTerm(term);
    };

    const filteredBooks = books.filter(book =>
        (book.title && book.title.toLowerCase().includes(searchTerm.toLowerCase())) || 
        (book.author && book.author.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (isLoading) {
        return <p className="text-center py-10">Đang tải dữ liệu sách...</p>;
    }

    return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-800">Quản lý Kho Sách</h2>
        <button 
          onClick={handleAddNew}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm"
        >
          + Thêm Sách Mới
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <SearchBox onSearch={handleSearch} placeholder="🔍 Tìm kiếm sách, tác giả..." />
      </div>
      
      {/* Books Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-500">⏳ Đang tải dữ liệu sách...</p>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-gray-200 shadow-sm">
          <p className="text-gray-500 text-lg mb-4">📚 Không tìm thấy sách nào</p>
          <button onClick={handleAddNew} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">
            Thêm sách đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredBooks.map(book => (
            <BookCard 
              key={book.id} 
              book={book} 
              onBorrow={() => {}}
              isAdminView={true} 
              onManage={handleEdit}
            />
          ))}
        </div>
      )}            {/* MODAL (Popup Form Thêm/Sửa) */}
            <Modal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                title={editingBook ? 'Chỉnh sửa thông tin sách' : 'Thêm sách mới'}
            >
                <BookForm 
                    bookToEdit={editingBook} 
                    onSubmit={handleFormSubmit} 
                    onClose={() => setIsModalOpen(false)} 
                />
            </Modal>
        </div>
    );
};

export default BookManagementPage;