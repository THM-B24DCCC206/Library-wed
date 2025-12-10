
import React, { useState } from 'react';

const SearchBox = ({ onSearch, placeholder = "Tìm kiếm tài liệu..." }) => {
  const [term, setTerm] = useState('');

  const handleInputChange = (e) => {
    const newTerm = e.target.value;
    setTerm(newTerm);
    
    // Thực hiện tìm kiếm
    onSearch(newTerm); 
  };

  return (  
    <div className="relative w-full">
      <input
        type="text"
        placeholder={placeholder}
        value={term}
        onChange={handleInputChange}
        className="w-full py-2 pl-3 pr-4 focus:outline-none focus:ring-0" 
      />
    </div>
  );
};

export default SearchBox;