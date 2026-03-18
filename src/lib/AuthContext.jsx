import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);
    const [authError, setAuthError] = useState(null);

    useEffect(() => {
        const checkAuth = () => {
            const isAdmin = localStorage.getItem("velvetra_admin");
            if (isAdmin) {
                setUser({ id: 'admin', email: 'admin@velvetra', role: 'admin' });
                setIsAuthenticated(true);
            } else {
                setUser(null);
                setIsAuthenticated(false);
            }
            setIsLoadingAuth(false);
        };
        checkAuth();
    }, []);

    const logout = (shouldRedirect = true) => {
        localStorage.removeItem("velvetra_admin");
        setUser(null);
        setIsAuthenticated(false);

        if (shouldRedirect) {
            window.location.href = '/AdminLogin';
        }
    };

    const navigateToLogin = () => {
        window.location.href = '/AdminLogin';
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            isLoadingAuth,
            authError,
            logout,
            navigateToLogin,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
