// src/components/SearchBox.jsx
import React, { useState } from 'react';

const SearchBox = ({ onSearch, placeholder = "Tìm kiếm tài liệu..." }) => {
  const [term, setTerm] = useState('');

  const handleInputChange = (e) => {
    const newTerm = e.target.value;
    setTerm(newTerm);
    
    // Thực hiện tìm kiếm ngay khi gõ
    onSearch(newTerm); 
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        placeholder={placeholder}
        value={term}
        onChange={handleInputChange}
        // Style được tối giản để phù hợp với container trong Header
        className="w-full py-2 pl-3 pr-4 focus:outline-none focus:ring-0" 
      />
      {/* LƯU Ý: Icon 🔍 đã bị ẩn/loại bỏ để phù hợp với Header VNSC
        (vì Header VNSC có nút search bên ngoài)
      */}
    </div>
  );
};

export default SearchBox;