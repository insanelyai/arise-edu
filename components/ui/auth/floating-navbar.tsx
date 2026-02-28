"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

export const FloatingNav = ({
  navItems,
  className,
}: {
  navItems: {
    name: string;
    link: string;
  }[];
  className?: string;
}) => {
  const [visible, setVisible] = useState(true);
  const pathname = usePathname();
  const isLandingPage = pathname === "/";

  let lastScrollY = 0;

  const controlNavbar = () => {
    if (window.scrollY > lastScrollY) {
      setVisible(false);
    } else {
      setVisible(true);
    }
    lastScrollY = window.scrollY;
  };

  useEffect(() => {
    window.addEventListener("scroll", controlNavbar);
    return () => {
      window.removeEventListener("scroll", controlNavbar);
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{
          opacity: 1,
          y: -100,
        }}
        animate={{
          y: visible ? 0 : -100,
          opacity: visible ? 1 : 0,
        }}
        transition={{
          duration: 0.2,
        }}
        className={cn(
          "flex max-w-fit fixed top-10 inset-x-0 mx-auto border rounded-full z-[5000] pr-8 items-center justify-center space-x-8",
          isLandingPage
            ? "border-white/20 bg-white/10 backdrop-blur-sm shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]"
            : "border-transparent dark:border-white/[0.2] dark:bg-black bg-[#0A0A1B] shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.07),0px_10px_15px_-3px_rgba(0,0,0,0.1)]",
          "py-2 px-8",
          className
        )}
      >
        {navItems.map((navItem, idx) => (
          <Link
            key={`link=${idx}`}
            href={navItem.link}
            className={cn(
              "relative items-center flex text-base font-medium transition-colors group",
              isLandingPage
                ? "text-white hover:text-white/80"
                : "text-white hover:text-white/80"
            )}
          >
            <span>{navItem.name}</span>
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-white group-hover:w-full transition-all duration-300"></span>
          </Link>
        ))}
      </motion.div>
    </AnimatePresence>
  );
};
