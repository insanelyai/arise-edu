import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { promises as fs } from 'fs';
import path from 'path';

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

export async function GET(req: NextRequest) {
  try {
    // Get authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      console.log('Cloudinary not configured - returning empty podcasts list');
      return NextResponse.json({ podcasts: [] });
    }

    const cloudinary = require('cloudinary').v2;
    
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET
    });

    // Fetch podcast assets from Cloudinary
    let result;
    try {
      result = await cloudinary.search
        .expression('folder:podcasts AND tags:podcast')
        .max_results(100)
        .execute();
    } catch (cloudinaryError) {
      console.error('Cloudinary API error:', cloudinaryError);
      // Return empty array if Cloudinary fails
      return NextResponse.json({ podcasts: [] });
    }

    // Sort resources by created_at in descending order
    const sortedResources = (result.resources || []).sort((a: any, b: any) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    // Transform Cloudinary assets to match frontend format
    const podcasts = await Promise.all(
      sortedResources.map(async (asset: any) => {
        // Try to load metadata from local file
        let metadata = null;
        try {
          const metadataDir = path.join(process.cwd(), 'data', 'podcast-metadata');
          // Use the same safe filename approach as in generate-podcast
          const safeFileName = asset.public_id.replace(/[\/\\]/g, '_').replace(/[^a-zA-Z0-9_-]/g, '_');
          const metadataFile = path.join(metadataDir, `${safeFileName}.json`);
          const metadataContent = await fs.readFile(metadataFile, 'utf-8');
          metadata = JSON.parse(metadataContent);
        } catch (error) {
          // Metadata file not found, use asset data
          console.log(`No metadata found for asset ${asset.public_id}`);
        }

        return {
          id: asset.public_id,
          title: metadata?.title || asset.context?.title || asset.public_id.split('/').pop() || 'Untitled Podcast',
          fileName: `${asset.public_id.split('/').pop()}.mp3`,
          url: asset.secure_url,
          date: new Date(asset.created_at).toLocaleDateString(),
          size: asset.bytes ? Math.round(asset.bytes / 1024 / 1024 * 100) / 100 : 0,
          createdAt: asset.created_at,
          description: metadata?.description || asset.context?.description || "AI-generated podcast",
          duration: "Generated",
          script: metadata?.script || '',
          voiceStyle: metadata?.voiceStyle || '',
          backgroundMusic: metadata?.backgroundMusic || '',
          podcastLength: metadata?.podcastLength || '',
          format: metadata?.format || '',
          userId: metadata?.userId || '',
          cloudinaryPublicId: asset.public_id,
          thumbnail: `https://picsum.photos/seed/${asset.public_id}/160/160`
        };
      })
    );

    return NextResponse.json({ podcasts });
  } catch (error) {
    console.error('Error fetching podcasts from Cloudinary:', error);
    return NextResponse.json({ error: 'Failed to fetch podcasts' }, { status: 500 });
  }
}
