import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function HealthConditionsScreen() {
    const router = useRouter();
    const [conditions, setConditions] = useState([
        'Pre-diabetes',
        'Lactose Intolerance'
    ]);
    const [newCondition, setNewCondition] = useState('');

    const addCondition = () => {
        if (newCondition.trim()) {
            setConditions([...conditions, newCondition.trim()]);
            setNewCondition('');
        }
    };

    const removeCondition = (index) => {
        const updated = [...conditions];
        updated.splice(index, 1);
        setConditions(updated);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Health Conditions</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.description}>
                    Add any health conditions or allergies to personalize your nutrition and activity checks.
                </Text>

                <View style={styles.inputRow}>
                    <TextInput
                        style={styles.input}
                        placeholder="Add new condition (e.g. Nut Allergy)"
                        value={newCondition}
                        onChangeText={setNewCondition}
                    />
                    <TouchableOpacity style={styles.addBtn} onPress={addCondition}>
                        <Ionicons name="add" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                <View style={styles.list}>
                    {conditions.map((item, index) => (
                        <View key={index} style={styles.itemCard}>
                            <View style={styles.itemLeft}>
                                <Ionicons name="medical" size={20} color="#ff6b6b" />
                                <Text style={styles.itemText}>{item}</Text>
                            </View>
                            <TouchableOpacity onPress={() => removeCondition(index)}>
                                <Ionicons name="close-circle" size={20} color="#ccc" />
                            </TouchableOpacity>
                        </View>
                    ))}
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
    description: {
        color: '#666',
        fontSize: 14,
        marginBottom: 24,
        lineHeight: 20,
    },
    inputRow: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    input: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        padding: 16,
        borderRadius: 12,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#eee',
        marginRight: 12,
    },
    addBtn: {
        width: 56,
        height: 56,
        borderRadius: 12,
        backgroundColor: '#1a237e',
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        marginTop: 8,
    },
    itemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#eee',
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        marginLeft: 12,
    },
});
