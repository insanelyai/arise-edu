import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getCollections } from '@/lib/mongodb-collections';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    // Get session from Next Auth
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    // Check if user is authenticated
    if (!token?.email) {
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized'
      }, { status: 401 });
    }
    
    // Use email to find the user
    const email = token.email;
    
    const body = await req.json();
    const { coins } = body;
    
    if (typeof coins !== 'number') {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid coins amount'
      }, { status: 400 });
    }

    const collections = await getCollections();
    
    // Find the user by email
    const user = await collections.users.findOne({ email });
    
    if (!user) {
      return NextResponse.json({ 
        success: false,
        error: 'User not found'
      }, { status: 404 });
    }
    
    const userId = user._id.toString();
    
    // Get or create user stats record
    let userStats = await collections.userStats.findOne({ userId });
    let previousCoins = 0;
    
    if (userStats) {
      // If user stats exist, update coins
      previousCoins = typeof userStats.totalCoins === 'number' ? userStats.totalCoins : 0;
      
      await collections.userStats.updateOne(
        { userId },
        { 
          $inc: { totalCoins: coins },
          $set: { updatedAt: new Date() }
        }
      );
    } else {
      // Create new user stats if they don't exist
      await collections.userStats.insertOne({
        userId,
        totalCoins: coins,
        streakDays: 0,
        lastActive: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    // Get the updated stats to return the new coin count
    const updatedStats = await collections.userStats.findOne({ userId });
    const newCoins = updatedStats ? updatedStats.totalCoins : (previousCoins + coins);
    
    return NextResponse.json({ 
      success: true,
      userId,
      email,
      previousCoins,
      coins: newCoins
    });
  } catch (error) {
    console.error("[UPDATE_COINS]", error);
    return NextResponse.json({ 
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
} 