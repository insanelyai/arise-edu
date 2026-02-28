import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/mongodb';

// GET - Check database status
export async function GET(req: NextRequest) {
  try {
    // Basic auth check for security - only admins should run diagnostics
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('sharecerti');
    const collections = await getCollections();

    // List all collections
    const collectionsList = await db.listCollections().toArray();
    const collectionNames = collectionsList.map((col: any) => col.name);

    // Count users in different collections
    const userCount = await collections.users.countDocuments();
    
    // Check for the fourdev collection
    let fourdevCount = 0;
    if (collectionNames.includes('fourdev')) {
      const fourdevCollection = db.collection('fourdev');
      fourdevCount = await fourdevCollection.countDocuments();
    }

    // Count userStats
    const userStatsCount = await collections.userStats.countDocuments();

    // Get sample users with missing stats
    const sampleUsers = await collections.users.find({}).limit(5).toArray();
    const usersWithoutStats = [];

    for (const user of sampleUsers) {
      const userId = user._id.toString();
      const stats = await collections.userStats.findOne({ userId });
      if (!stats) {
        usersWithoutStats.push({
          id: userId,
          name: user.name,
          email: user.email
        });
      }
    }

    return NextResponse.json({
      success: true,
      collections: collectionNames,
      counts: {
        users: userCount,
        fourdev: fourdevCount,
        userStats: userStatsCount
      },
      diagnostics: {
        usersWithoutStats: usersWithoutStats.length > 0 ? usersWithoutStats : "All sampled users have stats"
      }
    });
  } catch (error) {
    console.error('Error in database diagnostics:', error);
    return NextResponse.json(
      { error: 'Failed to run database diagnostics' },
      { status: 500 }
    );
  }
}

// POST - Fix database issues
export async function POST(req: NextRequest) {
  try {
    // Basic auth check for security - only admins should run this
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('sharecerti');
    const collections = await getCollections();
    
    const results = {
      migratedUsers: 0,
      createdStats: 0,
      fixedStats: 0,
      errors: [] as Array<{
        operation: string;
        userId?: string;
        error: string;
      }>
    };

    // 1. Migrate users from fourdev to users collection if it exists
    if (await db.listCollections({ name: 'fourdev' }).hasNext()) {
      const fourdevCollection = db.collection('fourdev');
      const fourdevUsers = await fourdevCollection.find({}).toArray();
      
      for (const user of fourdevUsers) {
        // Check if user already exists in users collection
        const existingUser = await collections.users.findOne({ 
          $or: [
            { _id: user._id },
            { email: user.email }
          ]
        });

        if (!existingUser) {
          // Add user to users collection
          try {
            // Use insertOne with type casting to avoid type errors
            await collections.users.insertOne(user as any);
            results.migratedUsers++;
          } catch (insertError) {
            console.error('Error inserting user:', insertError);
            results.errors.push({
              operation: 'insertUser',
              userId: user._id?.toString(),
              error: (insertError as Error).message
            });
          }
        }
      }
    }

    // 2. Ensure all users have userStats entries
    const allUsers = await collections.users.find({}).toArray();
    
    for (const user of allUsers) {
      const userId = user._id.toString();
      
      // Check if user has stats
      let userStats = await collections.userStats.findOne({ userId });
      
      if (!userStats) {
        // Create default stats for user
        const newStats = {
          userId,
          totalCoins: 0,
          streakDays: 0,
          lastActive: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        await collections.userStats.insertOne(newStats);
        results.createdStats++;
      }
      
      // Fix any stats with missing or invalid totalCoins
      if (userStats && (userStats.totalCoins === undefined || userStats.totalCoins === null)) {
        await collections.userStats.updateOne(
          { userId },
          { 
            $set: { 
              totalCoins: 0,
              updatedAt: new Date()
            } 
          }
        );
        results.fixedStats++;
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Database optimization completed',
      results
    });
  } catch (error) {
    console.error('Error optimizing database:', error);
    return NextResponse.json(
      { error: 'Failed to optimize database' },
      { status: 500 }
    );
  }
} 