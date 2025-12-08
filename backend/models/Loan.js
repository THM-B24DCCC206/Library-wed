// backend/models/Loan.js
const pool = require('../config/db');

// --- HÀM 1: XỬ LÝ YÊU CẦU MƯỢN (Đảm bảo tồn kho và quota) ---
exports.request = async (bookId, userId, quantity, dueDate) => {
    const connection = await pool.getConnection(); // Lấy một kết nối
    await connection.beginTransaction(); // BẮT ĐẦU GIAO DỊCH

    try {
        // 1. KIỂM TRA QUOTA ĐỘC GIẢ
        const [userRows] = await connection.query('SELECT loan_quota, current_loans FROM Users WHERE user_id = ?', [userId]);
        const user = userRows[0];
        if (!user || user.current_loans + quantity > user.loan_quota) {
            throw new Error('Độc giả đã vượt quá hạn mức mượn.');
        }

        // 2. KIỂM TRA TỒN KHO SÁCH
        const [bookRows] = await connection.query('SELECT available_quantity FROM Books WHERE book_id = ?', [bookId]);
        const book = bookRows[0];
        if (!book || book.available_quantity < quantity) {
            throw new Error('Số lượng sách yêu cầu mượn không đủ trong kho.');
        }

        // 3. GHI NHẬN GIAO DỊCH VÀO BẢNG LOANS (Pending)
        const [loanResult] = await connection.query(
            'INSERT INTO Loans (book_id, user_id, quantity, borrow_date, due_date, status) VALUES (?, ?, ?, NOW(), ?, "Pending")',
            [bookId, userId, quantity, dueDate]
        );
        
        await connection.commit(); // GỬI: Nếu tất cả OK
        return loanResult.insertId;

    } catch (error) {
        await connection.rollback(); // HOÀN TÁC: Nếu có lỗi xảy ra
        throw error;
    } finally {
        connection.release(); // Giải phóng kết nối
    }
};

// --- HÀM 2: CẬP NHẬT TRẠNG THÁI (DUYỆT/TỪ CHỐI) ---
exports.updateStatusAndStock = async (loanId, newStatus) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
        // 1. Cập nhật trạng thái Loan
        await connection.query('UPDATE Loans SET status = ? WHERE loan_id = ? AND status = "Pending"', [newStatus, loanId]);

        if (newStatus === 'Approved') {
            // Lấy chi tiết sách và độc giả
            const [loanDetails] = await connection.query('SELECT book_id, user_id, quantity FROM Loans WHERE loan_id = ?', [loanId]);
            const { book_id, user_id, quantity } = loanDetails[0];

            // 2. GIẢM TỒN KHO SÁCH VÀ TĂNG SỐ LƯỢNG MƯỢN CỦA USER
            await connection.query('UPDATE Books SET available_quantity = available_quantity - ? WHERE book_id = ?', [quantity, book_id]);
            await connection.query('UPDATE Users SET current_loans = current_loans + ? WHERE user_id = ?', [quantity, user_id]);
        }
        
        await connection.commit();
        return true;

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// --- HÀM 3: XỬ LÝ TRẢ SÁCH ---
exports.processReturn = async (loanId, returnQuantity = null) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
        // Lấy chi tiết loan và đảm bảo loan ở trạng thái 'Approved'
        const [loanRows] = await connection.query('SELECT book_id, user_id, quantity, status FROM Loans WHERE loan_id = ?', [loanId]);
        const loan = loanRows[0];
        if (!loan) throw new Error('Không tìm thấy giao dịch mượn.');
        if (loan.status !== 'Approved') throw new Error('Chỉ có giao dịch đang mượn (Approved) mới có thể trả.');

        const { book_id, user_id, quantity } = loan;
        const qtyToReturn = returnQuantity == null ? quantity : Number(returnQuantity);
        if (isNaN(qtyToReturn) || qtyToReturn <= 0) throw new Error('Số lượng trả không hợp lệ.');
        if (qtyToReturn > quantity) throw new Error('Số lượng trả không thể lớn hơn số lượng đang mượn.');

        // 1. Cập nhật tồn kho và số lượng mượn của user theo qtyToReturn
        await connection.query('UPDATE Books SET available_quantity = available_quantity + ? WHERE book_id = ?', [qtyToReturn, book_id]);
        await connection.query('UPDATE Users SET current_loans = GREATEST(0, current_loans - ?) WHERE user_id = ?', [qtyToReturn, user_id]);

        // 2. Nếu trả hết -> cập nhật trạng thái Returned và return_date
        if (qtyToReturn >= quantity) {
            await connection.query('UPDATE Loans SET status = "Returned", return_date = NOW() WHERE loan_id = ? AND status = "Approved"', [loanId]);
        } else {
            // Trả một phần: giảm quantity trong bản ghi loan, giữ status = 'Approved'
            const newQty = quantity - qtyToReturn;
            await connection.query('UPDATE Loans SET quantity = ? WHERE loan_id = ?', [newQty, loanId]);
        }

        await connection.commit();
        return true;

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// --- HÀM 4: LẤY DANH SÁCH LOANS (Cho Admin) ---
exports.getAll = async (status = null) => {
    try {
        let query = `
            SELECT 
                l.loan_id AS id,
                l.book_id,
                l.user_id,
                b.title AS book_title,
                b.author,
                b.cover_url,
                u.username,
                u.email,
                l.quantity,
                l.status,
                DATE(l.borrow_date) AS borrow_date,
                l.due_date,
                DATE(l.return_date) AS return_date
            FROM Loans l
            JOIN Books b ON l.book_id = b.book_id
            JOIN Users u ON l.user_id = u.user_id
        `;
        
        const params = [];
        if (status) {
            query += ' WHERE l.status = ?';
            params.push(status);
        }
        
        query += ' ORDER BY l.borrow_date DESC';
        
        const [rows] = await pool.query(query, params);
        return rows;
    } catch (error) {
        console.error('LỖI SERVER (models/Loan.js):', error.sqlMessage || error.message);
        throw error;
    }
};

    // --- HÀM 5: CẬP NHẬT NGÀY TRẢ (due_date) ---
    exports.updateDueDate = async (loanId, newDueDate) => {
        try {
            const [result] = await pool.query('UPDATE Loans SET due_date = ? WHERE loan_id = ?', [newDueDate, loanId]);
            return result.affectedRows;
        } catch (error) {
            console.error('LỖI SERVER (models/Loan.updateDueDate):', error.sqlMessage || error.message);
            throw error;
        }
    };