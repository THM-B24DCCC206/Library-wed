
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db'); 
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_dev'; 

// --- 1. Đăng ký User mới ---
exports.registerUser = async (username, email, password, phone) => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    try {
        const [result] = await pool.query(
            'INSERT INTO Users (username, email, password, phone, role, join_date) VALUES (?, ?, ?, ?, "User", CURDATE())',
            [username, email, hashedPassword, phone]
        );
        return result.insertId;
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            throw new Error('Email hoặc Tên đăng nhập đã được sử dụng.');
        }
        throw error;
    }
};

// --- 2. Đăng nhập User ---
exports.loginUser = async (email, password) => {
    // 1. Tìm user bằng email
    const [userRows] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    const user = userRows[0];

    if (!user) {
        throw new Error('Email không tồn tại.');
    }

    // 2. So sánh mật khẩu
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw new Error('Mật khẩu không đúng.');
    }

    // 3. Tạo JWT Token
    const token = jwt.sign(
        { id: user.user_id, role: user.role },
        JWT_SECRET,
        { expiresIn: '1d' } 
    );
    
    // Trả về thông tin user và token
    return { token, user: { id: user.user_id, username: user.username, email: user.email, phone: user.phone, role: user.role } };
};