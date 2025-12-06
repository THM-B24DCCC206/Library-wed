// backend/models/Book.js
const db = require('../config/db');

// --- HÀM FIND ALL (Lấy danh sách Sách) ---
exports.findAll = async () => {
    try {
        // Truy vấn này sử dụng JOIN để lấy tên thể loại (Category name) và
        // lấy các cột cần thiết cho Frontend (available_quantity, cover_url).
        const [rows] = await db.query(
            `SELECT 
                b.book_id AS id, 
                b.title, 
                b.author, 
                b.available_quantity, 
                b.cover_url,
                c.category_name AS category_name
            FROM Books b
            LEFT JOIN Categories c ON b.category_id = c.category_id
            WHERE b.is_active = TRUE 
            ORDER BY b.title`
        );
        return rows;
    } catch (error) {
        console.error('LỖI SERVER GỐC (models/Book.js):', error.sqlMessage || error.message);
        throw error;
    }
};

// --- HÀM CREATE (Thêm Sách Mới) ---
exports.create = async ({ title, author, category_id, total_quantity, cover_url }) => {
    const [result] = await db.query(
        `INSERT INTO Books 
            (title, author, category_id, total_quantity, available_quantity, cover_url) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [title, author, category_id, total_quantity, total_quantity, cover_url] 
    );
    return result.insertId;
};

// --- HÀM FIND BY ID (Lấy chi tiết 1 cuốn sách) ---
exports.findById = async (id) => {
    const [rows] = await db.query('SELECT * FROM Books WHERE book_id = ?', [id]);
    return rows[0];
};

// --- HÀM UPDATE (Sửa thông tin sách) ---
exports.update = async (id, { title, author, category_id, total_quantity, available_quantity, is_active, cover_url }) => {
    const [result] = await db.query(
        `UPDATE Books SET 
            title = ?, author = ?, category_id = ?, total_quantity = ?, 
            available_quantity = ?, is_active = ?, cover_url = ?
         WHERE book_id = ?`,
        [title, author, category_id, total_quantity, available_quantity, is_active, cover_url, id]
    );
    return result.affectedRows; 
};

// --- HÀM DELETE (Xóa logic - Ẩn sách) ---
exports.delete = async (id) => {
    const [result] = await db.query('UPDATE Books SET is_active = FALSE WHERE book_id = ?', [id]);
    return result.affectedRows;
};