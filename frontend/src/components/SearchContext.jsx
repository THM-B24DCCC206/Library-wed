// src/context/SearchContext.jsx
import React, { createContext, useState, useContext } from 'react';

const SearchContext = createContext();

export const useSearch = () => useContext(SearchContext);

export const SearchProvider = ({ children }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const value = {
        searchTerm,
        setSearchTerm, // Cho phép component nào cũng có thể đặt giá trị tìm kiếm mới
    };

    return (
        <SearchContext.Provider value={value}>
            {children}
        </SearchContext.Provider>
    );
};