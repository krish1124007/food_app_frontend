import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

/**
 * props:
 *  - icon (Ionicons name)
 *  - title
 *  - style (optional)
 *  - onPress
 *  - brandColor (optional) - used for icon color / border
 */
export default function SocialButton({ icon, title, onPress, style, brandColor = "#333" }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.btn, style]}>
      <View style={styles.left}>
        <Ionicons name={icon} size={20} color={brandColor} />
      </View>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e6e9ee",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  left: {
    width: 26,
    alignItems: "center",
    marginRight: 12,
  },
  text: {
    flex: 1,
    textAlign: "center",
    color: "#222",
    fontWeight: "600",
  },
});
