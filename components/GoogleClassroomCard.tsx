import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Clock, Calendar, RefreshCw, Bell, FileText, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Course {
    id: string;
    name: string;
    section?: string;
    courseState: string;
    courseWork?: CourseWork[];
    announcements?: Announcement[];
}

interface CourseWork {
    id: string;
    title: string;
    dueDate?: {
        year: number;
        month: number;
        day: number;
    };
    dueTime?: {
        hours: number;
        minutes: number;
    };
}

interface Announcement {
    id: string;
    text: string;
    creationTime: string;
    updateTime: string;
    creatorUserId: string;
    materials?: any[];
}

interface GoogleClassroomCardProps {
    courses: Course[] | null;
    isLoading: boolean;
    error: string | null;
    onSync: () => void;
    isSyncing: boolean;
}

const GoogleClassroomCard: React.FC<GoogleClassroomCardProps> = ({
    courses,
    isLoading,
    error,
    onSync,
    isSyncing
}) => {
    const [expandedCourses, setExpandedCourses] = useState<{ [key: string]: boolean }>({});
    const [isCardExpanded, setIsCardExpanded] = useState(false);

    // Toggle course expansion
    const toggleCourseExpansion = (courseId: string) => {
        setExpandedCourses(prev => ({
            ...prev,
            [courseId]: !prev[courseId]
        }));
    };

    // Toggle entire card expansion
    const toggleCardExpansion = () => {
        setIsCardExpanded(!isCardExpanded);
    };

    // Function to format due date
    const formatDueDate = (dueDate?: { year: number; month: number; day: number }, dueTime?: { hours: number; minutes: number }) => {
        if (!dueDate) return 'No due date';

        const date = new Date(dueDate.year, dueDate.month - 1, dueDate.day);

        if (dueTime) {
            date.setHours(dueTime.hours);
            date.setMinutes(dueTime.minutes);
            return date.toLocaleString();
        }

        return date.toLocaleDateString();
    };

    // Function to format announcement time
    const formatAnnouncementTime = (timestamp: string) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        return date.toLocaleString();
    };

    // Count total assignments and announcements
    const getTotalCounts = () => {
        if (!courses) return { assignments: 0, announcements: 0 };

        return courses.reduce((acc, course) => {
            return {
                assignments: acc.assignments + (course.courseWork?.length || 0),
                announcements: acc.announcements + (course.announcements?.length || 0)
            };
        }, { assignments: 0, announcements: 0 });
    };

    const totalCounts = getTotalCounts();

    return (
        <Card className="bg-white shadow-sm p-6 rounded-xl border border-slate-200 relative overflow-hidden">
            {/* Background gradient for visual appeal */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-50 to-transparent rounded-full -translate-y-32 translate-x-32"></div>

            {/* Header */}
            <div className="flex justify-between items-center mb-4 relative z-10">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">Google Classroom</h2>
                    {courses && courses.length > 0 && (
                        <p className="text-sm text-slate-500">
                            {courses.length} classes · {totalCounts.assignments} assignments · {totalCounts.announcements} announcements
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {!isLoading && courses && courses.length > 0 && (
                        <Button
                            onClick={toggleCardExpansion}
                            variant="ghost"
                            size="sm"
                            className="text-sm"
                        >
                            {isCardExpanded ? (
                                <ChevronUp className="h-4 w-4 mr-1" />
                            ) : (
                                <ChevronDown className="h-4 w-4 mr-1" />
                            )}
                            {isCardExpanded ? "Collapse" : "Expand"}
                        </Button>
                    )}
                    <Button
                        onClick={onSync}
                        variant="outline"
                        size="sm"
                        disabled={isSyncing}
                        className="flex items-center gap-1 text-sm"
                    >
                        {isSyncing ? (
                            <>
                                <RefreshCw className="h-4 w-4 animate-spin" />
                                Syncing...
                            </>
                        ) : (
                            <>
                                <RefreshCw className="h-4 w-4" />
                                Sync
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="space-y-4 relative z-10">
                    <Skeleton className="h-12 w-full rounded-md" />
                    <Skeleton className="h-12 w-full rounded-md" />
                    <Skeleton className="h-12 w-full rounded-md" />
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm relative z-10">
                    {error}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && !courses?.length && (
                <div className="text-center py-6 relative z-10">
                    <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500">No classroom data found</p>
                    <p className="text-slate-400 text-sm mt-1">Click sync to fetch your Google Classroom data</p>
                </div>
            )}

            {/* Course List - Compact View (Default) */}
            {!isLoading && !error && courses && courses.length > 0 && !isCardExpanded && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 relative z-10">
                    {courses.slice(0, 6).map((course) => (
                        <div
                            key={course.id}
                            className="border border-slate-100 rounded-lg p-3 hover:bg-slate-50 transition-colors bg-gradient-to-br from-white to-slate-50"
                        >
                            <div className="flex items-start">
                                <div className="bg-blue-100 p-2 rounded-lg mr-3">
                                    <BookOpen className="h-4 w-4 text-blue-600" />
                                </div>
                                <div className="flex-grow">
                                    <h3 className="font-medium text-slate-800 text-sm line-clamp-1">{course.name}</h3>
                                    {course.section && <p className="text-xs text-slate-500">{course.section}</p>}
                                    <div className="flex justify-between text-xs mt-1">
                                        <span className="text-blue-600">
                                            {course.courseWork?.length || 0} assignments
                                        </span>
                                        <span className="text-green-600">
                                            {course.announcements?.length || 0} announcements
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {courses.length > 6 && (
                        <div
                            className="border border-slate-100 rounded-lg p-3 flex items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors bg-gradient-to-br from-white to-slate-50"
                            onClick={toggleCardExpansion}
                        >
                            <div className="text-center">
                                <Eye className="h-5 w-5 text-slate-400 mx-auto mb-2" />
                                <p className="text-sm font-medium text-slate-600">View all {courses.length} courses</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Course List - Expanded View */}
            {!isLoading && !error && courses && courses.length > 0 && isCardExpanded && (
                <div className="space-y-4 mt-2 relative z-10">
                    {courses.map((course) => (
                        <div key={course.id} className="border border-slate-100 rounded-lg p-4 hover:bg-slate-50 transition-colors bg-gradient-to-br from-white to-slate-50/30">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-medium text-slate-800">{course.name}</h3>
                                    {course.section && <p className="text-sm text-slate-500">{course.section}</p>}
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleCourseExpansion(course.id)}
                                    className="h-8 w-8 p-0"
                                >
                                    {expandedCourses[course.id] ?
                                        <ChevronUp className="h-5 w-5 text-slate-500" /> :
                                        <ChevronDown className="h-5 w-5 text-slate-500" />
                                    }
                                </Button>
                            </div>

                            {expandedCourses[course.id] && (
                                <div className="mt-4">
                                    <Tabs defaultValue="assignments">
                                        <TabsList className="mb-4">
                                            <TabsTrigger value="assignments" className="flex items-center gap-1">
                                                <FileText className="h-4 w-4" />
                                                Assignments
                                            </TabsTrigger>
                                            <TabsTrigger value="announcements" className="flex items-center gap-1">
                                                <Bell className="h-4 w-4" />
                                                Announcements
                                            </TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="assignments">
                                            {course.courseWork && course.courseWork.length > 0 ? (
                                                <div className="space-y-2">
                                                    {course.courseWork.map((work) => (
                                                        <div key={work.id} className="flex items-center justify-between text-sm p-3 bg-white rounded-md border border-slate-100">
                                                            <span className="font-medium text-slate-700">{work.title}</span>
                                                            <span className="flex items-center text-slate-500 text-xs">
                                                                <Clock className="h-3 w-3 mr-1" />
                                                                {formatDueDate(work.dueDate, work.dueTime)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-400 text-center py-4">No assignments</p>
                                            )}
                                        </TabsContent>

                                        <TabsContent value="announcements">
                                            {course.announcements && course.announcements.length > 0 ? (
                                                <div className="space-y-3">
                                                    {course.announcements.map((announcement) => (
                                                        <div key={announcement.id} className="p-3 bg-white rounded-md border border-slate-100">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <p className="text-xs text-slate-500">
                                                                    {formatAnnouncementTime(announcement.updateTime)}
                                                                </p>
                                                            </div>
                                                            <p className="text-sm text-slate-700 whitespace-pre-line">{announcement.text}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-400 text-center py-4">No announcements</p>
                                            )}
                                        </TabsContent>
                                    </Tabs>
                                </div>
                            )}

                            {!expandedCourses[course.id] && (
                                <div className="mt-2 space-y-0">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-blue-600">
                                            {course.courseWork?.length || 0} assignments
                                        </span>
                                        <span className="text-green-600">
                                            {course.announcements?.length || 0} announcements
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};

export default GoogleClassroomCard; 