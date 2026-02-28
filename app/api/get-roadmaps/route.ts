import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'guest';
    
    // Build the path to the roadmaps directory
    const roadmapsDir = path.join(process.cwd(), 'public', 'roadmaps');
    
    // Check if the directory exists
    if (!fs.existsSync(roadmapsDir)) {
      return NextResponse.json({ roadmaps: [] });
    }

    // Read all files in the roadmaps directory
    const files = fs.readdirSync(roadmapsDir);
    
    // Filter for JSON files and read their contents
    const roadmaps = files
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const filePath = path.join(roadmapsDir, file);
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        try {
          return JSON.parse(fileContent);
        } catch (e) {
          console.error(`Error parsing roadmap file ${file}:`, e);
          return null;
        }
      })
      .filter(roadmap => roadmap !== null);
    
    // Filter roadmaps by userId if provided
    const filteredRoadmaps = userId === 'all' 
      ? roadmaps 
      : roadmaps.filter((roadmap: any) => 
          !roadmap.userId || roadmap.userId === userId || roadmap.userId === 'guest'
        );
    
    // Sort by creation date, newest first
    filteredRoadmaps.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ roadmaps: filteredRoadmaps });
  } catch (error) {
    console.error('Error fetching roadmaps:', error);
    return NextResponse.json(
      { error: 'Failed to fetch roadmaps' },
      { status: 500 }
    );
  }
} 