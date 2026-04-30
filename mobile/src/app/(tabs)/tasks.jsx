import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  Modal,
  TextInput,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Plus,
  Trash2,
  Calendar,
  Circle,
  CheckCircle2,
  X,
} from "lucide-react-native";
import { useState } from "react";
import KeyboardAvoidingAnimatedView from "../../components/KeyboardAvoidingAnimatedView";

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    due_date: format(new Date(), "yyyy-MM-dd"),
    type: "course",
    course_id: "",
    category_id: "",
    assignment_type: "",
  });

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/tasks`).then((res) => {
        if (!res.ok) throw new Error("Failed to fetch tasks");
        return res.json();
      }),
  });

  const { data: coursesData } = useQuery({
    queryKey: ["courses"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/courses`).then((res) => {
        if (!res.ok) throw new Error("Failed to fetch courses");
        return res.json();
      }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/categories`).then(
        (res) => {
          if (!res.ok) throw new Error("Failed to fetch categories");
          return res.json();
        }
      ),
  });

  const tasks = Array.isArray(tasksData) ? tasksData : [];
  const courses = Array.isArray(coursesData) ? coursesData : [];
  const categories = Array.isArray(categoriesData) ? categoriesData : [];

  const sortedTasks = [...tasks].sort(
    (a, b) => new Date(a.due_date) - new Date(b.due_date)
  );

  const addTask = useMutation({
    mutationFn: (task) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...task,
          // ✅ Fix: safely convert IDs, never send NaN
          course_id: task.course_id ? parseInt(task.course_id) : null,
          category_id: task.category_id ? parseInt(task.category_id) : null,
        }),
      }).then((res) => {
        if (!res.ok) throw new Error("Failed to add task");
        return res.json();
      }),
    onSuccess: () => {
      // ✅ Fix: object syntax required for React Query v5
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setShowModal(false);
      setNewTask({
        title: "",
        due_date: format(new Date(), "yyyy-MM-dd"),
        type: "course",
        course_id: "",
        category_id: "",
        assignment_type: "",
      });
    },
    onError: (err) => console.error("Add task error:", err.message),
  });

  const toggleTask = useMutation({
    mutationFn: (task) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: task.status === "todo" ? "done" : "todo",
        }),
      }).then((res) => {
        if (!res.ok) throw new Error("Failed to update task");
        return res.json();
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }), // ✅ Fix
    onError: (err) => console.error("Toggle task error:", err.message),
  });

  const deleteTask = useMutation({
    mutationFn: (id) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/tasks/${id}`, {
        method: "DELETE",
      }).then((res) => {
        if (!res.ok) throw new Error("Failed to delete task");
        return res.json();
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }), // ✅ Fix
    onError: (err) => console.error("Delete task error:", err.message),
  });

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDark ? "#121212" : "#F9FAFB",
        paddingTop: insets.top,
      }}
    >
      <View
        style={{
          padding: 20,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: isDark ? "#FFFFFF" : "#111827",
          }}
        >
          Tasks
        </Text>
        <TouchableOpacity
          onPress={() => setShowModal(true)}
          style={{
            backgroundColor: "#3B82F6",
            width: 44,
            height: 44,
            borderRadius: 15,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Plus size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 80,
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => toggleTask.mutate(item)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              padding: 16,
              borderRadius: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 5,
              elevation: 1,
            }}
          >
            {item.status === "done" ? (
              <CheckCircle2 size={24} color="#10B981" />
            ) : (
              <Circle size={24} color="#D1D5DB" />
            )}
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "500",
                  color: isDark
                    ? item.status === "done"
                      ? "#4B5563"
                      : "#FFFFFF"
                    : item.status === "done"
                    ? "#9CA3AF"
                    : "#111827",
                  textDecorationLine:
                    item.status === "done" ? "line-through" : "none",
                }}
              >
                {item.title}
              </Text>
              <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>
                {format(new Date(item.due_date), "MMM d")}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => deleteTask.mutate(item.id)}
              style={{ padding: 8 }}
            >
              <Trash2 size={18} color="#EF4444" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text
            style={{ textAlign: "center", color: "#9CA3AF", marginTop: 40 }}
          >
            No tasks found.
          </Text>
        }
      />

      <Modal visible={showModal} animationType="slide" transparent>
        <KeyboardAvoidingAnimatedView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderTopLeftRadius: 32,
              borderTopRightRadius: 32,
              padding: 24,
              paddingBottom: 40,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: isDark ? "#FFFFFF" : "#111827",
                }}
              >
                Add Task
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <X size={24} color={isDark ? "#9CA3AF" : "#6B7280"} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Task Title"
              placeholderTextColor="#9CA3AF"
              value={newTask.title}
              onChangeText={(text) => setNewTask({ ...newTask, title: text })}
              style={{
                backgroundColor: isDark ? "#262626" : "#F3F4F6",
                borderRadius: 16,
                padding: 16,
                color: isDark ? "#FFFFFF" : "#111827",
                fontSize: 16,
                marginBottom: 16,
              }}
            />

            <View style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
              <TextInput
                placeholder="Due Date (YYYY-MM-DD)"
                placeholderTextColor="#9CA3AF"
                value={newTask.due_date}
                onChangeText={(text) =>
                  setNewTask({ ...newTask, due_date: text })
                }
                style={{
                  flex: 1,
                  backgroundColor: isDark ? "#262626" : "#F3F4F6",
                  borderRadius: 16,
                  padding: 16,
                  color: isDark ? "#FFFFFF" : "#111827",
                }}
              />
              <TouchableOpacity
                onPress={() =>
                  setNewTask({
                    ...newTask,
                    type: newTask.type === "course" ? "custom" : "course",
                    course_id: "",
                    category_id: "",
                  })
                }
                style={{
                  flex: 1,
                  backgroundColor: "#3B82F6",
                  borderRadius: 16,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                  {newTask.type === "course" ? "Course" : "Other"}
                </Text>
              </TouchableOpacity>
            </View>

            {newTask.type === "course" ? (
              <ScrollView
                horizontal
                style={{ marginBottom: 16, flexGrow: 0 }}
                showsHorizontalScrollIndicator={false}
              >
                {courses.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setNewTask({ ...newTask, course_id: c.id })}
                    style={{
                      backgroundColor:
                        newTask.course_id === c.id
                          ? "#3B82F6"
                          : isDark
                          ? "#262626"
                          : "#F3F4F6",
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: 12,
                      marginRight: 8,
                    }}
                  >
                    <Text
                      style={{
                        color:
                          newTask.course_id === c.id
                            ? "#FFFFFF"
                            : isDark
                            ? "#FFFFFF"
                            : "#111827",
                      }}
                    >
                      {c.code}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <ScrollView
                horizontal
                style={{ marginBottom: 16, flexGrow: 0 }}
                showsHorizontalScrollIndicator={false}
              >
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() =>
                      setNewTask({ ...newTask, category_id: cat.id })
                    }
                    style={{
                      backgroundColor:
                        newTask.category_id === cat.id
                          ? "#3B82F6"
                          : isDark
                          ? "#262626"
                          : "#F3F4F6",
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: 12,
                      marginRight: 8,
                    }}
                  >
                    <Text
                      style={{
                        color:
                          newTask.category_id === cat.id
                            ? "#FFFFFF"
                            : isDark
                            ? "#FFFFFF"
                            : "#111827",
                      }}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <TouchableOpacity
              disabled={!newTask.title || addTask.isPending}
              onPress={() => addTask.mutate(newTask)}
              style={{
                backgroundColor: "#3B82F6",
                borderRadius: 16,
                padding: 18,
                alignItems: "center",
                opacity: !newTask.title || addTask.isPending ? 0.5 : 1,
              }}
            >
              <Text
                style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "bold" }}
              >
                {addTask.isPending ? "Adding..." : "Create Task"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingAnimatedView>
      </Modal>
    </View>
  );
}