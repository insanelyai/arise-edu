import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Ensure the roadmaps directory exists
const ensureDirectoryExists = (dirPath: string) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

export async function POST(request: Request) {
  try {
    const { roadmap, userId } = await request.json();
    
    if (!roadmap || !roadmap.title) {
      return NextResponse.json(
        { error: 'Roadmap data is missing or invalid' },
        { status: 400 }
      );
    }

    // Ensure the directory exists
    const roadmapsDir = path.join(process.cwd(), 'public', 'roadmaps');
    ensureDirectoryExists(roadmapsDir);

    // Create a safe filename from the roadmap title
    const safeTitle = roadmap.title.replace(/[^a-z0-9]/gi, '-').toLowerCase();
    const uniqueId = `${safeTitle}-${Date.now()}`;
    const fileName = `${uniqueId}.json`;
    const filePath = path.join(roadmapsDir, fileName);

    // Add progress tracking data to the roadmap
    const roadmapWithProgress = {
      ...roadmap,
      id: uniqueId,
      userId: userId || 'guest',
      createdAt: new Date().toISOString(),
      progress: roadmap.stages.map((stage: any) => ({
        stageId: stage.name.replace(/[^a-z0-9]/gi, '-').toLowerCase(),
        stageName: stage.name,
        completed: false,
        resources: stage.resources.map((resource: any) => ({
          resourceId: resource.name.replace(/[^a-z0-9]/gi, '-').toLowerCase(),
          resourceName: resource.name,
          completed: false
        }))
      }))
    };

    // Save the roadmap as a JSON file
    fs.writeFileSync(filePath, JSON.stringify(roadmapWithProgress, null, 2));

    // Return success with the filename for reference
    return NextResponse.json({ 
      success: true, 
      message: 'Roadmap saved successfully!',
      roadmapId: uniqueId,
      filename: fileName
    });
  } catch (error) {
    console.error('Error saving roadmap:', error);
    return NextResponse.json(
      { error: 'Failed to save roadmap' },
      { status: 500 }
    );
  }
} 