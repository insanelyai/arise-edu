import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  try {
    const podcastsDir = path.join(process.cwd(), 'public', 'podcasts');
    
    // Create directory if it doesn't exist
    await fs.mkdir(podcastsDir, { recursive: true });
    
    // Read all files in the podcasts directory
    const files = await fs.readdir(podcastsDir);
    
    // Filter for MP3 files and get their stats
    const podcasts = await Promise.all(
      files
        .filter(file => file.endsWith('.mp3'))
        .map(async (file) => {
          const stats = await fs.stat(path.join(podcastsDir, file));
          const nameParts = file.replace('.mp3', '').split('-');
          const timestamp = parseInt(nameParts[0]);
          const title = nameParts.slice(1).join('-').replace(/_/g, ' ');
          
          return {
            id: file.replace('.mp3', ''),
            title: title,
            fileName: file,
            url: `/podcasts/${file}`,
            date: new Date(timestamp).toLocaleDateString(),
            size: Math.round(stats.size / 1024 / 1024 * 100) / 100, // Size in MB
            createdAt: stats.birthtime
          };
        })
    );

    // Sort podcasts by creation date (newest first)
    podcasts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return NextResponse.json({ podcasts });
  } catch (error) {
    console.error('Error listing podcasts:', error);
    return NextResponse.json({ error: 'Failed to list podcasts' }, { status: 500 });
  }
} 