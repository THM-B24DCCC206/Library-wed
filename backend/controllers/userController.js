// backend/controllers/userController.js
const User = require('../models/User');

// [GET] Lấy danh sách tất cả user
exports.getUsers = async (req, res) => {
    try {
        const users = await User.findAll();
        res.status(200).json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách user.' });
    }
};

// [GET] Lấy thông tin 1 user
exports.getUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findById(userId);
        
        if (!user) {
            return res.status(404).json({ message: 'Không tìm thấy user.' });
        }
        
        res.status(200).json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi lấy thông tin user.' });
    }
};

// [PUT] Cập nhật thông tin user
exports.updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const affectedRows = await User.update(userId, req.body);
        
        if (affectedRows === 0) {
            return res.status(404).json({ message: 'Không tìm thấy user để cập nhật.' });
        }
        
        res.status(200).json({ message: 'Cập nhật user thành công.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật user.' });
    }
};

// [DELETE] Xóa user (soft delete)
exports.deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const affectedRows = await User.delete(userId);
        
        if (affectedRows === 0) {
            return res.status(404).json({ message: 'Không tìm thấy user để xóa.' });
        }
        
        res.status(200).json({ message: 'Xóa user thành công.' });
    } catch (error) {
        console.error('Lỗi server khi xóa user:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa user.' });
    }
};
