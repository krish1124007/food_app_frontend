import React, { useContext, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    withDelay,
    Easing,
    cancelAnimation
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';

const SteamLine = ({ delay, xOffset }) => {
    const translateY = useSharedValue(0);
    const opacity = useSharedValue(0);

    useEffect(() => {
        translateY.value = withDelay(delay, withRepeat(
            withTiming(-20, { duration: 1500, easing: Easing.out(Easing.ease) }),
            -1,
            false
        ));
        opacity.value = withDelay(delay, withRepeat(
            withSequence(
                withTiming(0.8, { duration: 500 }),
                withTiming(0, { duration: 1000 })
            ),
            -1,
            false
        ));
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={[styles.steam, style, { left: xOffset }]} />
    );
};

export default function CuteLoading() {
    const { theme } = useContext(ThemeContext);

    // Simple white background as requested, or professional dark if theme is dark
    const isDark = theme === 'dark';
    const bgColor = isDark ? '#09090b' : '#ffffff';
    const textColor = isDark ? '#e4e4e7' : '#18181b';
    const iconColor = isDark ? '#a1a1aa' : '#52525b';

    return (
        <View style={[styles.container, { backgroundColor: bgColor }]}>
            <View style={styles.iconWrapper}>
                {/* Steam Rising */}
                <View style={styles.steamContainer}>
                    <SteamLine delay={0} xOffset={10} />
                    <SteamLine delay={500} xOffset={24} />
                    <SteamLine delay={1000} xOffset={38} />
                </View>

                {/* Tea Cup Icon */}
                <Ionicons name="cafe-outline" size={64} color={iconColor} />
            </View>

            <Text style={[styles.loadingText, { color: textColor }]}>
                Loading Your Data
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    iconWrapper: {
        alignItems: 'center',
        marginBottom: 24,
        height: 100, // Reserve space for steam
        justifyContent: 'flex-end'
    },
    steamContainer: {
        position: 'absolute',
        top: 0,
        height: 40,
        width: 60,
    },
    steam: {
        position: 'absolute',
        width: 4,
        height: 12,
        backgroundColor: '#cbd5e1', // Light grey steam
        borderRadius: 2,
        bottom: 0,
    },
    loadingText: {
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
        fontFamily: 'System', // Clean system font
    }
});
