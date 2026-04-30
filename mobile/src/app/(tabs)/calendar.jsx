import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  Circle,
  CheckCircle2,
} from "lucide-react-native";
import { useState } from "react";

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const queryClient = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { data: tasksData } = useQuery({
    queryKey: ["tasks"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/tasks`).then((res) =>
        res.json(),
      ),
  });

  const tasks = Array.isArray(tasksData) ? tasksData : [];

  const toggleTask = useMutation({
    mutationFn: (task) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: task.status === "todo" ? "done" : "todo",
        }),
      }).then((res) => res.json()),
    onSuccess: () => queryClient.invalidateQueries(["tasks"]),
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const selectedTasks =
    tasks?.filter((t) => isSameDay(new Date(t.due_date), selectedDate)) || [];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDark ? "#121212" : "#F9FAFB",
        paddingTop: insets.top,
      }}
    >
      <View style={{ padding: 20 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "bold",
                color: isDark ? "#FFFFFF" : "#111827",
              }}
            >
              Calendar
            </Text>
            <Text style={{ fontSize: 16, color: "#3B82F6", fontWeight: "600" }}>
              {format(currentMonth, "MMMM yyyy")}
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => setCurrentMonth(subMonths(currentMonth, 1))}
              style={{
                padding: 8,
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderRadius: 12,
              }}
            >
              <ChevronLeft size={20} color={isDark ? "#FFFFFF" : "#111827"} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setCurrentMonth(addMonths(currentMonth, 1))}
              style={{
                padding: 8,
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderRadius: 12,
              }}
            >
              <ChevronRight size={20} color={isDark ? "#FFFFFF" : "#111827"} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ flexDirection: "row", marginBottom: 8 }}>
          {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
            <Text
              key={i}
              style={{
                flex: 1,
                textAlign: "center",
                color: "#9CA3AF",
                fontSize: 12,
                fontWeight: "bold",
              }}
            >
              {day}
            </Text>
          ))}
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {calendarDays.map((day, i) => {
            const isSelected = isSameDay(day, selectedDate);
            const isToday = isSameDay(day, new Date());
            const dayTasks = tasks.filter((t) =>
              isSameDay(new Date(t.due_date), day),
            );
            const pendingCount = dayTasks.filter(
              (t) => t.status === "todo",
            ).length;
            const isCurrentMonth = isSameMonth(day, monthStart);

            return (
              <TouchableOpacity
                key={i}
                onPress={() => setSelectedDate(day)}
                style={{
                  width: "14.28%",
                  paddingVertical: 4,
                  justifyContent: "center",
                  alignItems: "center",
                  opacity: isCurrentMonth ? 1 : 0.3,
                  backgroundColor: isSelected ? "#3B82F6" : "transparent",
                  borderRadius: 12,
                  minHeight: 48,
                }}
              >
                <Text
                  style={{
                    color: isSelected
                      ? "#FFFFFF"
                      : isToday
                        ? "#3B82F6"
                        : isDark
                          ? "#FFFFFF"
                          : "#111827",
                    fontWeight: isToday || isSelected ? "bold" : "normal",
                    fontSize: 13,
                  }}
                >
                  {format(day, "d")}
                </Text>
                {dayTasks.length > 0 && (
                  <Text
                    style={{
                      fontSize: 8,
                      fontWeight: "bold",
                      color: isSelected
                        ? "rgba(255,255,255,0.8)"
                        : pendingCount > 0
                          ? "#3B82F6"
                          : "#10B981",
                      marginTop: 1,
                    }}
                  >
                    {dayTasks.length}t
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          padding: 24,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
          elevation: 5,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            color: isDark ? "#FFFFFF" : "#111827",
            marginBottom: 16,
          }}
        >
          Tasks for {format(selectedDate, "MMM d")}
        </Text>

        <FlatList
          data={selectedTasks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => toggleTask.mutate(item)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 16,
                backgroundColor: isDark ? "#262626" : "#F9FAFB",
                padding: 16,
                borderRadius: 20,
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
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text
              style={{ textAlign: "center", color: "#9CA3AF", marginTop: 40 }}
            >
              No tasks for this day.
            </Text>
          }
        />
      </View>
    </View>
  );
}
