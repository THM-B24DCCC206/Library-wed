// backend/routes/loanRoutes.js
const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loanController');



// 1. Admin xử lý trả sách (POST trước GET)
router.post('/return', loanController.returnBook); 

// 2. Người dùng gửi yêu cầu mượn
router.post('/', loanController.requestLoan);

// 3. Admin lấy danh sách yêu cầu chờ duyệt (GET /api/loans?status=Pending)
router.get('/', loanController.getLoans);

// 4. Admin duyệt/từ chối yêu cầu (Cập nhật trạng thái)
router.patch('/:id/status', loanController.updateLoanStatus);

module.exports = router;