import { NextRequest, NextResponse } from 'next/server';
import { getCollections, Payment } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';
import { ObjectId } from 'mongodb';

// Add type definitions
interface UserStats {
  _id?: ObjectId;
  userId: string;
  totalCoins: number;
  streakDays: number;
  lastActive: Date;
  createdAt: Date;
  updatedAt: Date;
}

// POST - Process payment and update user's coins
export async function POST(req: NextRequest) {
  try {
    // Get the authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    // Get payment data from request body
    const { amount, coinsToAdd, paymentMethod, paymentId, orderId, signature } = await req.json();
    
    // Basic validation
    if (!amount || !coinsToAdd || !paymentMethod) {
      return NextResponse.json({ 
        error: 'Missing required payment details' 
      }, { status: 400 });
    }
    
    // Additional validation for Razorpay
    if (paymentMethod === 'razorpay' && (!paymentId || !orderId || !signature)) {
      return NextResponse.json({ 
        error: 'Missing required Razorpay payment details' 
      }, { status: 400 });
    }
    
    const collections = await getCollections();
    
    // Get user by token userId (this might be an ObjectId or email depending on your auth setup)
    const tokenUserId = token.userId.toString();
    let user;
    
    // First try to find by _id
    try {
      user = await collections.users.findOne({ 
        $or: [
          { _id: new ObjectId(tokenUserId) },
          { email: tokenUserId }
        ] 
      });
    } catch (error) {
      console.error('Error finding user:', error);
      return NextResponse.json({ 
        error: 'Failed to find user' 
      }, { status: 500 });
    }
    
    if (!user) {
      return NextResponse.json({ 
        error: 'User not found' 
      }, { status: 404 });
    }
    
    const userId = user._id.toString();
    
    // Check if payment has already been processed to prevent duplicates
    // Check if payments collection exists in the collections object
    if (!collections.payments) {
      console.error('Payments collection not found');
      return NextResponse.json({ 
        error: 'Payment system is not properly configured' 
      }, { status: 500 });
    }
    
    const existingPayment = await collections.payments.findOne({ paymentId });
    if (existingPayment) {
      return NextResponse.json({ 
        success: false, 
        error: 'Payment has already been processed',
        previousCoins: existingPayment.previousCoins || 0,
        coinsAdded: existingPayment.coinsAdded || 0,
        newTotalCoins: existingPayment.newTotalCoins || 0
      }, { status: 400 });
    }
    
    // Get user's current stats
    let userStats = await collections.userStats.findOne({ userId });
    
    // If user doesn't have stats yet, create them
    if (!userStats) {
      const newUserStats: UserStats = {
        userId,
        totalCoins: 0,
        streakDays: 0,
        lastActive: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const result = await collections.userStats.insertOne(newUserStats);
      userStats = {
        _id: result.insertedId,
        ...newUserStats
      };
    }
    
    // Get current coins (safely handle null case, which shouldn't happen at this point)
    const currentCoins = userStats ? (
      typeof userStats.totalCoins === 'number' 
        ? userStats.totalCoins 
        : 0
    ) : 0;
    
    // Calculate new total
    const newTotalCoins = currentCoins + coinsToAdd;
    
    // Update user's coins
    await collections.userStats.updateOne(
      { userId },
      { 
        $set: { 
          totalCoins: newTotalCoins,
          updatedAt: new Date()
        } 
      }
    );
    
    // Also check if there's another record using email as userId and update or delete it
    if (user.email) {
      const emailStats = await collections.userStats.findOne({ userId: user.email });
      
      if (emailStats && userStats && emailStats._id.toString() !== userStats._id.toString()) {
        // Delete this duplicate record to avoid confusion
        await collections.userStats.deleteOne({ _id: emailStats._id });
      }
    }
    
    // Record the payment in the database
    const payment: Payment = {
      userId,
      amount,
      coinsAdded: coinsToAdd,
      paymentMethod,
      paymentId,
      orderId,
      signature,
      status: 'completed',
      createdAt: new Date(),
      previousCoins: currentCoins,
      newTotalCoins
    };
    
    await collections.payments.insertOne(payment);
    
    return NextResponse.json({
      success: true,
      message: 'Payment processed successfully',
      userId,
      previousCoins: currentCoins,
      coinsAdded: coinsToAdd,
      newTotalCoins
    });
    
  } catch (error) {
    console.error('Error processing payment:', error);
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    );
  }
} 