import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import clientPromise from '@/lib/mongodb';
import { UserSettings, defaultUserSettings } from '@/models/UserSettings';

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token || !token.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('sharecerti');
    const settingsCollection = db.collection<UserSettings>('userSettings');
    const userSettings = await settingsCollection.findOne({ userId: token.email }) as UserSettings | null;

    if (!userSettings) {
      const newSettings = {
        ...defaultUserSettings,
        userId: token.email,
        email: token.email,
        firstName: token.name?.split(' ')[0] || '',
        lastName: token.name?.split(' ')[1] || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await settingsCollection.insertOne(newSettings);
      return NextResponse.json(newSettings);
    }

    return NextResponse.json(userSettings);
  } catch (error) {
    console.error('Error fetching user settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    console.log('PUT /api/user/settings - Starting request');
    
    // Check if MongoDB URI is configured
    if (!process.env.MONGODB_URI) {
      console.log('MongoDB URI not configured');
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
    }
    
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    console.log('Token retrieved:', { email: token?.email, name: token?.name });
    
    if (!token || !token.email) {
      console.log('Unauthorized: No token or email');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    console.log('Request body received, keys:', Object.keys(body));
    
    // Direct MongoDB connection
    let settingsCollection;
    try {
      const client = await clientPromise;
      const db = client.db('sharecerti');
      settingsCollection = db.collection<UserSettings>('userSettings');
      console.log('Database connection established successfully');
    } catch (dbError) {
      console.error('Failed to connect to database:', dbError);
      return NextResponse.json({ 
        error: `Database connection failed: ${dbError instanceof Error ? dbError.message : 'Unknown error'}` 
      }, { status: 500 });
    }

    // Separate the settings data from metadata
    const { createdAt, _id, ...settingsData } = body;
    
    const updatedSettings = {
      ...settingsData,
      userId: token.email,
      updatedAt: new Date(),
    };

    console.log('Attempting to update settings for user:', token.email);
    
    const result = await settingsCollection.updateOne(
      { userId: token.email },
      { 
        $set: updatedSettings,
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true }
    );

    console.log('Update result:', {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      upsertedCount: result.upsertedCount,
      upsertedId: result.upsertedId
    });

    if (result.matchedCount === 0 && result.upsertedCount === 0) {
      console.log('No documents matched or upserted');
      return NextResponse.json(
        { error: 'Failed to update settings - no documents affected' },
        { status: 500 }
      );
    }

    console.log('Settings saved successfully');
    return NextResponse.json({ success: true, settings: updatedSettings });
  } catch (error) {
    console.error('Error updating user settings:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { error: `Failed to update settings: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}
