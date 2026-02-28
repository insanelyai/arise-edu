"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    PresentationIcon,
    FileText,
    ClipboardList,
    BookOpen,
    Users,
    MessageSquare,
    Brain,
    FileCheck,
    BarChart2,
    Image as ImageIcon,
    Video,
    TrendingUp,
    Activity,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/use-toast";

interface TeacherStats {
    stats: {
        totalDiagrams: number;
        totalMeetings: number;
        totalContent: number;
    };
    recentActivities: Array<{
        id: string;
        type: string;
        title: string;
        description: string;
        timeAgo: string;
        icon: string;
    }>;
}

const TeacherDashboard = () => {
    const { data: session } = useSession();
    const [firstName, setFirstName] = useState("Teacher");
    const [stats, setStats] = useState<TeacherStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        if (session?.user?.name) {
            setFirstName(session.user.name.split(" ")[0]);
        }
    }, [session]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch("/api/teacher/stats");
                if (response.ok) {
                    const data = await response.json();
                    setStats(data);
                } else {
                    throw new Error("Failed to fetch stats");
                }
            } catch (error) {
                console.error("Error fetching teacher stats:", error);
                toast({
                    title: "Error",
                    description: "Failed to load dashboard statistics",
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        };

        if (session?.user?.email) {
            fetchStats();
        }
    }, [session, toast]);

    const quickActions = [
        {
            title: "Create Presentation",
            icon: PresentationIcon,
            href: "/teacher/ai-ppt",
            description: "Generate AI-powered presentations",
            color: "#5C5FFF"
        },
        {
            title: "Smart Meet",
            icon: Video,
            href: "/teacher/smartmeet",
            description: "AI powered smart meet Summary",
            color: "#5C5FFF"
        },
        {
            title: "Diagram Generator",
            icon: ImageIcon,
            href: "/teacher/diagram-generator",
            description: "Create educational diagrams",
            color: "#5C5FFF"
        },
        {
            title: "AI Paper Generator",
            icon: FileText,
            href: "/teacher/ai-paper",
            description: "Generate assignments and papers",
            color: "#5C5FFF"
        },
    ];

    const getActivityIcon = (iconName: string) => {
        switch (iconName) {
            case "Image":
                return ImageIcon;
            case "Video":
                return Video;
            case "FileText":
                return FileText;
            case "PresentationIcon":
                return PresentationIcon;
            default:
                return Activity;
        }
    };

    return (
        <div className="flex flex-col min-h-screen">
            <div className="flex-1">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">
                            Welcome back, {firstName}!
                        </h1>
                        <p className="text-slate-600 mt-2">
                            Here's what's happening in your classroom today
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                {!isLoading && stats && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <Card className="p-6 bg-gradient-to-br from-indigo-50 to-white border-indigo-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Total Diagrams</p>
                                    <p className="text-3xl font-bold text-indigo-600">
                                        {stats.stats.totalDiagrams}
                                    </p>
                                </div>
                                <div className="p-3 rounded-xl bg-indigo-100">
                                    <ImageIcon className="w-6 h-6 text-indigo-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6 bg-gradient-to-br from-blue-50 to-white border-blue-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Total Meetings</p>
                                    <p className="text-3xl font-bold text-blue-600">
                                        {stats.stats.totalMeetings}
                                    </p>
                                </div>
                                <div className="p-3 rounded-xl bg-blue-100">
                                    <Video className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6 bg-gradient-to-br from-purple-50 to-white border-purple-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Total Content</p>
                                    <p className="text-3xl font-bold text-purple-600">
                                        {stats.stats.totalContent}
                                    </p>
                                </div>
                                <div className="p-3 rounded-xl bg-purple-100">
                                    <TrendingUp className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </Card>
                    </div>
                )}

                {/* Quick Actions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {quickActions.map((action, index) => (
                        <Link key={index} href={action.href}>
                            <Card className="group hover:shadow-lg transition-all p-6 cursor-pointer bg-gradient-to-br from-slate-50 to-white border border-slate-200">
                                <div className="relative">
                                    <div className="flex flex-col items-center text-center">
                                        <div className="p-3 rounded-xl bg-[#f0f1ff] group-hover:bg-[#e8e9ff] transition-colors mb-3">
                                            <action.icon className="w-6 h-6 text-[#5C5FFF]" />
                                        </div>
                                        <h3 className="font-semibold text-slate-800 mb-1">{action.title}</h3>
                                        <p className="text-sm text-slate-600">{action.description}</p>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>

                {/* Recent Activities Card */}
                <Card className="mt-8 p-6 bg-white border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-800">Recent Activities</h3>
                        <Button variant="link" className="text-[#5C5FFF] p-0 h-auto">
                            View All
                        </Button>
                    </div>
                    {isLoading ? (
                        <div className="flex items-center justify-center h-32">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#5C5FFF]"></div>
                        </div>
                    ) : stats && stats.recentActivities.length > 0 ? (
                        <div className="space-y-4">
                            {stats.recentActivities.map((activity) => {
                                const IconComponent = getActivityIcon(activity.icon);
                                return (
                                    <div
                                        key={activity.id}
                                        className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors"
                                    >
                                        <div className="p-2 rounded-full bg-[#f0f1ff]">
                                            <IconComponent className="w-5 h-5 text-[#5C5FFF]" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-slate-800 font-medium">{activity.title}</p>
                                            <p className="text-sm text-slate-600">{activity.description}</p>
                                            <p className="text-xs text-slate-500 mt-1">{activity.timeAgo}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-slate-500">
                            <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <p>No recent activities</p>
                            <p className="text-sm mt-1">Start creating content to see your activities here</p>
                        </div>
                    )}
                </Card>
            </div>

            {/* Copyright Notice */}
            <div className="mt-8 py-4 border-t border-slate-200">
                <p className="text-center text-slate-500 text-sm">
                    © 2025 ARISE. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default TeacherDashboard;
