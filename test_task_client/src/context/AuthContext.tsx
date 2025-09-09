'use client';

import { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { getAccessToken, removeFromStorage, saveTokenStorage } from '@/services/auth-token.service';
import Cookies from 'js-cookie';

interface IAuthContext {
    isAuth: boolean;
    login: (accessToken: string) => void;
    logout: () => void;
}

const AuthContext = createContext<IAuthContext>({
    isAuth: false,
    login: () => { },
    logout: () => { },
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isAuth, setIsAuth] = useState(false);

    useEffect(() => {
        const refreshToken = Cookies.get('refreshToken');
        if (refreshToken) {
            setIsAuth(true);
        }
    }, []);

    const login = (accessToken: string) => {
        saveTokenStorage(accessToken);
        setIsAuth(true);
    };

    const logout = () => {
        removeFromStorage();
        setIsAuth(false);
    };

    return (
        <AuthContext.Provider value={{ isAuth, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    return useContext(AuthContext);
};