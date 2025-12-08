// frontend/src/services/loanService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; 

/**
 * [CLIENT] Gửi yêu cầu mượn sách
 */
export const requestLoan = async (loanDetails) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/loans`, loanDetails);
        return response.data; 
    } catch (error) {
        console.error('Lỗi khi gửi yêu cầu mượn:', error);
        throw error;
    }
};

/**
 * [ADMIN] Lấy danh sách giao dịch mượn (Pending, Approved, All)
 */
export const getLoans = async (status = null) => {
    try {
        const params = status && status !== 'All' ? { status: status } : {};
        const response = await axios.get(`${API_BASE_URL}/loans`, { params });
        // Handle both array and {value: []} structure from API
        const data = Array.isArray(response.data) ? response.data : response.data.value || [];
        return data;
    } catch (error) {
        console.error('Lỗi khi lấy danh sách giao dịch:', error);
        return [];
    }
};

/**
 * [ADMIN] Duyệt/Từ chối yêu cầu (Cập nhật trạng thái)
 */
export const updateLoanStatus = async (loanId, newStatus) => {
    try {
        // Gọi API PATCH /api/loans/:id/status
        const response = await axios.patch(`${API_BASE_URL}/loans/${loanId}/status`, { 
            status: newStatus,
        });
        return response.data;
    } catch (error) {
        console.error(`Lỗi khi cập nhật trạng thái yêu cầu ID ${loanId}:`, error);
        throw error;
    }
};

/**
 * [ADMIN] Ghi nhận trả sách (Hoàn tất giao dịch)
 */
export const processReturn = async (loanId, quantity = null) => {
    try {
        // Gọi API POST /api/loans/return; gửi optional quantity để trả một phần
        const payload = { loanId };
        if (quantity != null) payload.quantity = quantity;
        const response = await axios.post(`${API_BASE_URL}/loans/return`, payload);
        return response.data;
    } catch (error) {
        console.error(`Lỗi khi ghi nhận trả sách ID ${loanId}:`, error);
        throw error;
    }
};

/**
 * Cập nhật ngày trả của loan
 */
export const updateDueDate = async (loanId, dueDate) => {
    try {
        const response = await axios.patch(`${API_BASE_URL}/loans/${loanId}/due`, { dueDate });
        return response.data;
    } catch (error) {
        console.error(`Lỗi khi cập nhật ngày trả ID ${loanId}:`, error);
        throw error;
    }
};