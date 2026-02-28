import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getCollections } from '@/lib/mongodb-collections';

// POST - Synchronize coins between different databases
export async function POST(req: NextRequest) {
  try {
    // Get the authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.email) {
      return NextResponse.json({ 
        error: 'Not authenticated or missing email' 
      }, { status: 401 });
    }
    
    const email = token.email;
    const { forceValue } = await req.json();
    
    // Get collections from MongoDB
    const collections = await getCollections();
    
    // First get user from MongoDB
    const mongoUser = await collections.users.findOne({ email });
    if (!mongoUser) {
      return NextResponse.json({ 
        error: 'User not found in MongoDB' 
      }, { status: 404 });
    }
    
    const userId = mongoUser._id.toString();
    
    // Get stats from MongoDB
    const userStats = await collections.userStats.findOne({ userId });
    
    // Determine which coins value to use
    let actualCoins = 0; // Default to 0 instead of 375
    
    if (typeof forceValue === 'number') {
      // Use forced value if provided
      actualCoins = forceValue;
    } else if (userStats?.totalCoins !== undefined && userStats?.totalCoins !== null) {
      // Use the stats value if it exists
      actualCoins = userStats.totalCoins;
    }
    
    const updates = {
      statsUpdated: false
    };
    
    // Update MongoDB userStats
    if (userStats) {
      try {
        await collections.userStats.updateOne(
          { _id: userStats._id },
          { $set: { 
            totalCoins: actualCoins,
            updatedAt: new Date()
          }}
        );
        updates.statsUpdated = true;
      } catch (error) {
        console.error('Error updating stats coins:', error);
      }
    } else {
      // Create new userStats if it doesn't exist
      try {
        const newStats = {
          userId,
          totalCoins: actualCoins,
          streakDays: 0,
          lastActive: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        await collections.userStats.insertOne(newStats);
        updates.statsUpdated = true;
      } catch (error) {
        console.error('Error creating new user stats:', error);
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Coins synchronized successfully',
      email,
      userId,
      coins: actualCoins,
      updates
    });
    
  } catch (error) {
    console.error('Error synchronizing coins:', error);
    return NextResponse.json(
      { error: 'Failed to synchronize coins' },
      { status: 500 }
    );
  }
} 