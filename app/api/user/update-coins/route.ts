import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';
import { ObjectId } from 'mongodb';

// POST - Update a user's coins securely
export async function POST(req: NextRequest) {
  try {
    // Get the authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    // For admin updates or self-updates, require authentication
    if (!token?.userId) {
      return NextResponse.json({ 
        success: false,
        error: 'Not authenticated' 
      }, { status: 401 });
    }
    
    // Get the target user and coins from request
    const { email, coins, absolute } = await req.json();
    
    if (!email || typeof coins !== 'number') {
      return NextResponse.json({ 
        success: false,
        error: 'Email and coins are required' 
      }, { status: 400 });
    }
    
    const collections = await getCollections();
    
    // Find the target user
    const targetUser = await collections.users.findOne({ email });
    
    if (!targetUser) {
      return NextResponse.json({ 
        success: false,
        error: 'User not found' 
      }, { status: 404 });
    }
    
    const userId = targetUser._id.toString();
    
    // Find user stats
    let userStats = await collections.userStats.findOne({ userId });
    let currentCoins = 0;
    let updatedCoins = 0;
    
    if (userStats) {
      // Update existing stats
      currentCoins = typeof userStats.totalCoins === 'number' 
        ? userStats.totalCoins 
        : 0;
      
      if (absolute) {
        // Set to absolute value if specified
        await collections.userStats.updateOne(
          { userId },
          { 
            $set: { 
              totalCoins: coins,
              updatedAt: new Date()
            } 
          }
        );
        updatedCoins = coins;
      } else {
        // Otherwise increment the current value
        await collections.userStats.updateOne(
          { userId },
          { 
            $inc: { totalCoins: coins },
            $set: { updatedAt: new Date() }
          }
        );
        updatedCoins = currentCoins + coins;
      }

      // Fetch the updated record to ensure it's saved
      const updatedStats = await collections.userStats.findOne({ userId });
      if (updatedStats) {
        updatedCoins = updatedStats.totalCoins;
      }
    } else {
      // Create new stats
      const newStats = {
        userId,
        totalCoins: coins, // Start with initial coins
        streakDays: 0,
        lastActive: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await collections.userStats.insertOne(newStats);
      updatedCoins = coins;
    }
    
    return NextResponse.json({
      success: true,
      message: 'User coins updated successfully',
      userId,
      email,
      previousCoins: currentCoins,
      newCoins: updatedCoins
    });
    
  } catch (error) {
    console.error('Error updating user coins:', error);
    return NextResponse.json({
      success: false, 
      error: 'Failed to update user coins'
    }, { status: 500 });
  }
} 