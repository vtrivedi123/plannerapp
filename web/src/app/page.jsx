"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Plus,
  CheckCircle2,
  Circle,
  BookOpen,
  LayoutGrid,
  Clock,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import useUser from "@/utils/useUser";

export default function Dashboard() {
  const { data: user } = useUser();
  const queryClient = useQueryClient();
  const today = new Date();

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["tasks", "today"],
    queryFn: () =>
      fetch(`/api/tasks?date=${format(today, "yyyy-MM-dd")}`).then((res) =>
        res.json(),
      ),
  });

  const { data: coursesData } = useQuery({
    queryKey: ["courses"],
    queryFn: () => fetch("/api/courses").then((res) => res.json()),
  });

  const toggleTask = useMutation({
    mutationFn: (task) =>
      fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: task.status === "todo" ? "done" : "todo",
        }),
      }).then((res) => res.json()),
    onSuccess: () => queryClient.invalidateQueries(["tasks"]),
  });

  if (tasksLoading)
    return (
      <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>
    );

  const todayTasks = Array.isArray(tasks) ? tasks : [];
  const courses = Array.isArray(coursesData) ? coursesData : [];
  const activeTasks = todayTasks.filter((t) => t.status === "todo");
  const completedTasks = todayTasks.filter((t) => t.status === "done");

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Hello, {user?.name || user?.email?.split("@")[0] || "Planner"}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          It's {format(today, "EEEE, MMMM do")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Agenda Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Clock className="text-blue-600" size={24} />
                Today's Agenda
              </h2>
              <span className="text-xs font-medium px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
                {activeTasks.length} pending
              </span>
            </div>

            <div className="space-y-3">
              {todayTasks.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8 italic">
                  No tasks scheduled for today. Enjoy your day!
                </p>
              ) : (
                todayTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-50 dark:border-[#262626] bg-gray-50/50 dark:bg-[#262626]/50 group hover:border-blue-200 dark:hover:border-blue-800 transition-all cursor-pointer"
                    onClick={() => toggleTask.mutate(task)}
                  >
                    <button className="text-gray-400 dark:text-gray-500 group-hover:text-blue-600 transition-colors">
                      {task.status === "done" ? (
                        <CheckCircle2 className="text-green-500" size={24} />
                      ) : (
                        <Circle size={24} />
                      )}
                    </button>
                    <div className="flex-1">
                      <h3
                        className={`font-medium ${task.status === "done" ? "text-gray-400 dark:text-gray-600 line-through" : "text-gray-900 dark:text-white"}`}
                      >
                        {task.title}
                      </h3>
                      <div className="flex gap-2 mt-1">
                        {task.assignment_type && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800">
                            {task.assignment_type}
                          </span>
                        )}
                        {task.type === "course" && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
                            Course Task
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar/Quick Info Section */}
        <div className="space-y-6">
          {/* Course List */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-200">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BookOpen className="text-blue-600" size={20} />
              Courses
            </h2>
            <div className="space-y-3">
              {courses?.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                  No courses added yet.
                </p>
              ) : (
                courses?.map((course) => (
                  <div
                    key={course.id}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-[#262626] border border-gray-100 dark:border-gray-800"
                  >
                    <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">
                      {course.code}
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {course.name}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Stats/Categories */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
            <h2 className="text-lg font-bold mb-2 flex items-center gap-2">
              <LayoutGrid size={20} />
              Quick Summary
            </h2>
            <div className="mt-4 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-blue-100 text-sm">Completion Rate</span>
                <span className="font-bold">
                  {todayTasks.length > 0
                    ? Math.round(
                        (completedTasks.length / todayTasks.length) * 100,
                      )
                    : 0}
                  %
                </span>
              </div>
              <div className="w-full bg-blue-400/30 rounded-full h-2">
                <div
                  className="bg-white rounded-full h-2 transition-all duration-500"
                  style={{
                    width: `${todayTasks.length > 0 ? (completedTasks.length / todayTasks.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
