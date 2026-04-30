"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "sonner";
import {
  Home,
  Calendar,
  ListTodo,
  FileText,
  Settings,
  User,
} from "lucide-react";
import useUser from "@/utils/useUser";
import { useState, useEffect } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Navigation() {
  const [pathname, setPathname] = useState("/");
  const { data: user, loading } = useUser();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      setPathname(currentPath);
      if (!loading && !user && !currentPath.startsWith("/account/")) {
        window.location.href = "/account/signin";
      }
    }
  }, [user, loading]);

  // Don't render nav on auth pages
  if (
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/account/")
  ) {
    return null;
  }

  const navItems = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "Calendar", path: "/calendar", icon: Calendar },
    { name: "All Tasks", path: "/tasks", icon: ListTodo },
    { name: "Notes", path: "/notes", icon: FileText },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-white dark:bg-[#1E1E1E] border-r border-gray-200 dark:border-gray-800 h-screen sticky top-0 transition-colors duration-200">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-blue-600">My Planner</h1>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#262626]"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.name}</span>
              </a>
            );
          })}
        </nav>
        {user && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex items-center space-x-3 px-4 py-3 bg-gray-50 dark:bg-[#262626] rounded-xl">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                {user.email?.[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user.name || user.email?.split("@")[0]}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Tabs */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1E1E1E] border-t border-gray-200 dark:border-gray-800 flex justify-around items-center p-2 z-50 transition-colors duration-200">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <a
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                isActive
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] mt-1">{item.name}</span>
            </a>
          );
        })}
      </div>
    </>
  );
}

export default function RootLayout({ children }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <div className="flex min-h-screen bg-gray-50 dark:bg-[#121212] transition-colors duration-200 overflow-x-hidden">
          {!loading && <Navigation />}
          <main
            className={`flex-1 pb-20 md:pb-0 ${
              loading
                ? "opacity-0"
                : "opacity-100 transition-opacity duration-300"
            }`}
          >
            {children}
          </main>
        </div>
        <Toaster position="top-center" expand={false} richColors />
      </ThemeProvider>
    </QueryClientProvider>
  );
}