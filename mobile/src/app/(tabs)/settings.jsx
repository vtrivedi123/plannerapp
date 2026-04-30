import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Moon,
  Sun,
  LogOut,
  Plus,
  Trash2,
  BookOpen,
  LayoutGrid,
} from "lucide-react-native";
import { useAuth } from "../../utils/auth/useAuth";
import { useState } from "react";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { auth, signOut } = useAuth();
  const queryClient = useQueryClient();

  const [newCourse, setNewCourse] = useState({ code: "", name: "" });
  const [newCategory, setNewCategory] = useState({ name: "" });

  const { data: courses } = useQuery({
    queryKey: ["courses"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/courses`).then((res) =>
        res.json(),
      ),
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/categories`).then((res) =>
        res.json(),
      ),
  });

  const addCourse = useMutation({
    mutationFn: (course) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(course),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["courses"]);
      setNewCourse({ code: "", name: "" });
    },
  });

  const addCategory = useMutation({
    mutationFn: (cat) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cat),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["categories"]);
      setNewCategory({ name: "" });
    },
  });

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDark ? "#121212" : "#F9FAFB",
        paddingTop: insets.top,
      }}
    >
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 100,
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: isDark ? "#FFFFFF" : "#111827",
            marginBottom: 24,
          }}
        >
          Settings
        </Text>

        {/* User Card */}
        <View
          style={{
            backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
            padding: 20,
            borderRadius: 24,
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 20,
              backgroundColor: "#3B82F6",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={{ color: "#FFFFFF", fontSize: 24, fontWeight: "bold" }}
            >
              {auth?.user?.email?.[0].toUpperCase()}
            </Text>
          </View>
          <View style={{ marginLeft: 16, flex: 1 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: isDark ? "#FFFFFF" : "#111827",
              }}
            >
              {auth?.user?.email?.split("@")[0]}
            </Text>
            <Text style={{ fontSize: 14, color: "#9CA3AF" }}>
              {auth?.user?.email}
            </Text>
          </View>
          <TouchableOpacity onPress={() => signOut()} style={{ padding: 10 }}>
            <LogOut size={24} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* Course Management */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <BookOpen size={20} color="#3B82F6" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: isDark ? "#FFFFFF" : "#111827",
                marginLeft: 8,
              }}
            >
              Courses
            </Text>
          </View>
          <View style={{ gap: 12 }}>
            <TextInput
              placeholder="Course Code"
              placeholderTextColor="#9CA3AF"
              value={newCourse.code}
              onChangeText={(text) =>
                setNewCourse({ ...newCourse, code: text })
              }
              style={{
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                padding: 16,
                borderRadius: 16,
                color: isDark ? "#FFFFFF" : "#111827",
              }}
            />
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TextInput
                placeholder="Course Name"
                placeholderTextColor="#9CA3AF"
                value={newCourse.name}
                onChangeText={(text) =>
                  setNewCourse({ ...newCourse, name: text })
                }
                style={{
                  flex: 1,
                  backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                  padding: 16,
                  borderRadius: 16,
                  color: isDark ? "#FFFFFF" : "#111827",
                }}
              />
              <TouchableOpacity
                onPress={() => addCourse.mutate(newCourse)}
                style={{
                  backgroundColor: "#3B82F6",
                  width: 54,
                  borderRadius: 16,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Plus size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Categories */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <LayoutGrid size={20} color="#3B82F6" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: isDark ? "#FFFFFF" : "#111827",
                marginLeft: 8,
              }}
            >
              Categories
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TextInput
              placeholder="Add Category"
              placeholderTextColor="#9CA3AF"
              value={newCategory.name}
              onChangeText={(text) => setNewCategory({ name: text })}
              style={{
                flex: 1,
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                padding: 16,
                borderRadius: 16,
                color: isDark ? "#FFFFFF" : "#111827",
              }}
            />
            <TouchableOpacity
              onPress={() => addCategory.mutate(newCategory)}
              style={{
                backgroundColor: "#3B82F6",
                width: 54,
                borderRadius: 16,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Plus size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
