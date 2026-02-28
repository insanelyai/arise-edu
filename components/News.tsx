"use client";

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { GraduationCap, ExternalLink, AlertCircle, RefreshCw, School, BookOpen, Clock, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';

interface NewsArticle {
    title: string;
    description: string;
    url: string;
    urlToImage: string;
    publishedAt: string;
    source: {
        name: string;
    };
    categories: string[];
}

interface NewsError {
    error: string;
    details?: string;
}

// Category colors and icons for badges
const categoryConfig: { [key: string]: { color: string; icon: React.ReactNode } } = {
    'Exams & Results': {
        color: 'bg-red-50 text-red-600 hover:bg-red-100 border-red-200',
        icon: <TrendingUp className="w-3 h-3" />
    },
    'Admissions': {
        color: 'bg-purple-50 text-purple-600 hover:bg-purple-100 border-purple-200',
        icon: <School className="w-3 h-3" />
    },
    'Career Guidance': {
        color: 'bg-green-50 text-green-600 hover:bg-green-100 border-green-200',
        icon: <GraduationCap className="w-3 h-3" />
    },
    'Education Policy': {
        color: 'bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-200',
        icon: <BookOpen className="w-3 h-3" />
    },
    'General Education': {
        color: 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-gray-200',
        icon: <School className="w-3 h-3" />
    }
};

export default function News() {
    const [news, setNews] = useState<NewsArticle[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<NewsError | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    const fetchNews = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await fetch('/api/news');
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch news');
            }

            if (!data.articles || !Array.isArray(data.articles)) {
                throw new Error('Invalid news data format');
            }

            setNews(data.articles);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load news';
            setError({
                error: errorMessage,
                details: err instanceof Error ? err.stack : undefined
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNews();
    }, [retryCount]);

    const handleRetry = () => {
        setRetryCount(prev => prev + 1);
    };

    if (isLoading) {
        return (
            <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-6 w-32" />
                    </div>
                    <Skeleton className="h-8 w-8 rounded-full" />
                </div>
                <div className="space-y-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex gap-4 items-start">
                            <Skeleton className="h-20 w-20 rounded-lg" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                                <div className="flex gap-2">
                                    <Skeleton className="h-5 w-16 rounded-full" />
                                    <Skeleton className="h-5 w-16 rounded-full" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="p-6">
                <div className="flex flex-col items-center gap-4 text-center">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                    <div className="text-red-500 font-medium">{error.error}</div>
                    <Button
                        variant="outline"
                        onClick={handleRetry}
                        className="mt-2"
                    >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Retry
                    </Button>
                </div>
            </Card>
        );
    }

    return (
        <Card className="p-6 bg-white shadow-sm rounded-xl border border-slate-200">
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            
                            <School className="h-5 w-5 text-orange-500" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Knowledge Hub</h2>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRetry}
                        className="text-slate-600 hover:text-blue-600"
                    >
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                </div>

                {news.length === 0 ? (
                    <div className="text-center py-8">
                        <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                        <div className="text-slate-500 mb-4">No education news available</div>
                        <Button
                            variant="outline"
                            onClick={handleRetry}
                        >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Refresh
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {news.slice(0, 5).map((article, index) => (
                            <a
                                key={index}
                                href={article.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group block hover:bg-slate-50 p-4 rounded-lg transition-all border border-transparent hover:border-slate-200"
                            >
                                <div className="flex gap-4">
                                    {article.urlToImage && (
                                        <div className="relative flex-shrink-0">
                                            <img
                                                src={article.urlToImage}
                                                alt={article.title}
                                                className="w-24 h-24 object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
                                                onError={(e) => {
                                                    e.currentTarget.src = 'https://placehold.co/96x96?text=News';
                                                }}
                                            />
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-slate-800 text-base line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
                                            {article.title}
                                        </h3>
                                        {article.categories && article.categories.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mb-3">
                                                {article.categories.slice(0, 2).map((category, i) => {
                                                    const config = categoryConfig[category] || categoryConfig['General Education'];
                                                    return (
                                                        <Badge
                                                            key={i}
                                                            variant="secondary"
                                                            className={`text-xs flex items-center gap-1 px-2 py-1 border ${config.color}`}
                                                        >
                                                            {config.icon}
                                                            {category}
                                                        </Badge>
                                                    );
                                                })}
                                            </div>
                                        )}
                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-3">
                                                <span className="text-slate-500 flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {new Date(article.publishedAt).toLocaleDateString('en-IN', {
                                                        day: 'numeric',
                                                        month: 'short'
                                                    })}
                                                </span>
                                                <span className="text-blue-600 font-medium">
                                                    {article.source.name}
                                                </span>
                                            </div>
                                            <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                                        </div>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
} 