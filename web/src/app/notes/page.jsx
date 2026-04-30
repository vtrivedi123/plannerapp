"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus, Trash2, Search, FileText, X, Save } from "lucide-react";
import { toast } from "sonner";

export default function NotesPage() {
  const [search, setSearch] = useState("");
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editNote, setEditNote] = useState({ title: "", content: "" });

  const queryClient = useQueryClient();

  const { data: notesData, isLoading } = useQuery({
    queryKey: ["notes"],
    queryFn: () => fetch("/api/notes").then((res) => res.json()),
  });

  const notes = Array.isArray(notesData) ? notesData : [];

  const createNote = useMutation({
    mutationFn: () =>
      fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Note", content: "" }),
      }).then((res) => res.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries(["notes"]);
      setSelectedNote(data);
      setEditNote({ title: data.title, content: data.content });
      setIsEditing(true);
      toast.success("Note created");
    },
  });

  const updateNote = useMutation({
    mutationFn: (note) =>
      fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["notes"]);
      toast.success("Note saved");
    },
  });

  const deleteNote = useMutation({
    mutationFn: (id) =>
      fetch(`/api/notes/${id}`, { method: "DELETE" }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["notes"]);
      setSelectedNote(null);
      setIsEditing(false);
      toast.success("Note deleted");
    },
  });

  if (isLoading)
    return (
      <div className="p-8 text-center text-gray-500">Loading Notes...</div>
    );

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex h-screen bg-white dark:bg-[#121212] transition-colors duration-200">
      {/* Sidebar List */}
      <div
        className={`w-full md:w-80 border-r border-gray-200 dark:border-gray-800 flex flex-col ${selectedNote && isEditing ? "hidden md:flex" : "flex"}`}
      >
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Notes
            </h1>
            <button
              onClick={() => createNote.mutate()}
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-50 dark:bg-[#1E1E1E] rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              onClick={() => {
                setSelectedNote(note);
                setEditNote({ title: note.title, content: note.content });
                setIsEditing(true);
              }}
              className={`p-4 border-b border-gray-50 dark:border-[#1E1E1E] cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-[#1E1E1E] ${selectedNote?.id === note.id ? "bg-blue-50 dark:bg-blue-900/20" : ""}`}
            >
              <h3 className="font-bold text-gray-900 dark:text-white truncate">
                {note.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-1">
                {note.content || "No content..."}
              </p>
              <p className="text-[10px] text-gray-400 mt-2">
                {format(new Date(note.updated_at), "MMM d, h:mm a")}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Area */}
      <div
        className={`flex-1 flex flex-col ${!isEditing ? "hidden md:flex items-center justify-center" : "flex"}`}
      >
        {isEditing ? (
          <>
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <button
                onClick={() => setIsEditing(false)}
                className="md:hidden p-2 text-gray-500"
              >
                <X size={24} />
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    updateNote.mutate({ id: selectedNote.id, ...editNote })
                  }
                  className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-xl flex items-center gap-2 px-4 transition-colors font-medium text-sm"
                >
                  <Save size={18} />
                  Save
                </button>
                <button
                  onClick={() => deleteNote.mutate(selectedNote.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 p-6 space-y-4">
              <input
                type="text"
                value={editNote.title}
                onChange={(e) =>
                  setEditNote({ ...editNote, title: e.target.value })
                }
                placeholder="Note Title"
                className="w-full text-3xl font-bold bg-transparent border-none outline-none text-gray-900 dark:text-white"
              />
              <textarea
                value={editNote.content}
                onChange={(e) =>
                  setEditNote({ ...editNote, content: e.target.value })
                }
                placeholder="Start writing..."
                className="w-full flex-1 bg-transparent border-none outline-none resize-none text-lg text-gray-700 dark:text-gray-300 leading-relaxed"
              />
            </div>
          </>
        ) : (
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-gray-100 dark:bg-[#1E1E1E] rounded-3xl flex items-center justify-center mx-auto text-gray-400">
              <FileText size={40} />
            </div>
            <p className="text-gray-500 dark:text-gray-400">
              Select a note or create a new one
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
