import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';

// GET - Debug endpoint to check database collections directly
export async function GET(req: NextRequest) {
  try {
    // Basic auth check for security
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const collections = await getCollections();
    
    // Get all userStats
    const allStats = await collections.userStats.find({}).toArray();
    console.log('Total userStats records:', allStats.length);
    
    // Get specific stats for the current user
    const currentUserStats = await collections.userStats.findOne({ 
      userId: token.userId.toString() 
    });
    
    // Get all users
    const allUsers = await collections.users.find({}).toArray();
    
    // Return the raw data for debugging
    return NextResponse.json({
      success: true,
      userStats: {
        count: allStats.length,
        sample: allStats.slice(0, 3).map(stat => ({
          userId: stat.userId,
          totalCoins: stat.totalCoins
        }))
      },
      currentUserStats: currentUserStats ? {
        userId: currentUserStats.userId,
        totalCoins: currentUserStats.totalCoins
      } : null,
      users: {
        count: allUsers.length,
        sample: allUsers.slice(0, 3).map(user => ({
          _id: user._id,
          name: user.name,
          email: user.email
        }))
      }
    });
  } catch (error) {
    console.error('Error in debug endpoint:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve debug data' },
      { status: 500 }
    );
  }
} 