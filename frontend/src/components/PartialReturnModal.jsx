import React, { useState } from 'react';

const PartialReturnModal = ({ maxQuantity, onConfirm, onCancel }) => {
    const [returnQty, setReturnQty] = useState(maxQuantity);

    const handleDecrement = () => {
        if (returnQty > 1) setReturnQty(returnQty - 1);
    };

    const handleIncrement = () => {
        if (returnQty < maxQuantity) setReturnQty(returnQty + 1);
    };

    const handleInputChange = (e) => {
        const val = parseInt(e.target.value, 10);
        if (!isNaN(val) && val >= 1 && val <= maxQuantity) {
            setReturnQty(val);
        }
    };

    const handleConfirm = () => {
        if (returnQty >= 1 && returnQty <= maxQuantity) {
            onConfirm(returnQty);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full mx-4">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Chọn số lượng trả sách</h2>
                
                <p className="text-sm text-gray-600 mb-4">
                    Bạn đang mượn <span className="font-bold">{maxQuantity} quyển</span>. 
                    Nhập số lượng bạn muốn trả:
                </p>

                {/* Number Input with +/- */}
                <div className="flex items-center gap-3 mb-6">
                    <button
                        onClick={handleDecrement}
                        disabled={returnQty <= 1}
                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 rounded-md font-bold text-lg transition-colors"
                    >
                        −
                    </button>
                    <input
                        type="number"
                        value={returnQty}
                        onChange={handleInputChange}
                        min="1"
                        max={maxQuantity}
                        className="flex-1 p-2 border-2 border-blue-500 rounded-md text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />
                    <button
                        onClick={handleIncrement}
                        disabled={returnQty >= maxQuantity}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-md font-bold text-lg transition-colors"
                    >
                        +
                    </button>
                </div>

                {/* Info */}
                {returnQty < maxQuantity && (
                    <p className="text-sm text-orange-600 mb-4">
                        ℹ️ Trả {returnQty} quyển, còn lại {maxQuantity - returnQty} quyển chưa trả.
                    </p>
                )}
                {returnQty === maxQuantity && (
                    <p className="text-sm text-green-600 mb-4">
                        ✓ Trả hết tất cả {maxQuantity} quyển.
                    </p>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={() => onCancel()}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={handleConfirm}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                    >
                        Xác nhận trả {returnQty} quyển
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PartialReturnModal;
