import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

export async function DELETE(req: NextRequest) {
  try {
    // Get authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const publicId = searchParams.get('publicId');

    if (!publicId) {
      return NextResponse.json({ error: 'Public ID is required' }, { status: 400 });
    }

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      return NextResponse.json({ error: 'Cloudinary not configured' }, { status: 500 });
    }

    const cloudinary = require('cloudinary').v2;
    
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET
    });

    // Delete asset from Cloudinary
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'video' // Cloudinary treats audio as video
    });

    if (result.result === 'ok') {
      return NextResponse.json({ 
        success: true, 
        message: 'Podcast deleted from cloud storage successfully' 
      });
    } else {
      return NextResponse.json({ 
        error: 'Failed to delete podcast from cloud storage' 
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Error deleting podcast from Cloudinary:', error);
    return NextResponse.json({ 
      error: 'Failed to delete podcast' 
    }, { status: 500 });
  }
}

