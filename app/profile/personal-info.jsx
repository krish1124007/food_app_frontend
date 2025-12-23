import React, { useContext } from 'react';
import { View, Text, StyleSheet, TextInput, Image, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';

export default function PersonalInfoScreen() {
    const router = useRouter();
    const { user } = useContext(AuthContext);
    const { theme, colors } = useContext(ThemeContext);

    const InputField = ({ label, value, placeholder }) => (
        <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: colors.subText }]}>{label}</Text>
            <TextInput
                style={[styles.input, {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text
                }]}
                value={value ? String(value) : ''}
                placeholder={placeholder}
                placeholderTextColor={colors.subText}
                editable={false}
            />
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Personal Info</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.avatarSection}>
                    <Image source={{ uri: 'https://via.placeholder.com/150' }} style={styles.avatar} />
                </View>

                <InputField label="Full Name" value={user?.name} placeholder="Name" />
                <InputField label="Email" value={user?.email} placeholder="Email" />

                <View style={styles.row}>
                    <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                        <Text style={[styles.label, { color: colors.subText }]}>Age</Text>
                        <TextInput
                            style={[styles.input, {
                                backgroundColor: colors.inputBg,
                                borderColor: colors.border,
                                color: colors.text
                            }]}
                            value={user?.age ? String(user.age) : ''}
                            editable={false}
                        />
                    </View>
                    <View style={[styles.inputContainer, { flex: 1, marginLeft: 10 }]}>
                        <Text style={[styles.label, { color: colors.subText }]}>Gender</Text>
                        <TextInput
                            style={[styles.input, {
                                backgroundColor: colors.inputBg,
                                borderColor: colors.border,
                                color: colors.text
                            }]}
                            value={user?.gender}
                            editable={false}
                        />
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                        <Text style={[styles.label, { color: colors.subText }]}>Height (cm)</Text>
                        <TextInput
                            style={[styles.input, {
                                backgroundColor: colors.inputBg,
                                borderColor: colors.border,
                                color: colors.text
                            }]}
                            value={user?.height ? String(user.height) : ''}
                            editable={false}
                        />
                    </View>
                    <View style={[styles.inputContainer, { flex: 1, marginLeft: 10 }]}>
                        <Text style={[styles.label, { color: colors.subText }]}>Weight (kg)</Text>
                        <TextInput
                            style={[styles.input, {
                                backgroundColor: colors.inputBg,
                                borderColor: colors.border,
                                color: colors.text
                            }]}
                            value={user?.weight ? String(user.weight) : ''}
                            editable={false}
                        />
                    </View>
                </View>

                <TouchableOpacity style={styles.saveBtn} onPress={() => router.back()}>
                    <Text style={styles.saveBtnText}>Back</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        borderBottomWidth: 1,
    },
    backBtn: {
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    content: {
        padding: 20,
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 12,
        backgroundColor: '#f4f6f9',
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        marginBottom: 8,
        fontWeight: '500',
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    saveBtn: {
        backgroundColor: '#1a237e',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 20,
    },
    saveBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
