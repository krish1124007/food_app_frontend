import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const systemScheme = useColorScheme();
    const [theme, setTheme] = useState(systemScheme || 'light');

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const storedTheme = await AsyncStorage.getItem('app_theme');
            if (storedTheme) {
                setTheme(storedTheme);
            }
        } catch (e) {
            console.log('Failed to load theme preference');
        }
    };

    const toggleTheme = async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        try {
            await AsyncStorage.setItem('app_theme', newTheme);
        } catch (e) {
            console.log('Failed to save theme preference');
        }
    };

    const colors = {
        light: {
            background: '#ffffff',
            surface: '#f4f6f9',
            text: '#1a1a1a',
            subText: '#666666',
            primary: '#2e86de',
            border: '#e1e1e1',
            card: '#ffffff',
            inputBg: '#fcfcfc',
        },
        dark: {
            background: '#121212',
            surface: '#1e1e1e',
            text: '#ffffff',
            subText: '#aaaaaa',
            primary: '#2e86de',
            border: '#333333',
            card: '#1e1e1e',
            inputBg: '#2c2c2c',
        }
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, colors: colors[theme] }}>
            {children}
        </ThemeContext.Provider>
    );
};
