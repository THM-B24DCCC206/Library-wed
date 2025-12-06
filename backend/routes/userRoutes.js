// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// [GET] Lấy danh sách tất cả user
router.get('/', userController.getUsers);

// [GET] Lấy thông tin 1 user
router.get('/:id', userController.getUserById);

// [PUT] Cập nhật user
router.put('/:id', userController.updateUser);

// [DELETE] Xóa user
router.delete('/:id', userController.deleteUser);

module.exports = router;
