"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus, CheckCircle2, Circle, Trash2, Calendar, X } from "lucide-react";
import { toast } from "sonner";

export default function AllTasks() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    due_date: format(new Date(), "yyyy-MM-dd"),
    type: "course",
    course_id: "",
    category_id: "",
    assignment_type: "",
  });

  const queryClient = useQueryClient();

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () =>
      fetch("/api/tasks").then((res) => {
        if (!res.ok) throw new Error("Failed to fetch tasks");
        return res.json();
      }),
  });

  const { data: coursesData } = useQuery({
    queryKey: ["courses"],
    queryFn: () =>
      fetch("/api/courses").then((res) => {
        if (!res.ok) throw new Error("Failed to fetch courses");
        return res.json();
      }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      fetch("/api/categories").then((res) => {
        if (!res.ok) throw new Error("Failed to fetch categories");
        return res.json();
      }),
  });

  const tasks = Array.isArray(tasksData) ? tasksData : [];
  const courses = Array.isArray(coursesData) ? coursesData : [];
  const categories = Array.isArray(categoriesData) ? categoriesData : [];

  const addTask = useMutation({
    mutationFn: (task) =>
      fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      }).then((res) => {
        if (!res.ok) throw new Error("Failed to add task");
        return res.json();
      }),
    onSuccess: () => {
      // ✅ Fix: use object syntax for React Query v5
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setShowAddModal(false);
      setNewTask({
        title: "",
        due_date: format(new Date(), "yyyy-MM-dd"),
        type: "course",
        course_id: "",
        category_id: "",
        assignment_type: "",
      });
      toast.success("Task added successfully");
    },
    onError: (err) => toast.error(`Error: ${err.message}`),
  });

  const toggleTask = useMutation({
    mutationFn: (task) =>
      fetch(`/api/tasks/${task.id}`, {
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
    onError: (err) => toast.error(`Error: ${err.message}`),
  });

  const deleteTask = useMutation({
    mutationFn: (id) =>
      fetch(`/api/tasks/${id}`, { method: "DELETE" }).then((res) => {
        if (!res.ok) throw new Error("Failed to delete task");
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] }); // ✅ Fix
      toast.success("Task deleted");
    },
    onError: (err) => toast.error(`Error: ${err.message}`),
  });

  if (isLoading)
    return (
      <div className="p-8 text-center text-gray-500">Loading Tasks...</div>
    );

  const sortedTasks = [...tasks].sort(
    (a, b) => new Date(a.due_date) - new Date(b.due_date)
  );

  const handleAddTask = () => {
    // ✅ Fix: sanitize course_id / category_id so we never send NaN
    addTask.mutate({
      ...newTask,
      course_id: newTask.course_id ? parseInt(newTask.course_id) : null,
      category_id: newTask.category_id ? parseInt(newTask.category_id) : null,
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          All Tasks
        </h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-medium transition-colors"
        >
          <Plus size={20} />
          Add Task
        </button>
      </div>

      <div className="space-y-4">
        {sortedTasks.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#1E1E1E] rounded-3xl border border-dashed border-gray-200 dark:border-gray-800">
            <p className="text-gray-500 dark:text-gray-400">
              No tasks found. Click "Add Task" to get started!
            </p>
          </div>
        ) : (
          sortedTasks.map((task) => {
            const course = courses.find((c) => c.id === task.course_id);
            const category = categories.find((c) => c.id === task.category_id);
            return (
              <div
                key={task.id}
                className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-4 group transition-colors hover:border-blue-200 dark:hover:border-blue-900"
              >
                <button
                  onClick={() => toggleTask.mutate(task)}
                  className="text-gray-400 dark:text-gray-500 hover:text-blue-600 transition-colors"
                >
                  {task.status === "done" ? (
                    <CheckCircle2 className="text-green-500" size={24} />
                  ) : (
                    <Circle size={24} />
                  )}
                </button>
                <div className="flex-1">
                  <h3
                    className={`font-medium ${
                      task.status === "done"
                        ? "text-gray-400 line-through"
                        : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {task.title}
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span className="text-[10px] flex items-center gap-1 text-gray-500 dark:text-gray-400">
                      <Calendar size={12} />
                      {format(new Date(task.due_date), "MMM d")}
                    </span>
                    {task.type === "course" && course && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
                        {course.code}
                      </span>
                    )}
                    {task.type === "custom" && category && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-800">
                        {category.name}
                      </span>
                    )}
                    {task.assignment_type && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800">
                        {task.assignment_type}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deleteTask.mutate(task.id)}
                  className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1E1E] w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                New Task
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Task Title
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="What needs to be done?"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTask.due_date}
                    onChange={(e) =>
                      setNewTask({ ...newTask, due_date: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Type
                  </label>
                  <select
                    value={newTask.type}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        type: e.target.value,
                        course_id: "",
                        category_id: "",
                        assignment_type: "",
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                  >
                    <option value="course">College Course</option>
                    <option value="custom">Other Category</option>
                  </select>
                </div>
              </div>

              {newTask.type === "course" ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Select Course
                    </label>
                    <select
                      value={newTask.course_id}
                      onChange={(e) =>
                        setNewTask({
                          ...newTask,
                          course_id: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Choose Course...</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} - {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Assignment Type
                    </label>
                    <select
                      value={newTask.assignment_type}
                      onChange={(e) =>
                        setNewTask({
                          ...newTask,
                          assignment_type: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Type...</option>
                      <option value="Assignment">Assignment</option>
                      <option value="Exam">Exam</option>
                      <option value="Project">Project</option>
                      <option value="Quiz">Quiz</option>
                      <option value="Reading">Reading</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Select Category
                  </label>
                  <select
                    value={newTask.category_id}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        category_id: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#262626] px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Choose Category...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                disabled={!newTask.title || addTask.isPending}
                onClick={handleAddTask}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-4 rounded-2xl font-bold transition-all transform active:scale-95 disabled:opacity-50"
              >
                {addTask.isPending ? "Adding..." : "Add Task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}