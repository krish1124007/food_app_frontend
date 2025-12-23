import React from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen() {
    const router = useRouter();
    const [notifications, setNotifications] = React.useState(true);
    const [darkMode, setDarkMode] = React.useState(false);

    const SettingItem = ({ label, value, onToggle }) => (
        <View style={styles.item}>
            <Text style={styles.itemLabel}>{label}</Text>
            <Switch
                value={value}
                onValueChange={onToggle}
                trackColor={{ false: "#e0e0e0", true: "#c5cae9" }}
                thumbColor={value ? "#1a237e" : "#f4f3f4"}
            />
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>App Settings</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionHeader}>Preferences</Text>
                <View style={styles.section}>
                    <SettingItem
                        label="Push Notifications"
                        value={notifications}
                        onToggle={setNotifications}
                    />
                    <SettingItem
                        label="Dark Mode"
                        value={darkMode}
                        onToggle={setDarkMode}
                    />
                </View>

                <Text style={styles.sectionHeader}>Units</Text>
                <View style={styles.section}>
                    <TouchableOpacity style={styles.linkItem}>
                        <Text style={styles.linkText}>Measurements (Metric)</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.linkItem}>
                        <Text style={styles.linkText}>Energy (Calories)</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                </View>

                <Text style={styles.sectionHeader}>Account</Text>
                <View style={styles.section}>
                    <TouchableOpacity style={styles.linkItem}>
                        <Text style={[styles.linkText, { color: '#ff4757' }]}>Delete Account</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backBtn: {
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    content: {
        padding: 20,
    },
    sectionHeader: {
        fontSize: 14,
        fontWeight: '600',
        color: '#888',
        marginBottom: 8,
        marginTop: 16,
        textTransform: 'uppercase',
    },
    section: {
        backgroundColor: '#f8f9fa',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    itemLabel: {
        fontSize: 16,
        color: '#333',
    },
    linkItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    linkText: {
        fontSize: 16,
        color: '#333',
    },
});
