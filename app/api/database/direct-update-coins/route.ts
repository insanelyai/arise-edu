import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';

// POST - Directly update the user's coins for debugging
export async function POST(req: NextRequest) {
  try {
    const { email, coins } = await req.json();
    
    if (!email || typeof coins !== 'number') {
      return NextResponse.json({ 
        error: 'Email and coins are required' 
      }, { status: 400 });
    }
    
    const coinValue = Math.max(0, coins); // Ensure non-negative
    const collections = await getCollections();
    
    // Find the user by email
    const user = await collections.users.findOne({ email });
    
    if (!user) {
      return NextResponse.json({ 
        error: 'User not found' 
      }, { status: 404 });
    }
    
    const userId = user._id.toString();
    
    // Find user stats
    let userStats = await collections.userStats.findOne({ userId });
    
    // Update or create user stats
    if (userStats) {
      await collections.userStats.updateOne(
        { _id: userStats._id },
        { 
          $set: { 
            totalCoins: coinValue,
            updatedAt: new Date()
          } 
        }
      );
    } else {
      await collections.userStats.insertOne({
        userId,
        totalCoins: coinValue,
        streakDays: 0,
        lastActive: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    // Return the updated leaderboard entry
    const updatedStats = await collections.userStats.findOne({ userId });
    
    // Fetch the current leaderboard position
    const allStats = await collections.userStats
      .find({})
      .sort({ totalCoins: -1 })
      .toArray();
    
    const leaderboardPosition = allStats.findIndex(
      (stat) => stat.userId === userId
    ) + 1; // +1 to convert from 0-indexed to 1-indexed
    
    return NextResponse.json({
      success: true,
      message: `Coins updated to ${coinValue}`,
      user: {
        id: userId,
        email,
        name: user.name || 'Anonymous User',
        coins: coinValue
      },
      rank: leaderboardPosition || 'Not ranked'
    });
    
  } catch (error) {
    console.error('Error updating coins directly:', error);
    return NextResponse.json(
      { error: 'Failed to update coins' },
      { status: 500 }
    );
  }
} 