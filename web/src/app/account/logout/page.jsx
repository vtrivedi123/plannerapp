import { useEffect } from "react";
import useAuth from "@/utils/useAuth";

function MainComponent() {
  const { signOut } = useAuth();

  useEffect(() => {
    signOut({ redirect: false }).then(() => {
      window.location.href = "/account/signin";
    });
  }, []);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-50 dark:bg-[#121212] p-4 text-gray-600 dark:text-gray-400">
      Signing out...
    </div>
  );
}

export default MainComponent;