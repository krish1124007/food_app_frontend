import React from "react";
import { View, TextInput, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

/**
 * Props:
 *  - icon: Ionicons name
 *  - placeholder
 *  - secure (bool)
 *  - value, onChangeText
 *  - keyboardType
 *  - autoCapitalize
 *  - multiline
 *  - label (optional)
 */
export default function IconInput({
  icon,
  placeholder,
  secure = false,
  value,
  onChangeText,
  keyboardType = "default",
  autoCapitalize = "none",
  multiline = false,
  label,
}) {
  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.container, multiline && { paddingVertical: 12 }]}>
        <Ionicons name={icon} size={20} color="#546070" style={{ marginRight: 12 }} />
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#9aa0a6"
          secureTextEntry={secure}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          style={[styles.input, multiline && { minHeight: 80 }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: "#445",
    marginBottom: 6,
    fontWeight: "600",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e6e9ee",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#222",
  },
});
