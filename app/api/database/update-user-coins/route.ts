import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { ObjectId } from 'mongodb';

// POST - Update a user's coins to a specific value
export async function POST(req: NextRequest) {
  try {
    // Get parameters from request
    const { email, userId, coins } = await req.json();
    
    if ((!email && !userId) || typeof coins !== 'number') {
      return NextResponse.json({ 
        error: 'Email/userId and coins value are required' 
      }, { status: 400 });
    }
    
    const collections = await getCollections();
    
    // Find the user
    let user;
    if (userId) {
      try {
        user = await collections.users.findOne({ _id: new ObjectId(userId) });
      } catch {
        // If not a valid ObjectId, try as a string
        user = await collections.users.findOne({ _id: userId });
      }
    }
    
    if (!user && email) {
      user = await collections.users.findOne({ email });
    }
    
    if (!user) {
      return NextResponse.json({ 
        error: 'User not found' 
      }, { status: 404 });
    }
    
    const userIdStr = user._id.toString();
    
    // Find the user's stats
    const userStats = await collections.userStats.findOne({ userId: userIdStr });
    
    if (!userStats) {
      // Create new stats record if none exists
      const newStats = {
        userId: userIdStr,
        totalCoins: coins,
        streakDays: 0,
        lastActive: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await collections.userStats.insertOne(newStats as any);
      
      return NextResponse.json({
        success: true,
        message: 'Created new user stats record with specified coins',
        userId: userIdStr,
        oldCoins: 0,
        newCoins: coins
      });
    }
    
    // Get current coins value
    const oldCoins = typeof userStats.totalCoins === 'number' 
      ? userStats.totalCoins 
      : (typeof (userStats as any).coins === 'number' ? (userStats as any).coins : 0);
    
    // Update the stats with new coins value
    await collections.userStats.updateOne(
      { _id: userStats._id },
      { 
        $set: { 
          totalCoins: coins,
          updatedAt: new Date()
        } 
      }
    );
    
    return NextResponse.json({
      success: true,
      message: 'User coins updated successfully',
      userId: userIdStr,
      email: user.email,
      oldCoins,
      newCoins: coins
    });
    
  } catch (error) {
    console.error('Error updating user coins:', error);
    return NextResponse.json(
      { error: 'Failed to update user coins' },
      { status: 500 }
    );
  }
} 