// backend/controllers/categoryController.js
const Category = require('../models/Category');

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();
        res.status(200).json(categories);
    } catch (error) {
        console.error('Lỗi khi lấy categories:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách thể loại.' });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const id = req.params.id;
        const cat = await Category.findById(id);
        if (!cat) return res.status(404).json({ message: 'Không tìm thấy thể loại.' });
        res.status(200).json(cat);
    } catch (error) {
        console.error('Lỗi khi lấy category:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy thể loại.' });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const { category_name } = req.body;
        if (!category_name) return res.status(400).json({ message: 'category_name là bắt buộc.' });
        const id = await Category.create(category_name);
        res.status(201).json({ id, message: 'Thêm thể loại thành công.' });
    } catch (error) {
        console.error('Lỗi khi tạo category:', error);
        // Handle duplicate key
        if (error && error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Tên thể loại đã tồn tại.' });
        }
        res.status(500).json({ message: 'Lỗi server khi tạo thể loại.' });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const id = req.params.id;
        const { category_name } = req.body;
        if (!category_name) return res.status(400).json({ message: 'category_name là bắt buộc.' });
        const affected = await Category.update(id, category_name);
        if (affected === 0) return res.status(404).json({ message: 'Không tìm thấy thể loại để cập nhật.' });
        res.status(200).json({ message: 'Cập nhật thể loại thành công.' });
    } catch (error) {
        console.error('Lỗi khi cập nhật category:', error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật thể loại.' });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const id = req.params.id;
        const affected = await Category.delete(id);
        if (affected === 0) return res.status(404).json({ message: 'Không tìm thấy thể loại để xóa.' });
        res.status(200).json({ message: 'Xóa thể loại thành công.' });
    } catch (error) {
        console.error('Lỗi khi xóa category:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa thể loại.' });
    }
};
