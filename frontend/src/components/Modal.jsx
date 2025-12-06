// src/components/Common/Modal.jsx
import React from 'react';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null; // Không hiển thị nếu isOpen là false

  return (
    // Backdrop (Lớp phủ mờ nền)
    <div 
      className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose} // Đóng modal khi click ra ngoài
    >
      {/* Modal Content */}
      <div 
        className="bg-white rounded-lg shadow-2xl max-w-lg w-full mx-4 transform transition-all sm:my-8 sm:align-middle sm:max-w-xl"
        onClick={e => e.stopPropagation()} // Ngăn chặn sự kiện click lan truyền ra backdrop
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            {title}
          </h3>
          <button 
            type="button" 
            className="text-gray-400 hover:text-gray-600" 
            onClick={onClose}
          >
            &times; {/* Ký tự 'x' lớn */}
          </button>
        </div>
        
        {/* Body */}
        <div className="p-6">
          {children} {/* Nội dung của Form sẽ nằm ở đây */}
        </div>
      </div>
    </div>
  );
};

export default Modal;