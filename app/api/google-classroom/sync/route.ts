import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

// Mock data for Google Classroom (no OAuth required)
const getMockCourses = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return [
        {
            id: "course_1",
            name: "Introduction to Computer Science",
            section: "CS101 - Section A",
            courseState: "ACTIVE",
            courseWork: [
                {
                    id: "work_1",
                    title: "Assignment 1: Basic Algorithms",
                    dueDate: {
                        year: tomorrow.getFullYear(),
                        month: tomorrow.getMonth() + 1,
                        day: tomorrow.getDate()
                    },
                    dueTime: {
                        hours: 23,
                        minutes: 59
                    }
                },
                {
                    id: "work_2",
                    title: "Quiz: Data Structures",
                    dueDate: {
                        year: nextWeek.getFullYear(),
                        month: nextWeek.getMonth() + 1,
                        day: nextWeek.getDate()
                    },
                    dueTime: {
                        hours: 14,
                        minutes: 0
                    }
                }
            ],
            announcements: [
                {
                    id: "announcement_1",
                    text: "Welcome to CS101! Please review the syllabus and course materials.",
                    creationTime: now.toISOString(),
                    updateTime: now.toISOString(),
                    creatorUserId: "teacher_1"
                }
            ]
        },
        {
            id: "course_2",
            name: "Mathematics for Engineers",
            section: "MATH201 - Section B",
            courseState: "ACTIVE",
            courseWork: [
                {
                    id: "work_3",
                    title: "Homework Set 5: Calculus",
                    dueDate: {
                        year: nextWeek.getFullYear(),
                        month: nextWeek.getMonth() + 1,
                        day: nextWeek.getDate()
                    }
                }
            ],
            announcements: [
                {
                    id: "announcement_2",
                    text: "Office hours this week: Tuesday 2-4 PM and Thursday 3-5 PM.",
                    creationTime: now.toISOString(),
                    updateTime: now.toISOString(),
                    creatorUserId: "teacher_2"
                },
                {
                    id: "announcement_3",
                    text: "Midterm exam scheduled for next month. Study guide will be posted soon.",
                    creationTime: now.toISOString(),
                    updateTime: now.toISOString(),
                    creatorUserId: "teacher_2"
                }
            ]
        },
        {
            id: "course_3",
            name: "Web Development Fundamentals",
            section: "WEB301",
            courseState: "ACTIVE",
            courseWork: [
                {
                    id: "work_4",
                    title: "Project: Build a Portfolio Website",
                    dueDate: {
                        year: nextWeek.getFullYear(),
                        month: nextWeek.getMonth() + 1,
                        day: nextWeek.getDate() + 7
                    },
                    dueTime: {
                        hours: 23,
                        minutes: 59
                    }
                }
            ],
            announcements: []
        }
    ];
};

export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized - No valid session found" },
                { status: 401 }
            );
        }

        // Return mock data instead of calling Google Classroom API
        // This avoids needing Google Classroom OAuth scopes
        const coursesWithDetails = getMockCourses();

        return NextResponse.json({
            status: 'success',
            data: {
                courses: coursesWithDetails
            }
        });
    } catch (error: any) {
        console.error('Error syncing classroom data:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
} 