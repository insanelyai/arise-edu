import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getCollections } from '@/lib/mongodb-collections';

const VISUALIZER_COST = 50; // Cost in coins to use the visualizer

export async function POST(req: NextRequest) {
  try {
    // Get authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ 
        success: false,
        error: 'Not authenticated' 
      }, { status: 401 });
    }
    
    const userId = token.userId.toString();
    const collections = await getCollections();
    
    // Get user's current stats
    const userStats = await collections.userStats.findOne({ userId });
    
    if (!userStats) {
      return NextResponse.json({ 
        success: false,
        error: 'User has no coin balance',
        sufficientCoins: false
      }, { status: 400 });
    }
    
    // Get current coins
    const currentCoins = typeof userStats.totalCoins === 'number' 
      ? userStats.totalCoins 
      : 0;
    
    // Check if user has enough coins
    if (currentCoins < VISUALIZER_COST) {
      return NextResponse.json({
        success: false,
        error: 'Insufficient coins',
        sufficientCoins: false,
        currentCoins,
        requiredCoins: VISUALIZER_COST
      }, { status: 402 }); // 402 = Payment Required
    }
    
    // Deduct coins
    const newCoinBalance = currentCoins - VISUALIZER_COST;
    
    // Update the user's coin balance
    await collections.userStats.updateOne(
      { userId },
      { 
        $set: { 
          totalCoins: newCoinBalance,
          updatedAt: new Date()
        } 
      }
    );
    
    // Record this transaction
    await collections.payments.insertOne({
      userId,
      amount: -VISUALIZER_COST, // Negative since it's a deduction
      coinsAdded: -VISUALIZER_COST,
      paymentMethod: 'visualizer-usage',
      paymentId: `visualizer-${Date.now()}`,
      status: 'completed',
      createdAt: new Date(),
      previousCoins: currentCoins,
      newTotalCoins: newCoinBalance
    });
    
    return NextResponse.json({
      success: true,
      message: 'Coins deducted successfully',
      previousCoins: currentCoins,
      deductedCoins: VISUALIZER_COST,
      newCoinBalance,
      sufficientCoins: true
    });
    
  } catch (error) {
    console.error('Error deducting coins for visualizer:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to process coin deduction',
        sufficientCoins: false
      },
      { status: 500 }
    );
  }
} 