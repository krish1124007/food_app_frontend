import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    TextInput,
    ScrollView,
    SafeAreaView,
    StatusBar,
    ActivityIndicator,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

import { askToAi, acceptFood } from '../services/api';

export default function ScanScreen() {
    const router = useRouter();
    const [step, setStep] = useState('capture'); // capture, details, result
    const [image, setImage] = useState(null);
    const [foodName, setFoodName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    let recommendationColor = "green";

    const pickImage = async (source) => {
        let result;
        if (source === 'camera') {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (permission.granted === false) {
                Alert.alert("Permission Required", "Need camera access to scan food.");
                return;
            }
            result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 1,
            });
        } else {
            result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 1,
            });
        }

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setStep('details');
        }
    };

    const handleScan = async () => {
        if (!foodName.trim()) {
            Alert.alert("Missing Info", "Please enter the food name.");
            return;
        }
        setLoading(true);
        try {
            const response = await askToAi(
                image,
                foodName,
                description
            );

            if (response.success) {
                console.log(typeof response.data)
                console.log(response.data)

                const parsedAi =
                    typeof response.data === 'string'
                        ? JSON.parse(response.data)
                        : response.data;

                setAnalysis(parsedAi);
                setStep('result');

            } else {
                Alert.alert("Error", "Failed to analyze food. Please try again.");
            }
        } catch (error) {
            Alert.alert("Error", error.message || "Something went wrong during analysis.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (action) => {
        if (action === 'eat') {
            try {
                // Send nutrient summary or full changes to backend
                // The backend recursively updates history, so sending the summary is a good start
                // Adjust this if backend expects different structure

                // Get local date in YYYY-MM-DD format
                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const day = String(now.getDate()).padStart(2, '0');
                const localDate = `${year}-${month}-${day}`;

                await acceptFood(analysis.nutrient_summary, localDate);
                Alert.alert("Success", "Food recorded successfully!", [
                    { text: "OK", onPress: () => router.replace('/(tabs)/home') }
                ]);
            } catch (error) {
                Alert.alert("Error", "Failed to record food. Please try again.");
                console.error(error);
            }
        } else {
            router.replace('/(tabs)/home');
        }
    };

    const renderCaptureStep = () => (
        <View style={styles.centerContainer}>
            <Text style={styles.title}>Scan Your Food</Text>
            <Text style={styles.subtitle}>Take a photo or upload to analyze ingredients and nutrients.</Text>

            <TouchableOpacity style={styles.actionBtn} onPress={() => pickImage('camera')}>
                <Ionicons name="camera" size={24} color="#fff" />
                <Text style={styles.actionBtnText}>Open Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionBtn, styles.secondaryBtn]} onPress={() => pickImage('gallery')}>
                <Ionicons name="images" size={24} color="#4e54c8" />
                <Text style={[styles.actionBtnText, styles.secondaryBtnText]}>Upload from Gallery</Text>
            </TouchableOpacity>
        </View>
    );

    const renderDetailsStep = () => (
        <ScrollView contentContainerStyle={styles.scrollContent}>
            <Image source={{ uri: image }} style={styles.previewImage} />

            <View style={styles.formContainer}>
                <Text style={styles.label}>Food Name</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. Masala Dosa"
                    value={foodName}
                    onChangeText={setFoodName}
                />

                <Text style={styles.label}>Description (Optional)</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="e.g. Homemade, less oil..."
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={3}
                />

                <TouchableOpacity style={loading ? styles.disabledBtn : styles.primaryBtn} onPress={handleScan} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="scan-circle" size={24} color="#fff" style={{ marginRight: 8 }} />
                            <Text style={styles.primaryBtnText}>Analyze Food</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );

    const renderResultStep = () => {
        if (!analysis) return null;

        // Safety check for recommendation
        // const recommendation = analysis.recommendation || 'unknown';
        const isAvoid = analysis.eat_or_not === false;
        const recommendation = isAvoid ? 'avoid' : 'eat';


        // Safety check for ingredients
        const harmfulIngredients = analysis.ingredient_analysis?.harmful_ingredients || [];
        const healthyIngredients = analysis.ingredient_analysis?.healthy_ingredients || [];
        const nutrientSummary = analysis.nutrient_summary ?? {
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
        };


        return (
            <ScrollView contentContainerStyle={styles.resultContent}>

                {/* Header Status */}
                <View style={[styles.statusCard, { borderColor: recommendationColor }]}>
                    <View style={[styles.statusIcon, { backgroundColor: recommendationColor }]}>
                        <Ionicons name={isAvoid ? "warning" : "checkmark-circle"} size={32} color="#fff" />
                    </View>
                    <Text style={[styles.statusTitle, { color: recommendationColor }]}>
                        Recommendation: {recommendation.toUpperCase()}
                    </Text>
                    <Text style={styles.statusReason}>
                        {isAvoid
                            ? (analysis.why_avoid || "Not recommended due to low nutritional value.")
                            : (analysis.why_eat || "Healthy choice!")}
                    </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.decisionRow}>
                    <TouchableOpacity style={[styles.decisionBtn, { backgroundColor: '#00b09b' }]} onPress={() => handleAction('eat')}>
                        <Text style={styles.decisionText}>Eat This</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.decisionBtn, { backgroundColor: '#ff6b6b' }]} onPress={() => handleAction('reject')}>
                        <Text style={styles.decisionText}>Reject</Text>
                    </TouchableOpacity>
                </View>

                {/* Better Alternative */}
                {Array.isArray(analysis.better_alternative) &&
                    analysis.better_alternative.length > 0 && (
                        <View style={styles.infoCard}>
                            <View style={styles.cardHeaderRow}>
                                <Ionicons name="leaf" size={20} color="#4e54c8" />
                                <Text style={styles.cardTitle}>Better Alternatives</Text>
                            </View>

                            {analysis.better_alternative.map((item, idx) => (
                                <Text key={idx} style={styles.ingList}>• {item}</Text>
                            ))}
                        </View>
                    )}


                {/* Nutrient Summary */}
                <View style={styles.infoCard}>
                    <Text style={styles.cardTitle}>Nutrient Summary</Text>
                    <View style={styles.nutrientGrid}>
                        <View style={styles.nutrientItem}>
                            <Text style={styles.nutrientVal}>{nutrientSummary.calories}</Text>
                            <Text style={styles.nutrientLabel}>Calories</Text>
                        </View>
                        <View style={styles.nutrientItem}>
                            <Text style={styles.nutrientVal}>{nutrientSummary.protein}</Text>
                            <Text style={styles.nutrientLabel}>Protein</Text>
                        </View>
                        <View style={styles.nutrientItem}>
                            <Text style={styles.nutrientVal}>{nutrientSummary.carbs}</Text>
                            <Text style={styles.nutrientLabel}>Carbs</Text>
                        </View>
                        <View style={styles.nutrientItem}>
                            <Text style={styles.nutrientVal}>{nutrientSummary.fat}</Text>
                            <Text style={styles.nutrientLabel}>Fats</Text>
                        </View>
                    </View>
                </View>

                {/* Ingredient Analysis */}
                <View style={styles.infoCard}>
                    <Text style={styles.cardTitle}>Ingredient Analysis</Text>

                    {harmfulIngredients.length > 0 && (
                        <View style={styles.ingredientRow}>
                            <Text style={[styles.ingTitle, { color: '#ff6b6b' }]}>Harmful:</Text>
                            <Text style={styles.ingList}>{harmfulIngredients.join(', ')}</Text>
                        </View>
                    )}

                    {healthyIngredients.length > 0 && (
                        <View style={styles.ingredientRow}>
                            <Text style={[styles.ingTitle, { color: '#00b09b' }]}>Healthy:</Text>
                            <Text style={styles.ingList}>{healthyIngredients.join(', ')}</Text>
                        </View>
                    )}
                </View>

            </ScrollView>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {step === 'capture' ? 'Scan Food' : step === 'details' ? 'Food Details' : 'Analysis Result'}
                </Text>
                <View style={{ width: 40 }} />
            </View>

            {step === 'capture' && renderCaptureStep()}
            {step === 'details' && renderDetailsStep()}
            {step === 'result' && renderResultStep()}

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
    },
    backBtn: {
        padding: 8,
    },

    // Capture Step
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#333',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 40,
        paddingHorizontal: 20,
        lineHeight: 24,
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4e54c8',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 30,
        marginBottom: 20,
        width: '80%',
        justifyContent: 'center',
        shadowColor: "#4e54c8",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    actionBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        marginLeft: 10,
    },
    secondaryBtn: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#4e54c8',
        shadowColor: "transparent",
    },
    secondaryBtnText: {
        color: '#4e54c8',
    },

    // Details Step
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    previewImage: {
        width: '100%',
        height: 300,
        borderRadius: 20,
        marginBottom: 24,
        backgroundColor: '#eee',
    },
    formContainer: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        marginTop: 8,
    },
    input: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#333',
    },
    textArea: {
        textAlignVertical: 'top',
        height: 100,
    },
    primaryBtn: {
        flexDirection: 'row',
        backgroundColor: '#4e54c8',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30,
    },
    disabledBtn: {
        backgroundColor: '#a0a4e8',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30,
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },

    // Result Step
    resultContent: {
        padding: 20,
        paddingBottom: 50,
    },
    statusCard: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 2,
        marginBottom: 20,
    },
    statusIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 8,
    },
    statusReason: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        lineHeight: 20,
    },
    decisionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    decisionBtn: {
        flex: 0.48,
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    decisionText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 16,
    },
    infoCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 20,
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        marginBottom: 16,
    },
    cardHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    alternativeText: {
        fontSize: 15,
        color: '#444',
        lineHeight: 22,
        fontStyle: 'italic',
    },
    nutrientGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    nutrientItem: {
        alignItems: 'center',
        flex: 1,
    },
    nutrientVal: {
        fontSize: 18,
        fontWeight: '800',
        color: '#4e54c8',
        marginBottom: 4,
    },
    nutrientLabel: {
        fontSize: 12,
        color: '#888',
    },
    ingredientRow: {
        marginBottom: 12,
    },
    ingTitle: {
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 4,
    },
    ingList: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
});
