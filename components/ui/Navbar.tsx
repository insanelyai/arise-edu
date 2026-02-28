"use client";
import React from "react";
import { FloatingNav } from "./auth/floating-navbar";
import { useSession, signOut } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, Database } from "lucide-react";
import Link from "next/link";

export function FloatingNavDemo() {
  const { data: session, status } = useSession();

  const navItems = [
    {
      name: "Home",
      link: "/",
    },
    {
      name: "About",
      link: "/about",
    },
    {
      name: "Contact Us",
      link: "/contact",
    },
  ];

  // Add login/signup links only if user is not logged in
  if (!session) {
    navItems.push(
      {
        name: "Login",
        link: "/auth/signin",
      },
      {
        name: "Sign Up",
        link: "/auth/signin",
      }
    );
  }

  return (
    <div className="flex w-full justify-end items-center">
      <FloatingNav navItems={navItems} />

      {session?.user && (
        <div className="fixed top-10 right-4 z-[5000]">
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none">
              <div className="h-10 w-10 rounded-full border-2 border-white/20 overflow-hidden">
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || 'User'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-r from-[#5C5FFF] to-[#00C2D1] text-white flex items-center justify-center text-lg font-semibold">
                    {session.user.name ? session.user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mt-2 bg-white/10 backdrop-blur-md border border-white/20 text-white">
              <DropdownMenuLabel className="flex flex-col space-y-1">
                <span className="font-medium">{session.user.name}</span>
                <span className="text-xs text-gray-400">{session.user.email}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/20" />
              <Link href="/dashboard">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-2 hover:bg-white/10">
                  <User className="h-4 w-4" />
                  <span>Dashboard</span>
                </DropdownMenuItem>
              </Link>
              {/* <Link href="/admin/database">
                <DropdownMenuItem className="cursor-pointer flex items-center gap-2 hover:bg-white/10">
                  <Database className="h-4 w-4" />
                  <span>Admin Tools</span>
                </DropdownMenuItem>
              </Link> */}
              <DropdownMenuItem
                className="cursor-pointer flex items-center gap-2 text-red-400 hover:bg-white/10"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
}
