import React, { useState, useRef, useEffect, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Image,
  Alert,
  Dimensions,
  Easing,
  ActivityIndicator
} from "react-native";
import IconInput from "../../components/IconInput";
import SocialButton from "../../components/SocialButton";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { AuthContext } from "../../context/AuthContext";

const { width } = Dimensions.get("window");

export default function Registration() {
  const { signUp, isLoading } = useContext(AuthContext);
  const [step, setStep] = useState(1);
  const progress = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    age: "",
    gender: "",
    country: "",
    city: "",
    height: "",
    weight: "",
    bodyType: "",
    goal: "",
    activityLevel: "",
    healthConditions: "",
    allergies: "",
    dietType: "",
    dislikes: "",
    sleepTime: "",
    wakeTime: "",
    exercise: "",
    alcohol: "",
    smoking: "",
    bodyPhotoUri: null,
  });

  // Pulsing animation for the next button
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 800,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const update = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const animateStepTransition = (direction, callback) => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: direction === "next" ? -50 : 50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      callback();
      slideAnim.setValue(direction === "next" ? 50 : -50);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const goTo = (n) => {
    const direction = n > step ? "next" : "prev";
    animateStepTransition(direction, () => {
      Animated.timing(progress, {
        toValue: (n - 1) / 3,
        duration: 500,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
        useNativeDriver: false,
      }).start();
      setStep(n);
    });
  };

  const next = () => {
    if (step === 1) {
      if (!form.email || !form.password) {
        shakeAnimation();
        Alert.alert("Validation", "Please enter email and password.");
        return;
      }
    }
    if (step < 4) goTo(step + 1);
    else submit();
  };

  const back = () => {
    if (step > 1) goTo(step - 1);
    else router.back();
  };

  const shakeAnimation = () => {
    const shake = new Animated.Value(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
    return shake;
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow access to photos to upload body photo.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.6,
      allowsEditing: true,
    });
    if (!res.cancelled) {
      update("bodyPhotoUri", res.uri);
    }
  };

  const submit = async () => {
    const userData = {
      name: form.name,
      email: form.email,
      password: form.password,
      age: parseInt(form.age) || 0,
      gender: form.gender.toLowerCase(),
      height: parseFloat(form.height) || 0,
      weight: parseFloat(form.weight) || 0,
      activityLevel: form.activityLevel || "medium",
      illnesses: form.healthConditions ? [form.healthConditions] : ["none"],
      goals: form.goal || "maintain"
    };

    const result = await signUp(userData);

    if (result.success) {
      // Navigation is handled by AuthContext updating isAuthenticated
      // But we can explicitely route if needed, usually the layout effect handles it.
    } else {
      Alert.alert("Registration Failed", result.message);
    }
  };

  const handleSocial = (provider) => {
    Alert.alert("Social Signup", `Start ${provider} OAuth flow (placeholder).`);
  };

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const StepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={styles.stepContainer}>
          <View style={[styles.stepCircle, step >= i && styles.activeStepCircle]}>
            <Text style={[styles.stepText, step >= i && styles.activeStepText]}>{i}</Text>
          </View>
          {i < 4 && <View style={[styles.stepLine, step > i && styles.activeStepLine]} />}
        </View>
      ))}
    </View>
  );

  return (
    <LinearGradient colors={["#ffffff", "#f8fafc", "#f1f5f9"]} style={styles.page}>
      <View style={styles.header}>
        <TouchableOpacity onPress={back} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create account</Text>
        <View style={{ width: 24 }} />
      </View>

      <StepIndicator />

      <View style={styles.progressWrap}>
        <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
          }}
        >
          {step === 1 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Create account</Text>
              <Text style={styles.stepSub}>Start with email & password or continue with social</Text>

              <IconInput
                icon="mail-outline"
                label="Email"
                placeholder="you@domain.com"
                value={form.email}
                onChangeText={(v) => update("email", v)}
                keyboardType="email-address"
              />
              <IconInput
                icon="lock-closed-outline"
                label="Password"
                placeholder="At least 8 characters"
                secure
                value={form.password}
                onChangeText={(v) => update("password", v)}
              />

              <View style={styles.buttonContainer}>
                <Animated.View style={[styles.nextButtonWrapper, { transform: [{ scale: pulseAnim }] }]}>
                  <TouchableOpacity style={styles.nextBtn} onPress={next}>
                    <LinearGradient colors={["#3b82f6", "#2563eb"]} style={styles.gradientBtn}>
                      <Text style={styles.nextText}>Next</Text>
                      <Ionicons name="arrow-forward" size={18} color="#fff" style={styles.btnIcon} />
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              </View>

              <Text style={styles.or}>Or continue with</Text>
              <View style={styles.socialButtons}>
                <SocialButton icon="logo-google" title="Google" onPress={() => handleSocial("Google")} brandColor="#DB4437" />
                <SocialButton icon="logo-apple" title="Apple" onPress={() => handleSocial("Apple")} brandColor="#000" />
                <SocialButton icon="logo-github" title="GitHub" onPress={() => handleSocial("GitHub")} brandColor="#333" />
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Personal info</Text>
              <Text style={styles.stepSub}>Tell us who you are</Text>

              <IconInput icon="person-outline" label="Full name" placeholder="Krish Kumar" value={form.name} onChangeText={(v) => update("name", v)} autoCapitalize="words" />
              <IconInput icon="calendar-outline" label="Age" placeholder="e.g. 28" keyboardType="numeric" value={form.age} onChangeText={(v) => update("age", v)} />
              <IconInput icon="male-female-outline" label="Gender" placeholder="Male / Female" value={form.gender} onChangeText={(v) => update("gender", v)} />
              <IconInput icon="location-outline" label="Country" placeholder="Country" value={form.country} onChangeText={(v) => update("country", v)} />
              <IconInput icon="home-outline" label="City" placeholder="City" value={form.city} onChangeText={(v) => update("city", v)} />

              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.backBtn} onPress={() => goTo(1)}>
                  <LinearGradient colors={["#f1f5f9", "#e2e8f0"]} style={styles.gradientBtn}>
                    <Ionicons name="arrow-back" size={18} color="#334155" style={styles.btnIcon} />
                    <Text style={styles.backBtnText}>Back</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.nextBtn} onPress={next}>
                  <LinearGradient colors={["#3b82f6", "#2563eb"]} style={styles.gradientBtn}>
                    <Text style={styles.nextText}>Next</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" style={styles.btnIcon} />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Body & Health</Text>
              <Text style={styles.stepSub}>This helps personalize ratings</Text>

              <IconInput icon="resize-outline" label="Height (cm)" placeholder="e.g. 170" keyboardType="numeric" value={form.height} onChangeText={(v) => update("height", v)} />
              <IconInput icon="barbell-outline" label="Weight (kg)" placeholder="e.g. 72" keyboardType="numeric" value={form.weight} onChangeText={(v) => update("weight", v)} />
              <IconInput icon="fitness-outline" label="Activity level" placeholder="Sedentary / Lightly active / etc." value={form.activityLevel} onChangeText={(v) => update("activityLevel", v)} />
              <IconInput icon="trending-up-outline" label="Goal" placeholder="Lose / Gain / Maintain" value={form.goal} onChangeText={(v) => update("goal", v)} />
              <IconInput icon="medkit-outline" label="Health conditions (optional)" placeholder="Diabetes, Thyroid, BP..." multiline value={form.healthConditions} onChangeText={(v) => update("healthConditions", v)} />
              <IconInput icon="alert-circle-outline" label="Allergies" placeholder="Peanut, Lactose, Gluten..." value={form.allergies} onChangeText={(v) => update("allergies", v)} />

              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.backBtn} onPress={() => goTo(2)}>
                  <LinearGradient colors={["#f1f5f9", "#e2e8f0"]} style={styles.gradientBtn}>
                    <Ionicons name="arrow-back" size={18} color="#334155" style={styles.btnIcon} />
                    <Text style={styles.backBtnText}>Back</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.nextBtn} onPress={next}>
                  <LinearGradient colors={["#3b82f6", "#2563eb"]} style={styles.gradientBtn}>
                    <Text style={styles.nextText}>Next</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" style={styles.btnIcon} />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {step === 4 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Optional Photo & Review</Text>
              <Text style={styles.stepSub}>Upload body photo to help analysis (optional)</Text>

              <TouchableOpacity style={styles.uploadCard} onPress={pickImage}>
                {form.bodyPhotoUri ? (
                  <Image source={{ uri: form.bodyPhotoUri }} style={styles.preview} />
                ) : (
                  <View style={styles.uploadInner}>
                    <Ionicons name="camera-outline" size={32} color="#3b82f6" />
                    <Text style={styles.uploadText}>Upload body photo</Text>
                    <Text style={styles.uploadSubText}>Tap to select from gallery</Text>
                  </View>
                )}
              </TouchableOpacity>

              <View style={{ marginTop: 20 }}>
                <Text style={[styles.label, { marginBottom: 12 }]}>Quick summary</Text>
                <View style={styles.summary}>
                  <View style={styles.summaryItem}>
                    <Ionicons name="person-outline" size={16} color="#3b82f6" />
                    <Text style={styles.summaryLine}><Text style={styles.summaryKey}>Name:</Text> {form.name || "—"}</Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Ionicons name="calendar-outline" size={16} color="#3b82f6" />
                    <Text style={styles.summaryLine}><Text style={styles.summaryKey}>Age:</Text> {form.age || "—"}</Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Ionicons name="resize-outline" size={16} color="#3b82f6" />
                    <Text style={styles.summaryLine}><Text style={styles.summaryKey}>Height / Weight:</Text> {form.height || "—"} cm / {form.weight || "—"} kg</Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Ionicons name="restaurant-outline" size={16} color="#3b82f6" />
                    <Text style={styles.summaryLine}><Text style={styles.summaryKey}>Diet:</Text> {form.dietType || "—"}</Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Ionicons name="alert-circle-outline" size={16} color="#3b82f6" />
                    <Text style={styles.summaryLine}><Text style={styles.summaryKey}>Allergies:</Text> {form.allergies || "—"}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.backBtn} onPress={() => goTo(3)}>
                  <LinearGradient colors={["#f1f5f9", "#e2e8f0"]} style={styles.gradientBtn}>
                    <Ionicons name="arrow-back" size={18} color="#334155" style={styles.btnIcon} />
                    <Text style={styles.backBtnText}>Back</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.nextBtn} onPress={submit} disabled={isLoading}>
                  <LinearGradient colors={["#15803d", "#166534"]} style={styles.gradientBtn}>
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Text style={styles.nextText}>Create account</Text>
                        <Ionicons name="checkmark-circle" size={18} color="#fff" style={styles.btnIcon} />
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
  },
  stepIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
  },
  stepContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 8, // Square-ish
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  activeStepCircle: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  stepText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
  },
  activeStepText: {
    color: "#fff",
  },
  stepLine: {
    width: 30,
    height: 2,
    backgroundColor: "#f1f5f9",
    marginHorizontal: 4,
  },
  activeStepLine: {
    backgroundColor: "#3b82f6",
  },
  progressWrap: {
    height: 2,
    backgroundColor: "#f1f5f9",
    width: "100%",
  },
  progressBar: {
    height: 2,
    backgroundColor: "#3b82f6",
    width: "0%",
  },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  stepContent: {
    paddingBottom: 10,
  },
  stepTitle: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 8,
    color: "#0f172a",
    letterSpacing: -0.5,
  },
  stepSub: {
    color: "#64748b",
    marginBottom: 32,
    fontSize: 15,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 32,
    gap: 16,
  },
  nextButtonWrapper: {
    width: "100%",
  },
  nextBtn: {
    flex: 1,
    borderRadius: 8, // Sharp
    overflow: "hidden",
  },
  backBtn: {
    flex: 1,
    borderRadius: 8, // Sharp
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  gradientBtn: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    minHeight: 50,
  },
  nextText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  backBtnText: {
    color: "#334155",
    fontWeight: "600",
    fontSize: 15,
  },
  btnIcon: {
    marginHorizontal: 6,
  },
  or: {
    textAlign: "center",
    color: "#94a3b8",
    marginVertical: 24,
    fontWeight: "600",
    fontSize: 13,
  },
  socialButtons: {
    gap: 12,
  },
  uploadCard: {
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 160,
    backgroundColor: "#fff",
  },
  uploadInner: {
    alignItems: "center",
  },
  uploadText: {
    marginTop: 12,
    color: "#3b82f6",
    fontWeight: "700",
    fontSize: 15,
  },
  uploadSubText: {
    marginTop: 4,
    color: "#94a3b8",
    fontSize: 13,
  },
  preview: {
    width: 200,
    height: 200,
    borderRadius: 8,
  },
  summary: {
    backgroundColor: "#f8fafc",
    borderRadius: 8, // Sharp
    padding: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  summaryLine: {
    marginLeft: 10,
    color: "#334155",
    fontSize: 14,
  },
  summaryKey: {
    fontWeight: "600",
    color: "#0f172a",
  },
  label: {
    fontWeight: "700",
    color: "#0f172a",
    fontSize: 15,
  },
});