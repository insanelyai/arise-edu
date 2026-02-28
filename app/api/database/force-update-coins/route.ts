import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { ObjectId } from 'mongodb';

// POST - Force update user's coins and rebuild cache
export async function POST(req: NextRequest) {
  try {
    // Get parameters from request
    const { email, userId, coins } = await req.json();
    
    if (!email && !userId && !coins) {
      return NextResponse.json({ 
        error: 'Either email/userId and coins value are required' 
      }, { status: 400 });
    }
    
    const collections = await getCollections();
    
    // Find the user
    let user;
    
    if (email) {
      user = await collections.users.findOne({ email });
    } else if (userId) {
      try {
        user = await collections.users.findOne({ _id: new ObjectId(userId) });
      } catch {
        // If not a valid ObjectId, try as a string
        user = await collections.users.findOne({ _id: userId });
      }
    }
    
    if (!user) {
      return NextResponse.json({ 
        error: 'User not found' 
      }, { status: 404 });
    }
    
    const userIdStr = user._id.toString();
    const userEmail = user.email || '';
    
    // STEP 1: Find existing stats
    let userStats = await collections.userStats.findOne({ userId: userIdStr });
    
    // STEP 2: If not found by objectId, try by email
    if (!userStats && userEmail) {
      userStats = await collections.userStats.findOne({ userId: userEmail });
    }
    
    // STEP 3: Create if not found at all
    if (!userStats) {
      const newStats = {
        userId: userIdStr,
        email: userEmail,
        totalCoins: coins ? Number(coins) : 375, // Default to 375 if not specified
        streakDays: 0,
        lastActive: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const result = await collections.userStats.insertOne(newStats);
      
      return NextResponse.json({
        success: true,
        message: 'Created new user stats for leaderboard',
        userId: userIdStr,
        email: userEmail,
        coins: newStats.totalCoins,
        action: 'created',
        result
      });
    }
    
    // STEP 4: Update the existing record
    const currentCoins = typeof userStats.totalCoins === 'number' ? userStats.totalCoins : 0;
    const newCoins = coins ? Number(coins) : (currentCoins === 0 ? 375 : currentCoins);
    
    const updateResult = await collections.userStats.updateOne(
      { _id: userStats._id },
      { 
        $set: { 
          userId: userIdStr, // Ensure correct userId is set
          email: userEmail,  // Add email for reference
          totalCoins: newCoins,
          updatedAt: new Date()
        } 
      }
    );
    
    // STEP 5: Verify the update worked
    const verifiedStats = await collections.userStats.findOne({ _id: userStats._id });
    
    // STEP 6: Check the leaderboard data
    // This simulates a call to the leaderboard API to refresh its cache
    const allStats = await collections.userStats.find({}).toArray();
    const allUsers = await collections.users.find({}).toArray();
    
    // Create a quick map to check user-stats mapping
    const userStatMap: Record<string, number> = {};
    allStats.forEach(stat => {
      if (stat.userId) {
        userStatMap[stat.userId] = stat.totalCoins || 0;
      }
    });
    
    return NextResponse.json({
      success: true,
      message: 'User stats forced update for leaderboard',
      userId: userIdStr,
      email: userEmail,
      oldCoins: currentCoins,
      newCoins: verifiedStats?.totalCoins || newCoins,
      updateResult,
      userStatMap: { [userIdStr]: userStatMap[userIdStr] || 0 }
    });
    
  } catch (error) {
    console.error('Error forcing update:', error);
    return NextResponse.json(
      { error: 'Failed to force update' },
      { status: 500 }
    );
  }
} 