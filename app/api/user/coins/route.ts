import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';
import { ObjectId } from 'mongodb';

// GET - Fetch the authenticated user's coins
export async function GET(req: NextRequest) {
  try {
    // Get the authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ 
        error: 'Not authenticated',
        success: false,
        coins: 0 // Return 0 instead of 375
      }, { status: 401 });
    }
    
    let collections;
    try {
      collections = await getCollections();
    } catch (connectionError) {
      console.error('MongoDB connection error:', connectionError);
      return NextResponse.json({
        error: 'Failed to connect to database',
        success: false,
        message: 'Could not connect to MongoDB database',
        coins: 0 // Return 0 instead of 375
      }, { status: 500 });
    }
    
    // Find the user by token userId (could be ObjectId or email)
    const tokenUserId = token.userId.toString();
    const userEmail = token.email || '';
    let user;
    
    try {
      // Create a query that can match either ObjectId or email
      const query: any = {
        $or: [
          { email: userEmail }
        ]
      };
      
      // Try to add ObjectId condition if possible
      try {
        if (ObjectId.isValid(tokenUserId)) {
          query.$or.unshift({ _id: new ObjectId(tokenUserId) });
        }
      } catch (e) {
        console.log('tokenUserId is not a valid ObjectId');
      }
      
      user = await collections.users.findOne(query);
    } catch (error) {
      console.error('Error finding user:', error);
      return NextResponse.json({
        error: 'Database query error',
        success: false,
        message: 'Error querying user data',
        coins: 0 // Return 0 instead of 375
      }, { status: 500 });
    }
    
    if (!user) {
      return NextResponse.json({ 
        success: true,
        message: 'User not found',
        coins: 0  // Return 0 instead of 375
      });
    }
    
    const userId = user._id.toString();
    
    // Find user stats
    let userStats;
    try {
      userStats = await collections.userStats.findOne({ userId });
    } catch (error) {
      console.error('Error finding user stats:', error);
      return NextResponse.json({
        error: 'Database query error',
        success: false,
        message: 'Error querying user stats',
        coins: 0 // Return 0 instead of 375
      }, { status: 500 });
    }
    
    if (!userStats) {
      // No stats found, create default stats with 0 coins (not 375)
      try {
        const newStats = {
          userId,
          totalCoins: 0, // Set to 0 coins instead of 375
          streakDays: 0,
          lastActive: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        await collections.userStats.insertOne(newStats);
        
        return NextResponse.json({ 
          success: true,
          userId,
          email: user.email,
          coins: 0, // Return 0 instead of 375
          message: 'Created new stats with 0 coins'
        });
      } catch (error) {
        console.error('Error creating user stats:', error);
        return NextResponse.json({ 
          success: true,
          coins: 0 // Return 0 instead of 375
        });
      }
    }
    
    // Get coins value directly from userStats
    const coins = userStats.totalCoins || 0; // Default to 0 if totalCoins is null/undefined
    
    return NextResponse.json({
      success: true,
      userId,
      email: user.email,
      coins
    });
    
  } catch (error) {
    console.error('Error fetching user coins:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch user coins', 
        success: false,
        message: 'Unexpected error occurred when retrieving coins',
        coins: 0 // Return 0 instead of 375
      }, 
      { status: 500 }
    );
  }
}

// POST - Update the authenticated user's coins
export async function POST(req: NextRequest) {
  try {
    // Get the authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ 
        success: false,
        error: 'Not authenticated' 
      }, { status: 401 });
    }
    
    // Get collections
    let collections;
    try {
      collections = await getCollections();
    } catch (connectionError) {
      console.error('MongoDB connection error:', connectionError);
      return NextResponse.json({
        success: false,
        error: 'Failed to connect to database',
        message: 'Could not connect to MongoDB database'
      }, { status: 500 });
    }
    
    // Get request body
    const body = await req.json();
    const { coins, action } = body;
    
    if (typeof coins !== 'number') {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid coins amount'
      }, { status: 400 });
    }
    
    // Find the user by email or id
    const tokenUserId = token.userId.toString();
    const userEmail = token.email || '';
    let user;
    
    try {
      // Create a query that can match either ObjectId or email
      const query: any = {
        $or: [
          { email: userEmail }
        ]
      };
      
      // Try to add ObjectId condition if possible
      try {
        if (ObjectId.isValid(tokenUserId)) {
          query.$or.unshift({ _id: new ObjectId(tokenUserId) });
        }
      } catch (e) {
        console.log('tokenUserId is not a valid ObjectId');
      }
      
      user = await collections.users.findOne(query);
    } catch (error) {
      console.error('Error finding user:', error);
      return NextResponse.json({
        success: false,
        error: 'Database query error',
        message: 'Error querying user data'
      }, { status: 500 });
    }
    
    if (!user) {
      return NextResponse.json({ 
        success: false,
        error: 'User not found'
      }, { status: 404 });
    }
    
    const userId = user._id.toString();
    
    // Get or create user stats
    let userStats = await collections.userStats.findOne({ userId });
    let previousCoins = 0;
    
    if (userStats) {
      // Update existing stats
      previousCoins = typeof userStats.totalCoins === 'number' ? userStats.totalCoins : 0;
      
      // Determine the update operation based on action
      if (action === 'set') {
        // Set absolute value
        await collections.userStats.updateOne(
          { userId },
          { 
            $set: { 
              totalCoins: coins,
              updatedAt: new Date() 
            } 
          }
        );
      } else {
        // Default to add (increment)
        await collections.userStats.updateOne(
          { userId },
          { 
            $inc: { totalCoins: coins },
            $set: { updatedAt: new Date() }
          }
        );
      }
    } else {
      // Create new stats
      await collections.userStats.insertOne({
        userId,
        totalCoins: coins, // Start with initial coins
        streakDays: 0,
        lastActive: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    // Get updated stats
    const updatedStats = await collections.userStats.findOne({ userId });
    const newCoins = updatedStats ? updatedStats.totalCoins : (action === 'set' ? coins : previousCoins + coins);
    
    return NextResponse.json({
      success: true,
      message: 'Coins updated successfully',
      previousCoins,
      coins: newCoins,
      difference: newCoins - previousCoins
    });
    
  } catch (error) {
    console.error('Error updating user coins:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to update coins' 
    }, { status: 500 });
  }
} 