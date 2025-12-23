import React, { useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AuthContext } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

// --- PRO COMPONENTS ---

const DashboardCard = ({ children, style, title, action }) => (
  <View style={[styles.card, style]}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{title}</Text>
      {action && <TouchableOpacity onPress={action.onPress}><Ionicons name={action.icon} size={18} color="#6B7280" /></TouchableOpacity>}
    </View>
    <View style={styles.cardDivider} />
    <View style={styles.cardBody}>
      {children}
    </View>
  </View>
);

const StatRow = ({ label, value, unit, icon, color }) => (
  <View style={styles.statRow}>
    <View style={styles.statIconContainer}>
      <Ionicons name={icon} size={18} color={color || "#374151"} />
    </View>
    <Text style={styles.statLabel}>{label}</Text>
    <View style={styles.statValueContainer}>
      <Text style={styles.statValue}>{value}</Text>
      {unit && <Text style={styles.statUnit}>{unit}</Text>}
    </View>
  </View>
);

const ProgressBar = ({ value, max, color }) => {
  const percent = Math.min((value / (max || 100)) * 100, 100);
  return (
    <View style={styles.progressBg}>
      <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: color || "#111827" }]} />
    </View>
  )
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  if (!user) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  const dailyLimits = user.dailyLimits || {};
  const nutritionHistory = user.nutritionHistory || [];

  // Find today's history (Consumed)
  const todayEntry = nutritionHistory.find(h => {
    const hDate = new Date(h.date);
    const today = new Date();
    return hDate.getDate() === today.getDate() &&
      hDate.getMonth() === today.getMonth() &&
      hDate.getFullYear() === today.getFullYear();
  }) || {};

  // Safe Access & Calculation Utils
  // Goal (dailyLimits) - Consumed (todayEntry) = Remaining
  const getLimit = (key) => {
    const goal = dailyLimits[key] !== undefined ? dailyLimits[key] : 0;
    const consumed = todayEntry[key] !== undefined ? todayEntry[key] : 0;
    return Math.max(0, Math.round(goal - consumed));
  };

  const getMicro = (key) => {
    const goal = dailyLimits.micronutrients && dailyLimits.micronutrients[key] !== undefined ? dailyLimits.micronutrients[key] : 0;
    const consumed = todayEntry.micronutrients && todayEntry.micronutrients[key] !== undefined ? todayEntry.micronutrients[key] : 0;
    return Math.max(0, Math.round(goal - consumed)); // Allow negative? Usually floor at 0 for "Remaining"
  };

  const scanFood = () => {
    router.push('/scan');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Top Navigation Bar */}
      <View style={styles.navBar}>
        <View>
          <Text style={styles.navTitle}>Dashboard</Text>
          <Text style={styles.navSubtitle}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</Text>
        </View>
        <TouchableOpacity style={styles.profileButton} onPress={() => router.push('/(tabs)/profile')}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>{user.name ? user.name.substring(0, 2).toUpperCase() : 'US'}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Main Status Grid */}
        <Animated.View entering={FadeIn.duration(400)}>
          <View style={styles.gridRow}>
            {/* Calories - The Primary Metric */}
            <View style={[styles.card, styles.gridItem, { flex: 2 }]}>
              <View style={styles.miniHeader}>
                <Text style={styles.miniLabel}>CALORIES REMAINING</Text>
                <Ionicons name="flame" size={16} color="#EF4444" />
              </View>
              <Text style={styles.bigMetric}>{getLimit('calories')}</Text>
              <ProgressBar value={getLimit('calories')} max={2500} color="#111827" />
              <Text style={styles.subMetricLabel}>Target: 2500 kcal</Text>
            </View>

            {/* Quick Scan Action */}
            <TouchableOpacity style={[styles.card, styles.gridItem, styles.actionCard]} onPress={scanFood}>
              <Ionicons name="scan-outline" size={32} color="#4F46E5" />
              <Text style={styles.actionText}>Scan Meal</Text>
            </TouchableOpacity>
          </View>

          {/* Macros Table Widget */}
          <DashboardCard title="Macronutrients" style={styles.marginTop}>
            <View style={styles.tableHeader}>
              <Text style={styles.th}>NUTRIENT</Text>
              <Text style={[styles.th, { textAlign: 'right' }]}>REMAINING</Text>
            </View>

            <View style={styles.tableRow}>
              <View style={styles.flexRow}>
                <View style={[styles.dot, { backgroundColor: '#3B82F6' }]} />
                <Text style={styles.td}>Protein</Text>
              </View>
              <Text style={styles.tdValue}>{getLimit('protein')}g</Text>
            </View>
            <View style={styles.separator} />

            <View style={styles.tableRow}>
              <View style={styles.flexRow}>
                <View style={[styles.dot, { backgroundColor: '#F59E0B' }]} />
                <Text style={styles.td}>Carbohydrates</Text>
              </View>
              <Text style={styles.tdValue}>{getLimit('carbs')}g</Text>
            </View>
            <View style={styles.separator} />

            <View style={styles.tableRow}>
              <View style={styles.flexRow}>
                <View style={[styles.dot, { backgroundColor: '#10B981' }]} />
                <Text style={styles.td}>Fats</Text>
              </View>
              <Text style={styles.tdValue}>{getLimit('fat')}g</Text>
            </View>
          </DashboardCard>

          {/* Detailed Stats List (Like the screenshot) */}
          <DashboardCard title="Daily Limits Monitor" style={styles.marginTop} action={{ icon: 'ellipsis-horizontal', onPress: () => { } }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ width: '100%' }}>
              <View style={{ minWidth: '100%' }}>
                {/* Header */}
                <View style={[styles.listRow, styles.listHeaderBg]}>
                  <Text style={[styles.listHeader, { width: 40, textAlign: 'center' }]}>STS</Text>
                  <Text style={[styles.listHeader, { flex: 1 }]}>METRIC</Text>
                  <Text style={[styles.listHeader, { width: 100 }]}>REMAINING</Text>
                  <Text style={[styles.listHeader, { width: 40 }]}>ACT</Text>
                </View>

                {/* Rows */}
                <ListItem
                  icon="water-outline"
                  label="Sugar Intake"
                  value={`${getLimit('sugar')}g`}
                  status="normal"
                />
                <ListItem
                  icon="leaf-outline"
                  label="Fiber"
                  value={`${getLimit('fiber')}g`}
                  status="good"
                />
                <ListItem
                  icon="fitness-outline"
                  label="Sodium"
                  value={`${getMicro('sodium')}mg`}
                  status="warning"
                />
                <ListItem
                  icon="flash-outline"
                  label="Iron"
                  value={`${getMicro('iron')}mg`}
                  status="normal"
                />
              </View>
            </ScrollView>
          </DashboardCard>

        </Animated.View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const ListItem = ({ icon, label, value, status }) => {
  let statusColor = "#9CA3AF"; // Default grey
  let statusIcon = "remove-outline";

  if (status === 'good') {
    statusColor = "#10B981";
    statusIcon = "checkmark-circle";
  } else if (status === 'warning') {
    statusColor = "#F59E0B";
    statusIcon = "alert-circle";
  }

  return (
    <View style={styles.listRow}>
      <View style={{ width: 40, alignItems: 'center' }}>
        <Ionicons name={statusIcon} size={18} color={statusColor} />
      </View>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name={icon} size={16} color="#4B5563" style={{ marginRight: 8 }} />
        <Text style={styles.listTextMain}>{label}</Text>
      </View>
      <Text style={[styles.listTextMono, { width: 100 }]}>{value}</Text>
      <TouchableOpacity style={{ width: 40, alignItems: 'center' }}>
        <Ionicons name="chevron-forward" size={16} color="#E5E7EB" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500'
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  navTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.5,
  },
  navSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '500'
  },
  profileButton: {
    padding: 4,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 6, // Slightly rounded square
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600'
  },
  scrollContent: {
    padding: 20,
  },
  marginTop: {
    marginTop: 20,
  },

  // Grid
  gridRow: {
    flexDirection: 'row',
    gap: 16,
  },
  gridItem: {
    flex: 1,
  },

  // Cards
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    // No shadow for 'solid' look, or very subtle
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: -16,
    marginBottom: 16,
  },
  cardBody: {

  },

  // Specific Widget Styles
  miniHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  bigMetric: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -1,
    marginBottom: 8,
    fontVariant: ['tabular-nums'],
  },
  subMetricLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
  },
  progressBg: {
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },

  // Action Card
  actionCard: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EEF2FF', // Very light indigo
    borderColor: '#C7D2FE',
  },
  actionText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
  },

  // Table Widget
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  th: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  td: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  tdValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    fontVariant: ['tabular-nums'],
  },
  separator: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },

  // List View Styles
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  listHeaderBg: {
    backgroundColor: '#F9FAFB',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginHorizontal: -16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  listHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
  },
  listTextMain: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  listTextMono: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    fontVariant: ['tabular-nums'],
  },

});