// backend/controllers/loanController.js
const Loan = require('../models/Loan');

// [POST] Người dùng gửi yêu cầu mượn
exports.requestLoan = async (req, res) => {
    try {
        const { bookId, userId, quantity, dueDate } = req.body;
        const loanId = await Loan.request(bookId, userId, quantity, dueDate);
        res.status(201).json({ loanId, message: 'Yêu cầu mượn đã được ghi nhận.' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// [PATCH] Admin duyệt/từ chối
exports.updateLoanStatus = async (req, res) => {
    try {
        const loanId = req.params.id;
        const { status } = req.body; // status phải là 'Approved' hoặc 'Rejected'
        
        await Loan.updateStatusAndStock(loanId, status);
        res.status(200).json({ message: `Yêu cầu ${loanId} đã được cập nhật thành ${status}.` });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// [POST] Admin xử lý trả sách
exports.returnBook = async (req, res) => {
    try {
        const { loanId, quantity } = req.body;
        await Loan.processReturn(loanId, quantity);
        res.status(200).json({ message: 'Quá trình trả sách thành công.' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// [GET] Admin lấy danh sách yêu cầu
exports.getLoans = async (req, res) => {
    try {
        const status = req.query.status || null; // Lọc theo status nếu có
        const loans = await Loan.getAll(status);
        console.log('📍 Loans returned from model:', loans);
        res.status(200).json(loans);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách loans.' });
    }
};

// [PATCH] Cập nhật ngày trả (due_date)
exports.updateDueDate = async (req, res) => {
    try {
        const loanId = req.params.id;
        const { dueDate } = req.body; // expect YYYY-MM-DD or datetime string
        if (!dueDate) return res.status(400).json({ message: 'dueDate là bắt buộc.' });

        const affected = await Loan.updateDueDate(loanId, dueDate);
        if (affected === 0) return res.status(404).json({ message: 'Không tìm thấy loan để cập nhật.' });

        res.status(200).json({ message: 'Cập nhật ngày trả thành công.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật ngày trả.' });
    }
};