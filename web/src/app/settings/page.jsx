"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  LogOut,
  Plus,
  Trash2,
  BookOpen,
  LayoutGrid,
  User,
  ChevronRight,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import useUser from "@/utils/useUser";
import { toast } from "sonner";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { data: user } = useUser();
  const queryClient = useQueryClient();

  const [newCourse, setNewCourse] = useState({ code: "", name: "" });
  const [newCategory, setNewCategory] = useState({ name: "" });

  const { data: coursesData } = useQuery({
    queryKey: ["courses"],
    queryFn: () => fetch("/api/courses").then((res) => res.json()),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => fetch("/api/categories").then((res) => res.json()),
  });

  const courses = Array.isArray(coursesData) ? coursesData : [];
  const categories = Array.isArray(categoriesData) ? categoriesData : [];

  const addCourse = useMutation({
    mutationFn: (course) =>
      fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(course),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["courses"]);
      setNewCourse({ code: "", name: "" });
      toast.success("Course added");
    },
  });

  const deleteCourse = useMutation({
    mutationFn: (id) =>
      fetch(`/api/courses/${id}`, { method: "DELETE" }).then((res) =>
        res.json()
      ),
    onSuccess: () => {
      queryClient.invalidateQueries(["courses"]);
      toast.success("Course removed");
    },
  });

  const addCategory = useMutation({
    mutationFn: (cat) =>
      fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cat),
      }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries(["categories"]);
      setNewCategory({ name: "" });
      toast.success("Category added");
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id) =>
      fetch(`/api/categories/${id}`, { method: "DELETE" }).then((res) =>
        res.json()
      ),
    onSuccess: () => {
      queryClient.invalidateQueries(["categories"]);
      toast.success("Category removed");
    },
  });

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Settings
      </h1>

      {/* Profile Section */}
      <section className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
            {user?.email?.[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {user?.name || "User"}
            </h2>
            <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
          </div>
          <a
            href="/account/logout"
            className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-colors"
            title="Log Out"
          >
            <LogOut size={24} />
          </a>
        </div>
      </section>

      {/* Theme Selection */}
      <section className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
          Appearance
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => theme === "dark" && toggleTheme()}
            className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
              theme === "light"
                ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                : "border-gray-100 dark:border-gray-800"
            }`}
          >
            <Sun
              className={theme === "light" ? "text-blue-600" : "text-gray-400"}
              size={24}
            />
            <span
              className={`font-medium ${
                theme === "light"
                  ? "text-blue-600"
                  : "text-gray-600 dark:text-gray-400"
              }`}
            >
              Light Mode
            </span>
          </button>
          <button
            onClick={() => theme === "light" && toggleTheme()}
            className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
              theme === "dark"
                ? "border-blue-600 bg-blue-900/20"
                : "border-gray-100 dark:border-gray-800"
            }`}
          >
            <Moon
              className={theme === "dark" ? "text-blue-400" : "text-gray-400"}
              size={24}
            />
            <span
              className={`font-medium ${
                theme === "dark" ? "text-blue-400" : "text-gray-400"
              }`}
            >
              Dark Mode
            </span>
          </button>
        </div>
      </section>

      {/* Course Management */}
      <section className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <BookOpen className="text-blue-600" size={20} />
          Course Management
        </h2>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Course Code (e.g. CS101)"
              value={newCourse.code}
              onChange={(e) =>
                setNewCourse({ ...newCourse, code: e.target.value })
              }
              className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-sm dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Course Name"
                value={newCourse.name}
                onChange={(e) =>
                  setNewCourse({ ...newCourse, name: e.target.value })
                }
                className="flex-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-sm dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                disabled={
                  !newCourse.code || !newCourse.name || addCourse.isPending
                }
                onClick={() => addCourse.mutate(newCourse)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl font-bold transition-colors disabled:opacity-50"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="p-3 rounded-xl bg-gray-50 dark:bg-[#262626] border border-gray-100 dark:border-gray-800 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    {course.code}
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {course.name}
                  </p>
                </div>
                <button
                  onClick={() => deleteCourse.mutate(course.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-2"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Management */}
      <section className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <LayoutGrid className="text-blue-600" size={20} />
          Other Categories
        </h2>
        <div className="space-y-6">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add New Category (e.g. Work, Gym, Personal)"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ name: e.target.value })}
              className="flex-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-sm dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              disabled={!newCategory.name || addCategory.isPending}
              onClick={() => addCategory.mutate(newCategory)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-3 rounded-xl bg-gray-50 dark:bg-[#262626] border border-gray-100 dark:border-gray-800 flex items-center justify-between"
              >
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {cat.name}
                </span>
                <button
                  onClick={() => deleteCategory.mutate(cat.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}