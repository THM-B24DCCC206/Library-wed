-- 1. TẠO DATABASE MỚI
-- ***************
CREATE DATABASE IF NOT EXISTS new_library_db;

-- 2. CHỌN DATABASE ĐỂ SỬ DỤNG
-- ***************
USE new_library_db;

-- 4. TẠO CẤU TRÚC CÁC BẢNG
-- ************************

-- 4.1. Bảng Categories (Thể loại)
CREATE TABLE IF NOT EXISTS Categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE
);

-- 4.3. Bảng Books (Sách)
CREATE TABLE IF NOT EXISTS Books (
    book_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(100) NOT NULL,
    category_id INT,
    total_quantity INT NOT NULL DEFAULT 0,
    available_quantity INT NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    cover_url VARCHAR(255) NULL, -- Đã thêm cột ảnh bìa
    FOREIGN KEY (category_id) REFERENCES Categories(category_id)
);

-- 4.4. Bảng Transactions (Giao dịch Mượn/Trả)
	CREATE TABLE IF NOT EXISTS Loans (
    -- Khóa chính
    loan_id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Tham chiếu đến bảng đã chuẩn hóa (Users)
    book_id INT NOT NULL,
    user_id INT NOT NULL, -- 
    
    -- Chi tiết giao dịch
    quantity INT NOT NULL DEFAULT 1, -- Số lượng sách mượn trong giao dịch này
    status ENUM('Pending', 'Approved', 'Returned', 'Rejected', 'Overdue') DEFAULT 'Pending',
    
    -- Thời gian (Sử dụng TIMESTAMP hoặc DATETIME cho tính chính xác)
    borrow_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Ngày mượn
    due_date DATE NOT NULL, -- Ngày phải trả (Quan trọng cho logic quá hạn)
    return_date TIMESTAMP NULL, -- Ngày trả thực tế
        
    -- Khóa ngoại tham chiếu đến bảng Books và Users
    FOREIGN KEY (book_id) REFERENCES Books(book_id),
    FOREIGN KEY (user_id) REFERENCES Users(user_id) -- 👈 ĐÃ SỬA THAM CHIẾU
);
	CREATE TABLE IF NOT EXISTS Users (
		user_id INT AUTO_INCREMENT PRIMARY KEY,
		username VARCHAR(100) NOT NULL,
		email VARCHAR(100) UNIQUE,
		phone VARCHAR(20),
		password VARCHAR(255) NOT NULL,
		role ENUM('Admin', 'User') DEFAULT 'User',
		loan_quota INT NOT NULL DEFAULT 5,
		current_loans INT NOT NULL DEFAULT 0,
		join_date DATE NOT NULL
	);


-- 5. CHÈN DỮ LIỆU MẪU
-- *******************

-- 5.1. Dữ liệu Categories
INSERT INTO Categories (category_id, category_name) VALUES
(1, 'Tiểu thuyết'),
(2, 'Phát triển bản thân'),
(3, 'Khoa học viễn tưởng'),
(4, 'Lịch sử/Xã hội'),
(5, 'Văn học cổ điển');
INSERT INTO Categories (category_name) VALUES 
('Công nghệ thông tin'),
('Lập trình'),
('Trí tuệ nhân tạo')
ON DUPLICATE KEY UPDATE category_name=category_name;

-- Xóa dữ liệu cũ (nếu muốn)


-- Thêm 15 cuốn sách với cover image hợp lệ
INSERT INTO Books (title, author, category_id, total_quantity, available_quantity, cover_url) VALUES
-- Sách VĂN HỌC & KỸ NĂNG (ID 1, 5)
('Nhà Giả Kim', 'Paulo Coelho', 1, 15, 12, 'https://covers.openlibrary.org/b/isbn/9780061120084-M.jpg'),
('Đắc Nhân Tâm', 'Dale Carnegie', 5, 30, 25, 'https://doanducdong.com/wp-content/uploads/2021/10/dac-nhan-tam-1.jpg'),
('Bố Già', 'Mario Puzo', 1, 10, 8, 'https://covers.openlibrary.org/b/isbn/9780451205766-M.jpg'),
('Suối Nguồn', 'Ayn Rand', 1, 7, 7, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFlmwQUst7GqChVgshtWqyiXubhGS4zQ1SalHMQow4QCZSNFcc93Z-m2gbwtg0DwGv1sCyZh2h42kllCZZMqQC9QLwZ9eNlC1g34-VpJ89fA&s=10'),

-- Sách KINH DOANH & PHÁT TRIỂN (ID 3)
('The Lean Startup', 'Eric Ries', 3, 11, 10, 'https://covers.openlibrary.org/b/isbn/9780670921607-M.jpg'),
('Tuần làm việc 4 giờ', 'Timothy Ferriss', 3, 13, 13, 'https://pos.nvncdn.com/fd5775-40602/ps/20240516_LlzZBVPpAX.jpeg'),
('Bí mật của Phan Thiên Ân', 'Charles H. Joffe', 3, 9, 9, 'https://covers.openlibrary.org/b/isbn/9780553272994-M.jpg'),

-- Sách CÔNG NGHỆ THÔNG TIN & LẬP TRÌNH (ID 6, 7)
('Code Complete (2nd Edition)', 'Steve McConnell', 7, 18, 15, 'https://covers.openlibrary.org/b/isbn/9780735619678-M.jpg'),
('The Mythical Man-Month', 'Frederick Brooks', 6, 12, 10, 'https://covers.openlibrary.org/b/isbn/9780201835953-M.jpg'),
('Clean Code', 'Robert C. Martin', 7, 25, 20, 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg'),
('Introduction to Algorithms', 'Thomas H. Cormen et al.', 6, 15, 15, 'https://covers.openlibrary.org/b/isbn/9780262033848-M.jpg'),
('Learning React: Modern Patterns', 'Alex Banks & Eve Porcello', 7, 20, 20, 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcScQJc-QXYUU9ybQu4whDPLm6bRb4M0VRRxf4w-LQ-98OE9ImWd24GLDJi8lHBAja7MbKBSGStZSYkEthhqpYweY8-t39IQf5wj4ECiIg&usqp=CAc'),

-- Sách CNTT & XÃ HỘI MỚI
('The Age of Surveillance Capitalism', 'Shoshana Zuboff', 6, 8, 8, 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcTHw0cIcZQDY9QzyPQUSTaIuijodHblP81OyFsF83t5Kif5UYC8_EQcHzdalLZEkVpWKFl8D3MxM_K0doW0y9AZDAmR6FjQBNsB8s98tN1HwGLMDFajCl_g01ORTJXZU0wlo9UyMll6pg&usqp=CAc'),
('Zero to One', 'Peter Thiel', 3, 17, 17, 'https://covers.openlibrary.org/b/isbn/9780804139298-M.jpg'),
('Thinking, Fast and Slow', 'Daniel Kahneman', 5, 22, 22, 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQiyrmHPfvIcmqwRlVVYeyPr4Jkjj8sx3WXG3BJDdNl-2qjDNh6u7kOeU56xZG9Hiec3o8I0CoGWv-DyW9PJFyp2w1lER1cz1pZOOZPbaKboElKNE8xum8FRhd7pFdGl7SFeyR2pM0&usqp=CAc'),
('Factfulness', 'Hans Rosling', 5, 14, 14, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRSKqoK3O0GFWLm-9EDS5wSHyKgPrhR2U4vg2qxkj60oEBVLNCumiNz99Yk7Dc5uULvQ1s5lOg2DQkgHU6_PQr6VbqBnF09CzlhbXRTB8W&s=10');
