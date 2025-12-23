// app/(tabs)/profile.tsx
import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, StatusBar, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut, user } = React.useContext(AuthContext);
  const { theme, toggleTheme, colors } = React.useContext(ThemeContext);

  // const user = {
  //   name: 'Krish Kumar',
  //   email: 'krish@example.com',
  //   image: 'https://via.placeholder.com/150',
  // };

  const menuItems = [
    {
      icon: 'person-outline',
      title: 'Personal Information',
      route: '/profile/personal-info',
    },
    {
      icon: 'heart-outline',
      title: 'Health Conditions',
      route: '/profile/health-conditions',
    },
    {
      icon: 'settings-outline',
      title: 'App Settings',
      route: '/profile/settings',
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Privacy & Security',
      route: '/profile/privacy',
    },
    {
      icon: 'help-circle-outline',
      title: 'Help & Support',
      route: '/profile/help',
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]}>
      <StatusBar barStyle={theme === 'dark' ? "light-content" : "dark-content"} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={[styles.header, { backgroundColor: colors.surface }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
        </View>

        <View style={[styles.profileCard, { backgroundColor: colors.card, shadowColor: theme === 'dark' ? '#000' : '#000' }]}>
          <Image source={{ uri: 'https://via.placeholder.com/150' }} style={styles.avatar} />
          <Text style={[styles.name, { color: colors.text }]}>{user?.name || "User"}</Text>
          <Text style={[styles.email, { color: colors.subText }]}>{user?.email || "No Email"}</Text>
          <TouchableOpacity style={[styles.editBtn, { backgroundColor: theme === 'dark' ? '#333' : '#f0f2f5' }]}>
            <Text style={[styles.editBtnText, { color: theme === 'dark' ? '#fff' : '#1a237e' }]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Menu Items */}
        <View style={[styles.menuContainer, { backgroundColor: colors.card }]}>

          {/* Theme Toggle Special Case */}
          <View style={[styles.menuItem, { borderBottomColor: colors.border }]}>
            <View style={[styles.menuIconBox, { backgroundColor: theme === 'dark' ? '#333' : '#f4f6f9' }]}>
              <Ionicons name={theme === 'dark' ? "moon" : "sunny"} size={22} color={colors.primary} />
            </View>
            <Text style={[styles.menuTitle, { color: colors.text }]}>Dark Mode</Text>
            <Switch
              value={theme === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ false: "#767577", true: "#81b0ff" }}
              thumbColor={theme === 'dark' ? "#f5dd4b" : "#f4f3f4"}
            />
          </View>

          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, { borderBottomColor: colors.border }]}
              onPress={() => router.push(item.route)}
            >
              <View style={[styles.menuIconBox, { backgroundColor: theme === 'dark' ? '#333' : '#f4f6f9' }]}>
                <Ionicons name={item.icon} size={22} color={colors.primary} />
              </View>
              <Text style={[styles.menuTitle, { color: colors.text }]}>{item.title}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.subText} />
            </TouchableOpacity>
          ))}

          {/* Logout Special Case */}
          <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={async () => {
            await signOut();
            router.replace('/(auth)/login');
          }}>
            <View style={[styles.menuIconBox, styles.logoutIconBox]}>
              <Ionicons name="log-out-outline" size={22} color="#ff4757" />
            </View>
            <Text style={[styles.menuTitle, styles.logoutText]}>Logout</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  header: {
    padding: 20,
    backgroundColor: '#f4f6f9',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
  },

  // Profile Card
  profileCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    backgroundColor: '#eee',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#888',
    marginBottom: 16,
  },
  editBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f0f2f5',
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a237e',
  },

  // Menu
  menuContainer: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 40,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#f4f6f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },

  // Logout
  logoutItem: {
    borderBottomWidth: 0,
    marginTop: 8,
  },
  logoutIconBox: {
    backgroundColor: '#fff0f0',
  },
  logoutText: {
    color: '#ff4757',
  },

  version: {
    textAlign: 'center',
    color: '#ccc',
    fontSize: 12,
    marginBottom: 20,
  },
});