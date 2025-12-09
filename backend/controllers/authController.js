
const authService = require('../services/authService');

// [POST] Đăng ký
exports.register = async (req, res) => {
    try {
        const { username, email, password, phone } = req.body;
        if (!email || !password || !username) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ Email, Tên đăng nhập và Mật khẩu.' });
        }
        
        const userId = await authService.registerUser(username, email, password, phone);
        res.status(201).json({ message: 'Đăng ký thành công.', userId });
    } catch (error) {
        res.status(400).json({ message: error.message || 'Lỗi đăng ký.' });
    }
};

// [POST] Đăng nhập
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Vui lòng nhập Email và Mật khẩu.' });
        }
        
        const result = await authService.loginUser(email, password);
        res.status(200).json(result); 
    } catch (error) {
        res.status(401).json({ message: error.message || 'Đăng nhập thất bại.' });
    }
};