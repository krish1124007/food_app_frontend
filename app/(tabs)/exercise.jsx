import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
  AppState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { initHealthConnect, requestHealthPermissions, getTodaySteps } from '../../services/healthConnectService';

const { width } = Dimensions.get('window');

// --- CONSTANTS ---
const STEP_GOAL = 10000;
const STEPS_PER_KM = 1300;
const CALORIES_PER_STEP = 0.04;

// --- REUSABLE COMPONENTS ---

const DashboardCard = ({ children, style, title, action }) => (
  <View style={[styles.card, style]}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={action.onPress}>
          <Ionicons name={action.icon} size={18} color="#6B7280" />
        </TouchableOpacity>
      )}
    </View>
    <View style={styles.cardDivider} />
    <View style={styles.cardBody}>{children}</View>
  </View>
);

const ProgressBar = ({ value, max, color }) => {
  const percent = Math.min((value / max) * 100, 100);
  return (
    <View style={styles.progressBg}>
      <View
        style={[
          styles.progressFill,
          { width: `${percent}%`, backgroundColor: color },
        ]}
      />
    </View>
  );
};

// --- MAIN SCREEN ---

export default function ExerciseScreen() {
  const [todayStats, setTodayStats] = useState({
    steps: 0,
    caloriesBurned: 0,
    activeMinutes: 0,
    distance: 0,
  });

  const initialStepsRef = useRef(0);

  useEffect(() => {
    let appStateSubscription;

    const setupHealthConnect = async () => {
      if (Platform.OS === 'android') {
        const result = await initHealthConnect();

        if (result === 'unavailable' || result === 'update_required') {
          // Handle missing SDK if needed (e.g., prompt user)
          console.log("Health Connect unavailable");
          return;
        }

        await requestHealthPermissions();
        fetchSteps();
      }
    };

    const fetchSteps = async () => {
      if (Platform.OS === 'android') {
        const steps = await getTodaySteps();
        setTodayStats(prev => ({ ...prev, steps }));
      }
    };

    setupHealthConnect();

    // specific to expo-sensors/react-native, refetch on focus
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        fetchSteps();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Derived metrics from steps
  useEffect(() => {
    setTodayStats(prev => ({
      ...prev,
      caloriesBurned: Math.round(prev.steps * CALORIES_PER_STEP),
      distance: (prev.steps / STEPS_PER_KM).toFixed(2),
      activeMinutes: Math.round(prev.steps / 100),
    }));
  }, [todayStats.steps]);

  const workouts = [
    {
      id: 1,
      name: 'Morning Yoga',
      duration: '30 min',
      intensity: 'Low',
      completed: true,
      icon: 'body',
    },
    {
      id: 2,
      name: 'Evening Run',
      duration: '45 min',
      intensity: 'High',
      completed: false,
      icon: 'walk',
    },
    {
      id: 3,
      name: 'Strength Training',
      duration: '60 min',
      intensity: 'Medium',
      completed: false,
      icon: 'barbell',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Header */}
      <View style={styles.navBar}>
        <Text style={styles.navTitle}>Exercise Monitor</Text>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={20} color="#4F46E5" />
          <Text style={styles.addButtonText}>Add Log</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>

        <Animated.View entering={FadeIn.duration(400)}>

          {/* KPI */}
          <View style={styles.gridRow}>
            <View style={[styles.card, { flex: 2 }]}>
              <View style={styles.miniHeader}>
                <Text style={styles.miniLabel}>STEPS TODAY</Text>
                <Ionicons name="footsteps" size={16} color="#4F46E5" />
              </View>

              <Text style={styles.bigMetric}>
                {todayStats.steps.toLocaleString()}
              </Text>

              <ProgressBar
                value={todayStats.steps}
                max={STEP_GOAL}
                color="#4F46E5"
              />

              <Text style={styles.subMetricLabel}>
                Goal: {STEP_GOAL.toLocaleString()} steps
              </Text>
            </View>

            <View style={{ flex: 1, gap: 12 }}>
              <View style={[styles.card, styles.smallCard]}>
                <Ionicons name="flame" size={20} color="#EF4444" />
                <Text style={styles.smallMetric}>
                  {todayStats.caloriesBurned}
                </Text>
                <Text style={styles.smallLabel}>kcal</Text>
              </View>

              <View style={[styles.card, styles.smallCard]}>
                <Ionicons name="walk" size={20} color="#10B981" />
                <Text style={styles.smallMetric}>
                  {todayStats.distance}
                </Text>
                <Text style={styles.smallLabel}>km</Text>
              </View>
            </View>
          </View>

          {/* Workouts */}
          <DashboardCard title="Today's Schedule" style={styles.marginTop}>
            {workouts.map(w => (
              <View key={w.id} style={styles.tableRow}>
                <Ionicons
                  name={w.completed ? 'checkbox' : 'square-outline'}
                  size={18}
                  color={w.completed ? '#10B981' : '#D1D5DB'}
                />
                <Text style={styles.td}>{w.name}</Text>
                <Text style={styles.tdMono}>{w.duration}</Text>
              </View>
            ))}
          </DashboardCard>

        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

// --- STYLES (UNCHANGED STRUCTURE) ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },

  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  navTitle: { fontSize: 20, fontWeight: '700' },

  addButton: {
    flexDirection: 'row',
    backgroundColor: '#EEF2FF',
    padding: 8,
    borderRadius: 6,
  },

  addButtonText: { color: '#4F46E5', marginLeft: 4 },

  scrollContent: { padding: 20 },

  marginTop: { marginTop: 20 },

  gridRow: { flexDirection: 'row', gap: 16 },

  card: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
  },

  smallCard: { alignItems: 'center' },

  miniHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  miniLabel: { fontSize: 11, color: '#6B7280' },

  bigMetric: { fontSize: 28, fontWeight: '700' },

  subMetricLabel: { fontSize: 12, color: '#9CA3AF' },

  smallMetric: { fontSize: 20, fontWeight: '700' },

  smallLabel: { fontSize: 12, color: '#6B7280' },

  progressBg: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginVertical: 8,
  },

  progressFill: { height: '100%', borderRadius: 3 },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },

  td: { flex: 1, fontSize: 14 },

  tdMono: { fontSize: 13, color: '#6B7280' },
});
