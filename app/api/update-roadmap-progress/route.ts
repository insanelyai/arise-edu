import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const { roadmapId, stageId, resourceId, completed } = await request.json();
    
    if (!roadmapId) {
      return NextResponse.json(
        { error: 'Roadmap ID is required' },
        { status: 400 }
      );
    }

    // Build the path to the roadmap file
    const roadmapFilePath = path.join(process.cwd(), 'public', 'roadmaps', `${roadmapId}.json`);
    
    // Check if the file exists
    if (!fs.existsSync(roadmapFilePath)) {
      return NextResponse.json(
        { error: 'Roadmap not found' },
        { status: 404 }
      );
    }

    // Read the roadmap file
    const roadmapContent = fs.readFileSync(roadmapFilePath, 'utf-8');
    const roadmap = JSON.parse(roadmapContent);

    // Update the progress
    if (stageId && typeof completed === 'boolean') {
      // Update stage completion status
      const stageIndex = roadmap.progress.findIndex((stage: any) => stage.stageId === stageId);
      
      if (stageIndex !== -1) {
        roadmap.progress[stageIndex].completed = completed;
        
        // If marking stage as completed, mark all its resources as completed too
        if (completed) {
          roadmap.progress[stageIndex].resources.forEach((resource: any) => {
            resource.completed = true;
          });
        }
      }
    } else if (stageId && resourceId && typeof completed === 'boolean') {
      // Update resource completion status
      const stageIndex = roadmap.progress.findIndex((stage: any) => stage.stageId === stageId);
      
      if (stageIndex !== -1) {
        const resourceIndex = roadmap.progress[stageIndex].resources.findIndex(
          (resource: any) => resource.resourceId === resourceId
        );
        
        if (resourceIndex !== -1) {
          roadmap.progress[stageIndex].resources[resourceIndex].completed = completed;
          
          // Check if all resources are completed and update stage status accordingly
          const allResourcesCompleted = roadmap.progress[stageIndex].resources.every(
            (resource: any) => resource.completed
          );
          
          if (allResourcesCompleted) {
            roadmap.progress[stageIndex].completed = true;
          } else {
            roadmap.progress[stageIndex].completed = false;
          }
        }
      }
    }

    // Save the updated roadmap
    fs.writeFileSync(roadmapFilePath, JSON.stringify(roadmap, null, 2));

    return NextResponse.json({ 
      success: true, 
      message: 'Roadmap progress updated successfully' 
    });
  } catch (error) {
    console.error('Error updating roadmap progress:', error);
    return NextResponse.json(
      { error: 'Failed to update roadmap progress' },
      { status: 500 }
    );
  }
} 