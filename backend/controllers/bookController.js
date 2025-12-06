// backend/controllers/bookController.js
const Book = require('../models/Book');

// [GET] Lấy danh sách tất cả sách
exports.getBooks = async (req, res) => {
    try {
        const books = await Book.findAll();
        res.status(200).json(books);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi lấy sách.' });
    }
};

// [POST] Thêm sách mới
exports.createBook = async (req, res) => {
    try {
        const { title, author, category_id, total_quantity } = req.body;
        const newId = await Book.create({ title, author, category_id, total_quantity });
        res.status(201).json({ id: newId, message: 'Thêm sách thành công.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi thêm sách.' });
    }
};
// ... (Thêm các hàm update, delete) ...
exports.deleteBook = async (req, res) => {
    try {
        const bookId = req.params.id; // Lấy ID sách từ URL /api/books/:id
        const affectedRows = await Book.delete(bookId);

        if (affectedRows === 0) {
            return res.status(404).json({ message: 'Không tìm thấy sách để xóa.' });
        }
        res.status(200).json({ message: 'Xóa sách thành công.' });
    } catch (error) {
        console.error('Lỗi server khi xóa sách:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa sách.' });
    }
};
// [PUT] Cập nhật thông tin sách (Cần có để Form Edit hoạt động)
exports.updateBook = async (req, res) => {
    try {
        const bookId = req.params.id;
        const affectedRows = await Book.update(bookId, req.body);

        if (affectedRows === 0) {
            return res.status(404).json({ message: 'Không tìm thấy sách để cập nhật.' });
        }
        res.status(200).json({ message: 'Cập nhật sách thành công.' });
    } catch (error) {
        console.error('Lỗi server khi cập nhật sách:', error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật sách.' });
    }
};

// [GET] Lấy chi tiết một cuốn sách theo ID
exports.getBookById = async (req, res) => {
    try {
        const bookId = req.params.id;
        const book = await Book.findById(bookId);
        if (!book) return res.status(404).json({ message: 'Không tìm thấy sách.' });
        res.status(200).json(book);
    } catch (error) {
        console.error('Lỗi server khi lấy sách theo ID:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy sách.' });
    }
};