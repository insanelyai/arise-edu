"use client";
import React from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import LogoImage from '../assets/icons/logo.svg';
import MenuIcon from '../assets/icons/menu.svg';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, Database } from "lucide-react";

export const Navbar = () => {
  const { data: session, status } = useSession();

  return (
    <div className="bg-black">
      <div className="px-4">
        <div className="container bg-black">
          <div className="py-4 flex items-center justify-between">
            {/* Logo with gradient effect */}
            <Link href="/" className="relative">
              <div className='absolute w-full top-2 bottom-0 bg-[linear-gradient(to_right,#F7AABE,#B57CEC,#E472D1)] blur-md'></div>
              <LogoImage className="h-12 w-12 relative mt-1"/>
            </Link>
            
            {/* Mobile menu button */}
            <div className='border border-white border-opacity-30 h-10 w-10 inline-flex justify-center items-center rounded-lg sm:hidden'>
              <MenuIcon className="text-white" />
            </div>
            
            {/* Desktop Navigation - Authentication Only */}
            <nav className='text-white gap-6 items-center hidden sm:flex'>
              {!session ? (
                // Show login/signup buttons when not logged in
                <>
                  <Link href="/auth/signin" className='text-opacity-60 text-white hover:text-opacity-100 transition'>
                    Login
                  </Link>
                  <Link href="/auth/signin" className='bg-white py-2 px-4 rounded-lg text-black hover:bg-opacity-90 transition'>
                    Sign Up
                  </Link>
                </>
              ) : (
                // Show user dropdown when logged in
                <DropdownMenu>
                  <DropdownMenuTrigger className="focus:outline-none">
                    <div className="h-10 w-10 rounded-full border-2 border-white/20 overflow-hidden hover:border-white/40 transition">
                      {session.user?.image ? (
                        <img
                          src={session.user.image}
                          alt={session.user?.name || 'User'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-r from-[#F7AABE] via-[#B57CEC] to-[#E472D1] text-white flex items-center justify-center text-lg font-semibold">
                          {session.user?.name ? session.user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                      )}
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 mt-2 bg-black/80 backdrop-blur-md border border-white/20 text-white">
                    <DropdownMenuLabel className="flex flex-col space-y-1">
                      <span className="font-medium">{session.user?.name}</span>
                      <span className="text-xs text-gray-400">{session.user?.email}</span>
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
              )}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};