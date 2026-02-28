"use client";

import Link from "next/link";
import { Montserrat } from "next/font/google";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Compass,
  Brain,
  Mic,
  Code,
  Video,
  LogOut,
  User,
  Settings,
  Trophy,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";

const montserrat = Montserrat({ weight: "600", subsets: ["latin"] });

const routes = [
  {
    label: "Dashboard",
    icon: Home,
    href: "/dashboard",
  },
  {
    label: "Coding Lab",
    icon: Code,
    href: "/onlineCode",
  },
  {
    label: "Smart Meet",
    icon: Video,
    href: "/smart-meet",
  },
  {
    label: "AI Notes",
    icon: Brain,
    href: "/ai-notes",
  },
  {
    label: "AI Visualizer",
    icon: Video,
    href: "/visualizer",
  },
  {
    label: "AI Mentor",
    icon: Mic,
    href: "/ai-mentor",
  },
  // {
  //   label: "Leaderboard",
  //   icon: Trophy,
  //   href: "/leaderboard",
  // },
];

const arRoutes = [
  {
    label: "AR Learning",
    icon: Compass,
    href: "/ar-learning",
  },
  // {
  //   label: "AR Classroom",
  //   icon: Video,
  //   href: "/ar-classroom",
  // },

];

const Sidebar = () => {
  const { data: session, status } = useSession();
  const [isArEnabled, setIsArEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [userInitial, setUserInitial] = useState('U');

  useEffect(() => {
    setMounted(true);
    if (session?.user?.name) {
      setUserInitial(session.user.name.charAt(0).toUpperCase());
    }
  }, [session]);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' });
  };

  // Function to safely render user profile image
  const ProfileImage = () => {
    if (!session?.user) {
      return (
        <div className="h-full w-full bg-gradient-to-r from-[#5C5FFF] to-[#00C2D1] flex items-center justify-center text-3xl font-semibold text-white">
          {userInitial}
        </div>
      );
    }

    return session.user.image ? (
      // Use standard HTML img tag to avoid Next.js Image domain restrictions
      <img
        src={session.user.image}
        alt={session.user.name || 'User'}
        className="h-full w-full object-cover"
        referrerPolicy="no-referrer" // This helps with Google image loading issues
        onError={(e) => {
          // Fallback if image fails to load
          const target = e.target as HTMLImageElement;
          target.onerror = null; // Prevent infinite loop
          target.style.display = 'none';
          const parentElement = target.parentElement;
          if (parentElement) {
            const fallbackDiv = document.createElement('div');
            fallbackDiv.className = 'h-full w-full bg-gradient-to-r from-[#5C5FFF] to-[#00C2D1] flex items-center justify-center text-3xl font-semibold text-white';
            fallbackDiv.textContent = userInitial;
            parentElement.appendChild(fallbackDiv);
          }
        }}
      />
    ) : (
      <div className="h-full w-full bg-gradient-to-r from-[#5C5FFF] to-[#00C2D1] flex items-center justify-center text-3xl font-semibold text-white">
        {userInitial}
      </div>
    );
  };

  return (
    <div className="relative h-full overflow-hidden flex flex-col bg-gradient-to-b from-[#f8f9ff] to-[#f1f5ff] text-slate-800">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#5C5FFF]/5 via-transparent to-[#00C2D1]/5" />
        <div className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(92, 95, 255, 0.08) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Logo Section */}
        <div className="px-6 py-8 flex items-center justify-center">
          <h1
            className={cn(
              "text-3xl font-bold tracking-tight transition-all duration-700",
              mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
              montserrat.className
            )}
          >
            <span className="text-[#5C5FFF] drop-shadow-[0_0_8px_rgba(92,95,255,0.2)]">AR</span>
            <span className="text-[#FF647C] drop-shadow-[0_0_8px_rgba(255,100,124,0.2)]">IS</span>
            <span className="text-[#00C2D1] drop-shadow-[0_0_8px_rgba(0,194,209,0.2)]">E</span>
          </h1>
        </div>

        {/* User Profile */}
        <div className="px-6 pb-6 flex flex-col items-center">
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-slate-200 mb-4 shadow-md">
            <ProfileImage />
          </div>
          <h2 className="text-lg font-medium text-slate-800">{session?.user?.name || 'Welcome'}</h2>
          <p className="text-sm text-slate-500 mt-1 text-center truncate max-w-full">{session?.user?.email || 'Sign in to continue'}</p>
        </div>

        {/* AR Toggle */}
        <div className="px-6 py-2 flex flex-col items-center justify-center gap-2">
          <button
            onClick={() => setIsArEnabled(!isArEnabled)}
            className={cn(
              "relative w-24 h-8 rounded-full transition-all duration-300 ease-in-out",
              isArEnabled ? "bg-[#00C2D1]" : "bg-slate-200"
            )}
          >
            <div
              className={cn(
                "absolute top-1 w-6 h-6 rounded-md bg-white shadow-sm transition-all duration-300 ease-in-out",
                isArEnabled ? "left-[calc(100%-28px)]" : "left-1"
              )}
            />
          </button>
          <span className="text-xs font-medium text-slate-500">AR Mode</span>
        </div>

        {/* Separator */}
        <div className="px-6">
          <div className="h-px bg-slate-200 w-full"></div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "group flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-300",
                pathname === route.href || pathname.startsWith(route.href + "/")
                  ? "bg-white shadow-sm text-slate-800"
                  : "text-slate-600 hover:bg-white/80 hover:text-slate-800"
              )}
            >
              <div className={cn(
                "p-2 rounded-lg transition-all duration-300",
                pathname === route.href || pathname.startsWith(route.href + "/")
                  ? route.label.includes("AI")
                    ? "bg-[#FF647C]/20 text-[#FF647C]"
                    : "bg-[#5C5FFF]/20 text-[#5C5FFF]"
                  : "bg-transparent group-hover:bg-slate-100"
              )}>
                <route.icon size={18} />
              </div>
              <span className="font-medium">{route.label}</span>
            </Link>
          ))}

          {/* AR Routes */}
          {isArEnabled && (
            <div className="mt-4 space-y-1">
              {arRoutes.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className={cn(
                    "group flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-300 animate-in fade-in slide-in-from-top-4",
                    pathname === route.href || pathname.startsWith(route.href + "/")
                      ? "bg-white shadow-sm text-slate-800"
                      : "text-slate-600 hover:bg-white/80 hover:text-slate-800"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg transition-all duration-300",
                    pathname === route.href || pathname.startsWith(route.href + "/")
                      ? "bg-[#00C2D1]/20 text-[#00C2D1]"
                      : "bg-transparent group-hover:bg-slate-100"
                  )}>
                    <route.icon size={18} />
                  </div>
                  <span className="font-medium">{route.label}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="px-4 pb-6 space-y-2">
          <div className="h-px bg-slate-200 w-full mb-4"></div>

          <Link
            href="/settings"
            className="group flex items-center gap-4 px-4 py-3 rounded-lg text-slate-600 hover:bg-white/80 hover:text-slate-800 transition-all duration-300"
          >
            <div className="p-2 rounded-lg bg-transparent group-hover:bg-slate-100">
              <Settings size={18} />
            </div>
            <span className="font-medium">Settings</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full group flex items-center gap-4 px-4 py-3 rounded-lg text-slate-600 hover:bg-white/80 hover:text-slate-800 transition-all duration-300"
          >
            <div className="p-2 rounded-lg bg-transparent group-hover:bg-[#FF647C]/10">
              <LogOut size={18} className="group-hover:text-[#FF647C]" />
            </div>
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
