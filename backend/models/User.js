// backend/models/User.js
const db = require('../config/db');

// --- HÀM FIND ALL (Lấy danh sách User) ---
exports.findAll = async () => {
    try {
        const [rows] = await db.query(
            `SELECT 
                user_id AS id, 
                username, 
                email, 
                phone, 
                role, 
                join_date,
                current_loans
            FROM Users
            ORDER BY join_date DESC`
        );
        return rows;
    } catch (error) {
        console.error('LỖI SERVER (models/User.js):', error.sqlMessage || error.message);
        throw error;
    }
};

// --- HÀM FIND BY ID (Lấy chi tiết 1 user) ---
exports.findById = async (id) => {
    const [rows] = await db.query(
        `SELECT 
            user_id AS id, 
            username, 
            email, 
            phone, 
            role, 
            join_date,
            loan_quota,
            current_loans
        FROM Users 
        WHERE user_id = ?`,
        [id]
    );
    return rows[0];
};

// --- HÀM UPDATE (Cập nhật thông tin user) ---
exports.update = async (id, { username, email, phone, role }) => {
    const [result] = await db.query(
        `UPDATE Users SET 
            username = ?, 
            email = ?, 
            phone = ?, 
            role = ?
        WHERE user_id = ?`,
        [username, email, phone, role, id]
    );
    return result.affectedRows;
};

// --- HÀM DELETE (Xóa logic - Ẩn user) ---
exports.delete = async (id) => {
    const [result] = await db.query(
        'UPDATE Users SET is_active = FALSE WHERE user_id = ?',
        [id]
    );
    return result.affectedRows;
};
