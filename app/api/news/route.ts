import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const apiKey = process.env.NEWS_API_KEY || process.env.NEXT_PUBLIC_NEWS_API_KEY;
        if (!apiKey) {
            console.error('News API key is missing');
            throw new Error('News API key is not configured');
        }

        const everythingUrl = 'https://newsapi.org/v2/everything';

        // Education-specific search terms
        const educationTerms = [
            'education',
            'exam',
            'student',
            'school',
            'college',
            'university'
        ];

        // Indian education institutions and terms
        const indianTerms = [
            'CBSE',
            'ICSE',
            'IIT',
            'NIT',
            'UGC',
            'AICTE',
            'NCERT'
        ];

        // Build a query that requires both education and India context
        const query = `(${educationTerms.join(' OR ')}) AND (India OR ${indianTerms.join(' OR ')})`;

        const params = new URLSearchParams({
            q: query,
            apiKey: apiKey,
            pageSize: '20',
            language: 'en',
            sortBy: 'publishedAt',
            domains: 'ndtv.com,hindustantimes.com,indianexpress.com,timesofindia.indiatimes.com,news18.com,indiatoday.in,thehindu.com,educationtimes.com,shiksha.com,careers360.com'
        });

        const response = await fetch(`${everythingUrl}?${params.toString()}`, {
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Arise/1.0',
            }
        });

        const data = await response.json();

        console.log('News API Response:', {
            status: response.status,
            statusText: response.statusText,
            articleCount: data.articles?.length || 0
        });

        if (!response.ok) {
            console.error('News API error:', data);
            throw new Error(`News API error: ${data.message || response.statusText}`);
        }

        if (!data.articles || !Array.isArray(data.articles)) {
            console.error('Invalid response format:', data);
            throw new Error('Invalid response format from News API');
        }

        // Education-related categories
        const educationCategories = {
            'Exams & Results': ['exam', 'result', 'score', 'rank', 'merit'],
            'Admissions': ['admission', 'application', 'enrollment', 'registration'],
            'Career Guidance': ['career', 'job', 'placement', 'skill', 'training'],
            'Education Policy': ['policy', 'regulation', 'reform', 'rule', 'guideline'],
            'Campus News': ['campus', 'college', 'university', 'institute'],
            'School Education': ['school', 'cbse', 'icse', 'board', 'class'],
            'Higher Education': ['degree', 'graduate', 'postgraduate', 'phd', 'research'],
            'Scholarships': ['scholarship', 'fellowship', 'grant', 'fund']
        };

        const processedArticles = data.articles
            .filter(article =>
                article.title &&
                article.description &&
                !article.title.toLowerCase().includes('advertisement') &&
                !article.description.toLowerCase().includes('advertisement')
            )
            .map(article => {
                const content = (article.title + ' ' + article.description).toLowerCase();

                // Find relevant education categories
                const categories = Object.entries(educationCategories)
                    .filter(([_, keywords]) =>
                        keywords.some(keyword => content.includes(keyword))
                    )
                    .map(([category]) => category);

                // Add a default category if none found
                if (categories.length === 0) {
                    categories.push('General Education');
                }

                return {
                    ...article,
                    categories: categories
                };
            });

        if (processedArticles.length === 0) {
            console.log('No education news articles found');
        } else {
            console.log(`Successfully fetched ${processedArticles.length} education articles`);
        }

        return NextResponse.json({
            status: 'success',
            totalResults: processedArticles.length,
            articles: processedArticles
        });
    } catch (error) {
        console.error('Error in news API route:', error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to fetch news',
                details: error instanceof Error ? error.stack : undefined
            },
            { status: 500 }
        );
    }
} 