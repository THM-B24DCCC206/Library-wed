// backend/models/Loan.js
const pool = require('../config/db');


exports.request = async (bookId, userId, quantity, dueDate) => {
    const connection = await pool.getConnection(); 
    await connection.beginTransaction(); 

    try {
        const [userRows] = await connection.query('SELECT loan_quota, current_loans FROM Users WHERE user_id = ?', [userId]);
        const user = userRows[0];
        if (!user || user.current_loans + quantity > user.loan_quota) {
            throw new Error('Độc giả đã vượt quá hạn mức mượn.');
        }

        const [bookRows] = await connection.query('SELECT available_quantity FROM Books WHERE book_id = ?', [bookId]);
        const book = bookRows[0];
        if (!book || book.available_quantity < quantity) {
            throw new Error('Số lượng sách yêu cầu mượn không đủ trong kho.');
        }

        const [loanResult] = await connection.query(
            'INSERT INTO Loans (book_id, user_id, quantity, borrow_date, due_date, status) VALUES (?, ?, ?, NOW(), ?, "Pending")',
            [bookId, userId, quantity, dueDate]
        );
        
        await connection.commit(); 
        return loanResult.insertId;

    } catch (error) {
        await connection.rollback(); 
        throw error;
    } finally {
        connection.release(); 
    }
};

exports.updateStatusAndStock = async (loanId, newStatus) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
        await connection.query('UPDATE Loans SET status = ? WHERE loan_id = ? AND status = "Pending"', [newStatus, loanId]);

        if (newStatus === 'Approved') {
            const [loanDetails] = await connection.query('SELECT book_id, user_id, quantity FROM Loans WHERE loan_id = ?', [loanId]);
            const { book_id, user_id, quantity } = loanDetails[0];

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


exports.processReturn = async (loanId, returnQuantity = null) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
        const [loanRows] = await connection.query('SELECT book_id, user_id, quantity, status FROM Loans WHERE loan_id = ?', [loanId]);
        const loan = loanRows[0];
        if (!loan) throw new Error('Không tìm thấy giao dịch mượn.');
        if (loan.status !== 'Approved') throw new Error('Chỉ có giao dịch đang mượn (Approved) mới có thể trả.');

        const { book_id, user_id, quantity } = loan;
        const qtyToReturn = returnQuantity == null ? quantity : Number(returnQuantity);
        if (isNaN(qtyToReturn) || qtyToReturn <= 0) throw new Error('Số lượng trả không hợp lệ.');
        if (qtyToReturn > quantity) throw new Error('Số lượng trả không thể lớn hơn số lượng đang mượn.');

        await connection.query('UPDATE Books SET available_quantity = available_quantity + ? WHERE book_id = ?', [qtyToReturn, book_id]);
        await connection.query('UPDATE Users SET current_loans = GREATEST(0, current_loans - ?) WHERE user_id = ?', [qtyToReturn, user_id]);

        if (qtyToReturn >= quantity) {
            await connection.query('UPDATE Loans SET status = "Returned", return_date = NOW() WHERE loan_id = ? AND status = "Approved"', [loanId]);
        } else {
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

    exports.updateDueDate = async (loanId, newDueDate) => {
        try {
            const [result] = await pool.query('UPDATE Loans SET due_date = ? WHERE loan_id = ?', [newDueDate, loanId]);
            return result.affectedRows;
        } catch (error) {
            console.error('LỖI SERVER (models/Loan.updateDueDate):', error.sqlMessage || error.message);
            throw error;
        }
    };