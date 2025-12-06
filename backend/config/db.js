// backend/config/db.js

const mysql = require('mysql2/promise');
const dotenv = require('dotenv'); 

// 🚨 BẮT BUỘC: Tải biến môi trường ngay tại đây
// Sử dụng đường dẫn tương đối để đảm bảo tìm thấy file .env
dotenv.config({ path: __dirname + '/../.env' }); 

// Lấy thông tin cấu hình từ biến môi trường
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // SỬ DỤNG DB_NAME: PHẢI KHỚP VỚI TÊN DATABASE BẠN ĐÃ TẠO
    database: process.env.DB_NAME, 
    port: process.env.DB_PORT, // Thêm cổng (3306)
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

// Hàm kiểm tra kết nối khi server khởi động
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully!'); 
        // console.log(`DEBUG: Using Database: ${process.env.DB_NAME}`); // DEBUG LINE
        connection.release(); 
    } catch (err) {
        console.error('❌ Database connection failed! Check your .env or MySQL service:', err.message);
        // Server sẽ bị crash nếu kết nối DB thất bại (cần thiết)
        process.exit(1); 
    }
};

// Gọi hàm kiểm tra kết nối khi module được tải
testConnection(); 

module.exports = pool;