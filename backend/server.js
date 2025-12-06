// backend/server.js

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Tải các biến môi trường từ file .env
dotenv.config(); 

const app = express();
const PORT = process.env.PORT || 5000; 

// --- 1. Tích hợp Database ---
const db = require('./config/db'); 

// Gọi hàm kiểm tra kết nối (đã được định nghĩa trong db.js)
// Đây là một cách để xác nhận MySQL đang hoạt động khi server khởi động
// db.testConnection(); // Nếu bạn đã định nghĩa nó là hàm module.exports.testConnection

// --- 2. Middlewares (Bộ xử lý trung gian) ---
app.use(cors()); // Cho phép Frontend (chạy ở cổng khác) truy cập API
app.use(express.json()); // Cho phép server đọc JSON từ body request (POST, PUT)

// --- 3. API Test Root ---
app.get('/', (req, res) => {
    res.status(200).json({ 
        message: 'Library Backend API is running!',
        environment: process.env.NODE_ENV || 'development' 
    });
});

// --- 4. Tích hợp API Routes ---
// Ví dụ: API Sách đã được thiết lập
app.use('/api/books', require('./routes/bookRoutes')); 

// Thêm các API khác (sẽ được xây dựng sau)
// app.use('/api/users', require('./routes/userRoutes')); 
// app.use('/api/loans', require('./routes/loanRoutes')); 
app.use('/api/books', require('./routes/bookRoutes')); 
app.use('/api/loans', require('./routes/loanRoutes')); 
app.use('/api/users', require('./routes/userRoutes')); 

// Categories API
app.use('/api/categories', require('./routes/categoryRoutes'));

// 👇 BẮT BUỘC: Thêm Auth Routes
app.use('/api/auth', require('./routes/authRoutes'));

// --- 5. Lắng nghe Cổng ---
app.listen(PORT, () => {
    console.log(`✅ Server is running on port ${PORT}`);
    console.log(`URL: http://localhost:${PORT}/`);
});
console.log(`DEBUG: Connecting to DB: ${process.env.DB_DATABASE}`);