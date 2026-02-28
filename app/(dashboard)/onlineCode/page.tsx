"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Code,
  Database,
  Cube,
  ShareNetwork,
  Monitor,
  Stack,
  ArrowRight
} from "phosphor-react";
import { motion } from "framer-motion";

const categories = [
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    description: "Master DSA with company-wise coding questions and practice problems",
    icon: Code,
    href: "/dsa/dashboard",
    bgColor: "bg-blue-50 dark:bg-blue-950/20",
    iconBg: "bg-pink-500 dark:bg-pink-600",
    iconColor: "text-white",
  },
  {
    id: "dbms",
    title: "Database Management Systems",
    description: "Learn SQL queries, database design, and management concepts",
    icon: Database,
    href: "/dbms",
    bgColor: "bg-green-50 dark:bg-green-950/20",
    iconBg: "bg-pink-500 dark:bg-pink-600",
    iconColor: "text-white",
  },
  {
    id: "oops",
    title: "Object-Oriented Programming",
    description: "Understand OOP concepts, design patterns, and principles",
    icon: Cube,
    href: "/oops",
    bgColor: "bg-purple-50 dark:bg-purple-950/20",
    iconBg: "bg-pink-500 dark:bg-pink-600",
    iconColor: "text-white",
  },
  {
    id: "system-design",
    title: "System Design",
    description: "Learn to design scalable systems and distributed architectures",
    icon: Stack,
    href: "/system-design",
    bgColor: "bg-orange-50 dark:bg-orange-950/20",
    iconBg: "bg-pink-500 dark:bg-pink-600",
    iconColor: "text-white",
  },
  {
    id: "os",
    title: "Operating Systems",
    description: "Study OS concepts, processes, memory management, and more",
    icon: Monitor,
    href: "/os",
    bgColor: "bg-indigo-50 dark:bg-indigo-950/20",
    iconBg: "bg-pink-500 dark:bg-pink-600",
    iconColor: "text-white",
  },
  {
    id: "cn",
    title: "Computer Networks",
    description: "Explore networking protocols, TCP/IP, and network architecture",
    icon: ShareNetwork,
    href: "/cn",
    bgColor: "bg-teal-50 dark:bg-teal-950/20",
    iconBg: "bg-pink-500 dark:bg-pink-600",
    iconColor: "text-white",
  },
];

export default function CodingLabPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent mb-4">
            Coding Lab
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Master computer science fundamentals with structured learning paths and practice problems
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card
                  className="border-2 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 cursor-pointer group h-full"
                  onClick={() => router.push(category.href)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl ${category.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`w-6 h-6 ${category.iconColor}`} weight="bold" />
                      </div>
                    </div>
                    <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-200">
                      {category.title}
                    </CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400 mt-2">
                      {category.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="ghost"
                      className="w-full group-hover:bg-slate-200 dark:group-hover:bg-slate-800 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(category.href);
                      }}
                    >
                      Start Learning
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" weight="bold" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
