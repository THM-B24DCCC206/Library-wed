
import React, { createContext, useState, useEffect, useContext } from 'react';
import { getCurrentUser, logout } from '../services/authService'; 

const AuthContext = createContext();


export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedUser = getCurrentUser();
        if (storedUser) {
            setUser(storedUser);
        }
        setIsLoading(false);
    }, []);

    const signIn = (userData) => {
        
        setUser(userData); 
    };

    // Hàm gọi khi Đăng xuất
    const signOut = () => {
        logout(); 
        setUser(null); 
    };
    
    // Hiển thị trạng thái tải ban đầu
    if (isLoading) {
        return <div className="text-center py-10">Đang kiểm tra phiên đăng nhập...</div>; 
    }

    return (
        <AuthContext.Provider 
            value={{ 
                user, 
                signIn, 
                signOut, 
                isLoggedIn: !!user, 
                role: user ? user.role : 'Guest' 
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};