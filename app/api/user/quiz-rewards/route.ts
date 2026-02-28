import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getCollections } from '@/lib/mongodb-collections';
import { getOrInitTodayActivity } from '@/lib/userActivityUtils';
import { ObjectId } from 'mongodb';

// GET - Get the number of completed quizzes and redeemed quizzes
export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = token.userId.toString();
    const collections = await getCollections();
    
    // Force refresh to ensure most current data
    const forceRefresh = req.nextUrl.searchParams.get('refresh') === 'true';
    
    // Get today's activity for the current streak
    const todayActivity = await getOrInitTodayActivity(userId);
    
    // Check if today's activity has a quiz reward
    const hasQuizReward = todayActivity.rewards.some(r => r.type === 'quiz');
    if (!hasQuizReward) {
      // Add quiz reward if missing
      await collections.activities.updateOne(
        { _id: todayActivity._id },
        { 
          $push: { 
            rewards: {
              type: 'quiz',
              amount: 20, // 20 coins per quiz
              claimed: false
            }
          },
          $set: { updatedAt: new Date() }
        }
      );
    }
    
    // Get completed quizzes count
    const quizActivities = await collections.activities
      .find({ 
        userId, 
        "activities.type": "quiz" 
      })
      .toArray();
      
    // Count unique quizzes by tracking quizId to avoid duplicates
    const completedQuizIds = new Set();
    
    quizActivities.forEach(activity => {
      activity.activities
        .filter(act => act.type === 'quiz')
        .forEach(quizActivity => {
          if (quizActivity.details?.quizId) {
            completedQuizIds.add(quizActivity.details.quizId);
          }
        });
    });
    
    // Get redeemed quizzes count
    const quizRedemptionRecord = await collections.quizRedemptions.findOne({ userId });
    const redeemedCount = quizRedemptionRecord?.redeemedCount || 0;
    
    // Calculate unredeemed quizzes
    const completedCount = completedQuizIds.size;
    const unredeemedCount = Math.max(0, completedCount - redeemedCount);
    
    // Create quiz redemption record if it doesn't exist
    if (!quizRedemptionRecord) {
      await collections.quizRedemptions.insertOne({
        userId,
        redeemedCount: 0,
        lastRedemptionDate: new Date(0),
        completedQuizIds: Array.from(completedQuizIds) as string[],
        createdAt: new Date(),
        updatedAt: new Date()
      });
    } else if (!quizRedemptionRecord.completedQuizIds || forceRefresh) {
      // Update the record with the latest completed quiz IDs
      await collections.quizRedemptions.updateOne(
        { userId },
        { 
          $set: { 
            completedQuizIds: Array.from(completedQuizIds) as string[],
            updatedAt: new Date()
          } 
        }
      );
    }
    
    // For logging to help with debugging
    console.log(`User ${userId} - Completed: ${completedCount}, Redeemed: ${redeemedCount}, Unredeemed: ${unredeemedCount}`);
    console.log(`Completed quiz IDs: ${Array.from(completedQuizIds).join(', ')}`);
    
    return NextResponse.json({
      success: true,
      completedCount,
      redeemedCount,
      unredeemedCount,
      coinsAvailable: unredeemedCount * 20, // 20 coins per quiz
      lastRedemptionDate: quizRedemptionRecord?.lastRedemptionDate || new Date(0),
      quizIds: Array.from(completedQuizIds)
    });
    
  } catch (error) {
    console.error('Error getting quiz rewards:', error);
    return NextResponse.json(
      { error: 'Failed to get quiz rewards information' },
      { status: 500 }
    );
  }
}

// POST - Redeem coins for unredeemed quizzes
export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = token.userId.toString();
    const collections = await getCollections();
    
    // Get completed quizzes count
    const quizActivities = await collections.activities
      .find({ 
        userId, 
        "activities.type": "quiz" 
      })
      .toArray();
      
    // Count unique quizzes by tracking quizId to avoid duplicates
    const completedQuizIds = new Set();
    
    quizActivities.forEach(activity => {
      activity.activities
        .filter(act => act.type === 'quiz')
        .forEach(quizActivity => {
          if (quizActivity.details?.quizId) {
            completedQuizIds.add(quizActivity.details.quizId);
          }
        });
    });
    
    // Get redeemed quizzes count
    const quizRedemptionRecord = await collections.quizRedemptions.findOne({ userId });
    const redeemedCount = quizRedemptionRecord?.redeemedCount || 0;
    
    // Calculate unredeemed quizzes
    const completedCount = completedQuizIds.size;
    const unredeemedCount = Math.max(0, completedCount - redeemedCount);
    
    if (unredeemedCount === 0) {
      return NextResponse.json({
        success: false,
        error: 'No unredeemed quizzes found'
      }, { status: 400 });
    }
    
    // Calculate coins to add (20 coins per unredeemed quiz)
    const coinsToAdd = unredeemedCount * 20;
    
    // Add coins to user account
    const updateResponse = await fetch(new URL('/api/user/coins', req.url).toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': req.headers.get('cookie') || ''
      },
      body: JSON.stringify({
        coins: coinsToAdd,
        action: 'add'
      })
    });
    
    if (!updateResponse.ok) {
      const errorData = await updateResponse.json();
      return NextResponse.json({
        success: false,
        error: errorData.error || 'Failed to update coins'
      }, { status: 500 });
    }
    
    // Update the redemption record
    const now = new Date();
    
    if (quizRedemptionRecord) {
      // Update existing record
      await collections.quizRedemptions.updateOne(
        { userId },
        { 
          $set: { 
            redeemedCount: completedCount,
            lastRedemptionDate: now,
            // Ensure we keep the completed quiz IDs
            completedQuizIds: Array.from(completedQuizIds) as string[],
            updatedAt: now
          } 
        }
      );
      console.log(`Updated quiz redemption record for user ${userId}, redeemed ${unredeemedCount} quizzes`);
    } else {
      // Create new record
      await collections.quizRedemptions.insertOne({
        userId,
        redeemedCount: completedCount,
        lastRedemptionDate: now,
        completedQuizIds: Array.from(completedQuizIds) as string[],
        createdAt: now,
        updatedAt: now
      });
      console.log(`Created new quiz redemption record for user ${userId}, redeemed ${unredeemedCount} quizzes`);
    }
    
    // Mark the quiz reward for today's activity as claimed
    const todayActivity = await getOrInitTodayActivity(userId);
    const quizRewardIndex = todayActivity.rewards.findIndex(r => r.type === 'quiz');
    
    if (quizRewardIndex !== -1 && !todayActivity.rewards[quizRewardIndex].claimed) {
      await collections.activities.updateOne(
        { _id: todayActivity._id },
        { 
          $set: { 
            [`rewards.${quizRewardIndex}.claimed`]: true,
            [`rewards.${quizRewardIndex}.timestamp`]: now,
            updatedAt: now
          } 
        }
      );
    }
    
    return NextResponse.json({
      success: true,
      coinsAdded: coinsToAdd,
      quizzesRedeemed: unredeemedCount,
      totalRedeemedQuizzes: completedCount
    });
    
  } catch (error) {
    console.error('Error redeeming quiz rewards:', error);
    return NextResponse.json(
      { error: 'Failed to redeem quiz rewards' },
      { status: 500 }
    );
  }
} 