import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// GET - Check user coin status
export async function GET(req: NextRequest) {
  try {
    // Basic auth check for security
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const collections = await getCollections();
    
    // Check stats for specific user if provided
    const userIdParam = req.nextUrl.searchParams.get('userId');
    if (userIdParam) {
      const userStats = await collections.userStats.findOne({ userId: userIdParam });
      
      // Handle userIdParam as ObjectId if it has the right format
      let user = null;
      try {
        if (/^[0-9a-fA-F]{24}$/.test(userIdParam)) {
          user = await collections.users.findOne({ _id: new ObjectId(userIdParam) });
        }
      } catch (err) {
        console.error('Error finding user by ObjectId:', err);
      }
      
      return NextResponse.json({
        success: true,
        user: user ? {
          id: user._id.toString(),
          name: user.name,
          email: user.email
        } : null,
        stats: userStats ? {
          userId: userStats.userId,
          totalCoins: userStats.totalCoins,
          streakDays: userStats.streakDays,
          lastActive: userStats.lastActive
        } : null
      });
    }
    
    // Get all users and their stats, limited to 10 for brevity
    const allStats = await collections.userStats.find({}).limit(10).toArray();
    
    // Map user stats to include user details
    const statsWithUsers = await Promise.all(
      allStats.map(async (stats) => {
        // Try to find user by ObjectId if possible
        let user = null;
        try {
          if (typeof stats.userId === 'string' && /^[0-9a-fA-F]{24}$/.test(stats.userId)) {
            user = await collections.users.findOne({ _id: new ObjectId(stats.userId) });
          }
        } catch (err) {
          console.error('Error finding user:', err);
        }
        
        return {
          userId: stats.userId,
          name: user?.name || 'Unknown User',
          totalCoins: stats.totalCoins || 0,
          streakDays: stats.streakDays || 0,
          lastActive: stats.lastActive
        };
      })
    );
    
    return NextResponse.json({
      success: true,
      stats: statsWithUsers
    });
  } catch (error) {
    console.error('Error checking coin status:', error);
    return NextResponse.json(
      { error: 'Failed to check coin status' },
      { status: 500 }
    );
  }
}

// POST - Fix user coin issues
export async function POST(req: NextRequest) {
  try {
    // Basic auth check for security
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Get request body for specific actions
    const body = await req.json();
    const { action, userId, coins } = body || {};

    const collections = await getCollections();
    
    // Handle specific actions
    if (action === 'set_coins' && userId && typeof coins === 'number') {
      // Update specific user's coins
      await collections.userStats.updateOne(
        { userId },
        { 
          $set: { 
            totalCoins: coins,
            updatedAt: new Date()
          } 
        },
        { upsert: true }
      );
      
      return NextResponse.json({
        success: true,
        message: `Updated coins for user ${userId} to ${coins}`
      });
    }
    
    // Default action: fix all user coins issues
    const results = {
      fixedUsers: 0,
      errors: [] as Array<{ userId: string; error: string }>
    };
    
    // Get all stats
    const allStats = await collections.userStats.find({}).toArray();
    
    for (const stats of allStats) {
      try {
        // Convert undefined/null coins to 0
        if (stats.totalCoins === undefined || stats.totalCoins === null || isNaN(stats.totalCoins)) {
          await collections.userStats.updateOne(
            { userId: stats.userId },
            { 
              $set: { 
                totalCoins: 0,
                updatedAt: new Date()
              } 
            }
          );
          results.fixedUsers++;
        }
        
        // Fix negative coins (should never happen)
        if (stats.totalCoins < 0) {
          await collections.userStats.updateOne(
            { userId: stats.userId },
            { 
              $set: { 
                totalCoins: 0,
                updatedAt: new Date()
              } 
            }
          );
          results.fixedUsers++;
        }
      } catch (error) {
        results.errors.push({
          userId: stats.userId,
          error: (error as Error).message
        });
      }
    }
    
    // Find users without stats and create stats for them
    const allUsers = await collections.users.find({}).toArray();
    let createdStats = 0;
    
    for (const user of allUsers) {
      const userId = user._id.toString();
      const stats = await collections.userStats.findOne({ userId });
      
      if (!stats) {
        try {
          // Create default stats for user
          await collections.userStats.insertOne({
            userId,
            totalCoins: 0,
            streakDays: 0,
            lastActive: new Date(),
            createdAt: new Date(),
            updatedAt: new Date()
          });
          createdStats++;
        } catch (error) {
          results.errors.push({
            userId,
            error: (error as Error).message
          });
        }
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Coin issues fixed',
      results: {
        ...results,
        createdStats
      }
    });
  } catch (error) {
    console.error('Error fixing coin issues:', error);
    return NextResponse.json(
      { error: 'Failed to fix coin issues' },
      { status: 500 }
    );
  }
} 