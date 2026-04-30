import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Clock, BookOpen, CheckCircle2, Circle } from "lucide-react-native";
import { useAuth } from "../../utils/auth/useAuth";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { auth } = useAuth();
  const today = new Date();

  const { data: tasks, isLoading } = useQuery({
    queryKey: ["tasks", "today"],
    queryFn: () =>
      fetch(
        `${process.env.EXPO_PUBLIC_BASE_URL}/api/tasks?date=${format(today, "yyyy-MM-dd")}`,
      ).then((res) => res.json()),
  });

  const { data: coursesData } = useQuery({
    queryKey: ["courses"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/courses`).then((res) =>
        res.json(),
      ),
  });

  const todayTasks = Array.isArray(tasks) ? tasks : [];
  const courses = Array.isArray(coursesData) ? coursesData : [];
  const activeTasks = todayTasks.filter((t) => t.status === "todo");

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
          paddingBottom: insets.bottom + 20,
        }}
      >
        <View style={{ marginBottom: 24 }}>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "bold",
              color: isDark ? "#FFFFFF" : "#111827",
            }}
          >
            Hello, {auth?.user?.email?.split("@")[0] || "Planner"}
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: isDark ? "#9CA3AF" : "#6B7280",
              marginTop: 4,
            }}
          >
            {format(today, "EEEE, MMMM do")}
          </Text>
        </View>

        {/* Today's Agenda */}
        <View
          style={{
            backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
            borderRadius: 24,
            padding: 20,
            marginBottom: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 15,
            elevation: 2,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Clock size={20} color="#3B82F6" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: isDark ? "#FFFFFF" : "#111827",
                  marginLeft: 8,
                }}
              >
                Today's Agenda
              </Text>
            </View>
            <View
              style={{
                backgroundColor: isDark ? "rgba(59, 130, 246, 0.1)" : "#EFF6FF",
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 10,
              }}
            >
              <Text
                style={{ fontSize: 12, color: "#3B82F6", fontWeight: "600" }}
              >
                {activeTasks.length} pending
              </Text>
            </View>
          </View>

          {todayTasks.length === 0 ? (
            <Text
              style={{
                textAlign: "center",
                color: "#9CA3AF",
                paddingVertical: 20,
                fontStyle: "italic",
              }}
            >
              No tasks for today.
            </Text>
          ) : (
            todayTasks.map((task) => (
              <View
                key={task.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                {task.status === "done" ? (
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
                        ? task.status === "done"
                          ? "#4B5563"
                          : "#FFFFFF"
                        : task.status === "done"
                          ? "#9CA3AF"
                          : "#111827",
                      textDecorationLine:
                        task.status === "done" ? "line-through" : "none",
                    }}
                  >
                    {task.title}
                  </Text>
                  {task.assignment_type && (
                    <Text
                      style={{
                        fontSize: 10,
                        color: "#F59E0B",
                        fontWeight: "bold",
                        marginTop: 2,
                      }}
                    >
                      {task.assignment_type.toUpperCase()}
                    </Text>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* Course List */}
        <View
          style={{
            backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
            borderRadius: 24,
            padding: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 15,
            elevation: 2,
          }}
        >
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

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
          >
            {courses.length === 0 ? (
              <Text style={{ color: "#9CA3AF", fontSize: 14 }}>
                No courses added yet.
              </Text>
            ) : (
              courses.map((course) => (
                <View
                  key={course.id}
                  style={{
                    backgroundColor: isDark ? "#262626" : "#F3F4F6",
                    padding: 12,
                    borderRadius: 16,
                    marginRight: 12,
                    minWidth: 120,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "bold",
                      color: "#3B82F6",
                      marginBottom: 2,
                    }}
                  >
                    {course.code}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: isDark ? "#E5E7EB" : "#374151",
                    }}
                    numberOfLines={1}
                  >
                    {course.name}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}
