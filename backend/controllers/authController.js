// backend/controllers/authController.js
const authService = require('../services/authService');

// [POST] Đăng ký
exports.register = async (req, res) => {
    try {
        const { username, email, password, phone } = req.body;
        // Kiểm tra dữ liệu cần thiết
        if (!email || !password || !username) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ Email, Tên đăng nhập và Mật khẩu.' });
        }
        
        const userId = await authService.registerUser(username, email, password, phone);
        res.status(201).json({ message: 'Đăng ký thành công.', userId });
    } catch (error) {
        // Lỗi 400 cho các lỗi logic như trùng Email/Username
        res.status(400).json({ message: error.message || 'Lỗi đăng ký.' });
    }
};

// [POST] Đăng nhập
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Kiểm tra dữ liệu cần thiết
        if (!email || !password) {
            return res.status(400).json({ message: 'Vui lòng nhập Email và Mật khẩu.' });
        }
        
        const result = await authService.loginUser(email, password);
        // Trả về token và thông tin user
        res.status(200).json(result); 
    } catch (error) {
        // Lỗi 401 cho lỗi xác thực (Sai mật khẩu, không tìm thấy user)
        res.status(401).json({ message: error.message || 'Đăng nhập thất bại.' });
    }
};