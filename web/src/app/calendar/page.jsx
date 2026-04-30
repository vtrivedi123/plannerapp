"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addDays,
  eachDayOfInterval,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Circle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const queryClient = useQueryClient();

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ["tasks", format(currentMonth, "yyyy-MM")],
    queryFn: () => fetch("/api/tasks").then((res) => res.json()),
  });

  const tasks = Array.isArray(tasksData) ? tasksData : [];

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

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Calendar
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          {format(currentMonth, "MMMM yyyy")}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 hover:bg-gray-100 dark:hover:bg-[#262626] rounded-xl transition-colors text-gray-600 dark:text-gray-400"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 hover:bg-gray-100 dark:hover:bg-[#262626] rounded-xl transition-colors text-gray-600 dark:text-gray-400"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );

  const renderDays = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return (
      <div className="grid grid-cols-7 mb-2">
        {days.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
          >
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);
    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    return (
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, idx) => {
          const dayTasks = tasks.filter((task) =>
            isSameDay(new Date(task.due_date), day),
          );
          const pendingCount = dayTasks.filter(
            (t) => t.status === "todo",
          ).length;
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={idx}
              onClick={() => setSelectedDate(day)}
              className={`min-h-[80px] p-2 border border-gray-100 dark:border-[#262626] rounded-xl transition-all cursor-pointer flex flex-col
                ${!isCurrentMonth ? "opacity-30" : "bg-white dark:bg-[#1E1E1E]"}
                ${isSelected ? "ring-2 ring-blue-500 border-transparent z-10" : "hover:bg-blue-50/30 dark:hover:bg-blue-900/10"}
              `}
            >
              <span
                className={`text-sm font-medium self-center ${isToday ? "bg-blue-600 text-white px-2 py-0.5 rounded-lg" : "text-gray-700 dark:text-gray-300"}`}
              >
                {format(day, "d")}
              </span>
              {dayTasks.length > 0 && (
                <div className="mt-1 flex flex-col items-center gap-0.5">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${pendingCount > 0 ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" : "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"}`}
                  >
                    {dayTasks.length} {dayTasks.length === 1 ? "task" : "tasks"}
                  </span>
                  {pendingCount > 0 && (
                    <span className="text-[9px] text-gray-400 dark:text-gray-500">
                      {pendingCount} to do
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const selectedTasks =
    tasks?.filter((t) => isSameDay(new Date(t.due_date), selectedDate)) || [];

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
      <div className="flex-1">
        {renderHeader()}
        {renderDays()}
        {renderCells()}
      </div>

      <div className="w-full lg:w-80 space-y-6">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {format(selectedDate, "MMM d, yyyy")}
            </h2>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              {selectedTasks.length}
            </div>
          </div>

          <div className="space-y-4">
            {selectedTasks.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
                No tasks for this day.
              </p>
            ) : (
              selectedTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-xl bg-gray-50 dark:bg-[#262626] border border-gray-100 dark:border-gray-800 group cursor-pointer transition-all hover:border-blue-300 dark:hover:border-blue-700"
                  onClick={() => toggleTask.mutate(task)}
                >
                  <div className="flex gap-3">
                    <div className="mt-1">
                      {task.status === "done" ? (
                        <CheckCircle2 className="text-green-500" size={18} />
                      ) : (
                        <Circle
                          className="text-gray-400 group-hover:text-blue-500"
                          size={18}
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium leading-tight ${task.status === "done" ? "text-gray-400 line-through" : "text-gray-900 dark:text-white"}`}
                      >
                        {task.title}
                      </p>
                      {task.assignment_type && (
                        <span className="text-[10px] mt-1 inline-block text-amber-600 dark:text-amber-400 font-bold uppercase tracking-tighter">
                          {task.assignment_type}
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
    </div>
  );
}
