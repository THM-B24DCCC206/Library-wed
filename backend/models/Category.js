// backend/models/Category.js
const db = require('../config/db');

exports.findAll = async () => {
    try {
        const [rows] = await db.query(
            `SELECT category_id AS id, category_name FROM Categories ORDER BY category_name`
        );
        return rows;
    } catch (error) {
        console.error('LỖI SERVER (models/Category.js):', error.sqlMessage || error.message);
        throw error;
    }
};

exports.findById = async (id) => {
    const [rows] = await db.query('SELECT category_id AS id, category_name FROM Categories WHERE category_id = ?', [id]);
    return rows[0];
};

exports.create = async (categoryName) => {
    const [result] = await db.query('INSERT INTO Categories (category_name) VALUES (?)', [categoryName]);
    return result.insertId;
};

exports.update = async (id, categoryName) => {
    const [result] = await db.query('UPDATE Categories SET category_name = ? WHERE category_id = ?', [categoryName, id]);
    return result.affectedRows;
};

exports.delete = async (id) => {
    // Categories table in schema doesn't have is_active; do hard delete
    const [result] = await db.query('DELETE FROM Categories WHERE category_id = ?', [id]);
    return result.affectedRows;
};
