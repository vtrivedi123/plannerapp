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
import { Plus, Trash2, FileText, X, Save } from "lucide-react-native";
import { useState } from "react";
import KeyboardAvoidingAnimatedView from "../../components/KeyboardAvoidingAnimatedView";

export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const queryClient = useQueryClient();
  const [selectedNote, setSelectedNote] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editNote, setEditNote] = useState({ title: "", content: "" });

  const { data: notesData, isLoading } = useQuery({
    queryKey: ["notes"],
    queryFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/notes`).then((res) =>
        res.json(),
      ),
  });

  const notes = Array.isArray(notesData) ? notesData : [];

  const createNote = useMutation({
    mutationFn: () =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Note", content: "" }),
      }).then((res) => res.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries(["notes"]);
      setSelectedNote(data);
      setEditNote({ title: data.title, content: data.content });
      setShowEditor(true);
    },
  });

  const updateNote = useMutation({
    mutationFn: (note) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["notes"]);
      setShowEditor(false);
    },
  });

  const deleteNote = useMutation({
    mutationFn: (id) =>
      fetch(`${process.env.EXPO_PUBLIC_BASE_URL}/api/notes/${id}`, {
        method: "DELETE",
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["notes"]);
      setShowEditor(false);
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
          Notes
        </Text>
        <TouchableOpacity
          onPress={() => createNote.mutate()}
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
        data={notes}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 80,
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              setSelectedNote(item);
              setEditNote({ title: item.title, content: item.content });
              setShowEditor(true);
            }}
            style={{
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              padding: 20,
              borderRadius: 24,
              marginBottom: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 5,
              elevation: 1,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: isDark ? "#FFFFFF" : "#111827",
              }}
            >
              {item.title}
            </Text>
            <Text
              style={{ fontSize: 14, color: "#9CA3AF", marginTop: 4 }}
              numberOfLines={2}
            >
              {item.content || "No content..."}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text
            style={{ textAlign: "center", color: "#9CA3AF", marginTop: 40 }}
          >
            No notes yet.
          </Text>
        }
      />

      <Modal visible={showEditor} animationType="slide">
        <View
          style={{
            flex: 1,
            backgroundColor: isDark ? "#121212" : "#FFFFFF",
            paddingTop: insets.top,
          }}
        >
          <View
            style={{
              padding: 20,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottomWidth: 1,
              borderBottomColor: isDark ? "#262626" : "#F3F4F6",
            }}
          >
            <TouchableOpacity onPress={() => setShowEditor(false)}>
              <X size={24} color={isDark ? "#FFFFFF" : "#111827"} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                onPress={() =>
                  updateNote.mutate({ id: selectedNote.id, ...editNote })
                }
                style={{
                  backgroundColor: "#10B981",
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 12,
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                  Save
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => deleteNote.mutate(selectedNote.id)}
                style={{
                  backgroundColor: "#EF4444",
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 12,
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView contentContainerStyle={{ padding: 24 }}>
            <TextInput
              value={editNote.title}
              onChangeText={(text) => setEditNote({ ...editNote, title: text })}
              placeholder="Title"
              placeholderTextColor="#9CA3AF"
              style={{
                fontSize: 32,
                fontWeight: "bold",
                color: isDark ? "#FFFFFF" : "#111827",
                marginBottom: 20,
              }}
            />
            <TextInput
              value={editNote.content}
              onChangeText={(text) =>
                setEditNote({ ...editNote, content: text })
              }
              placeholder="Start writing..."
              placeholderTextColor="#9CA3AF"
              multiline
              style={{
                fontSize: 18,
                color: isDark ? "#E5E7EB" : "#374151",
                minHeight: 300,
                textAlignVertical: "top",
              }}
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
