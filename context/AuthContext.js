import React, { createContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { loginUser, registerUser } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        checkContext();
    }, []);

    const checkContext = async () => {
        try {
            const token = await SecureStore.getItemAsync('auth_token');
            const userInfo = await SecureStore.getItemAsync('user_info');

            if (token && userInfo) {
                setUser(JSON.parse(userInfo));
                setIsAuthenticated(true);
            }
        } catch (e) {
            console.log('Error checking auth state:', e);
        } finally {
            setIsLoading(false);
        }
    };

    const signIn = async (email, password) => {
        setIsLoading(true);
        console.log("SignIn started for:", email);
        try {
            const response = await loginUser(email, password);
            console.log("Login API response:", response);

            // Response structure: { success: true, data: { user: {...}, token: "..." } }
            if (response.success && response.data.token) {
                console.log("Login success, saving token...");
                await SecureStore.setItemAsync('auth_token', response.data.token);
                await SecureStore.setItemAsync('user_info', JSON.stringify(response.data.user));

                // Artificial delay to show the cute loading animation
                console.log("Starting delay...");
                await new Promise(resolve => setTimeout(resolve, 2000));
                console.log("Delay finished. Updating state.");

                setUser(response.data.user);
                setIsAuthenticated(true);
                return { success: true };
            } else {
                console.log("Login failed or missing token:", response);
                return { success: false, message: response.message || "Login failed" };
            }
        } catch (error) {
            console.error("Login error:", error);
            return { success: false, message: error.message || "An error occurred" };
        } finally {
            console.log("SignIn finally block - setting isLoading false");
            setIsLoading(false);
        }
    };

    const signUp = async (userData) => {
        setIsLoading(true);
        try {
            const response = await registerUser(userData);
            // Response structure: { success: true, data: { user: {...}, token: "..." } }
            if (response.success && response.data.token) {
                await SecureStore.setItemAsync('auth_token', response.data.token);
                await SecureStore.setItemAsync('user_info', JSON.stringify(response.data.user));
                setUser(response.data.user);
                setIsAuthenticated(true);
                return { success: true };
            } else {
                return { success: false, message: response.message || "Registration failed" };
            }
        } catch (error) {
            return { success: false, message: error.message || "An error occurred" };
        } finally {
            setIsLoading(false);
        }
    };

    const signOut = async () => {
        try {
            await SecureStore.deleteItemAsync('auth_token');
            await SecureStore.deleteItemAsync('user_info');
            setUser(null);
            setIsAuthenticated(false);
        } catch (e) {
            console.error('Error signing out:', e);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated,
            signIn,
            signUp,
            signOut
        }}>
            {children}
        </AuthContext.Provider>
    );
};
