import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getCollections } from '@/lib/mongodb-collections';
import { updateUserStats } from '@/lib/userActivityUtils';
import { ObjectId } from 'mongodb';

// Define the activity types with correct typing
type ActivityType = 'login' | 'quiz' | 'lesson' | 'roadmap' | 'code' | 'ar' | 'notes';

const DAILY_ACTIVITIES = [
  { id: 1, name: 'Complete a quiz', type: 'quiz' as ActivityType },
  { id: 2, name: 'Watch a lesson', type: 'lesson' as ActivityType },
  { id: 3, name: 'Practice coding', type: 'code' as ActivityType },
  { id: 4, name: 'Join a discussion', type: 'login' as ActivityType },
];

// GET - Fetch daily activities status for current user
export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = token.userId;
    const collections = await getCollections();
    
    // Get today's activity record
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const userActivity = await collections.activities?.findOne({
      userId,
      date: { $gte: today }
    });
    
    // Check if user has already claimed daily bonus
    const rewardClaimed = userActivity?.rewards?.find(r => r.type === 'activity')?.claimed || false;
    
    // Check which activities are completed
    const completedActivityTypes = new Set(userActivity?.activities?.map(a => a.type) || []);
    
    // Format activities with completion status
    const activities = DAILY_ACTIVITIES.map(activity => ({
      ...activity,
      completed: completedActivityTypes.has(activity.type)
    }));
    
    return NextResponse.json({
      success: true,
      activities,
      rewardClaimed
    });
    
  } catch (error) {
    console.error('Error fetching daily activities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch daily activities' },
      { status: 500 }
    );
  }
}

// POST - Claim daily activity reward
export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = token.userId;
    const collections = await getCollections();
    
    // Get today's activity record
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const userActivity = await collections.activities?.findOne({
      userId,
      date: { $gte: today }
    });
    
    if (!userActivity) {
      return NextResponse.json({ 
        error: 'No activity record found for today' 
      }, { status: 400 });
    }
    
    // Check if all activities are completed
    const completedActivityTypes = new Set(userActivity.activities.map(a => a.type));
    const allActivitiesCompleted = DAILY_ACTIVITIES.every(activity => 
      completedActivityTypes.has(activity.type)
    );
    
    if (!allActivitiesCompleted) {
      return NextResponse.json({ 
        error: 'Not all daily activities are completed' 
      }, { status: 400 });
    }
    
    // Check if already claimed
    const dailyReward = userActivity.rewards.find(r => r.type === 'activity');
    if (dailyReward && dailyReward.claimed) {
      return NextResponse.json({ 
        error: 'Daily reward already claimed' 
      }, { status: 400 });
    }
    
    // Add or update the activity reward
    const rewardAmount = 100; // 100 coins for daily activities
    
    if (!dailyReward) {
      // Add new reward
      await collections.activities.updateOne(
        { _id: userActivity._id },
        { 
          $push: { 
            rewards: {
              type: 'activity',
              amount: rewardAmount,
              claimed: true,
              timestamp: new Date()
            } 
          },
          $set: { updatedAt: new Date() } 
        }
      );
    } else {
      // Update existing reward
      await collections.activities.updateOne(
        { 
          _id: userActivity._id,
          'rewards.type': 'activity'
        },
        { 
          $set: { 
            'rewards.$.claimed': true,
            'rewards.$.timestamp': new Date(),
            updatedAt: new Date()
          } 
        }
      );
    }
    
    // Update user's total coins
    await updateUserStats(userId, rewardAmount);
    
    return NextResponse.json({
      success: true,
      coinsEarned: rewardAmount
    });
    
  } catch (error) {
    console.error('Error claiming daily rewards:', error);
    return NextResponse.json(
      { error: 'Failed to claim daily rewards' },
      { status: 500 }
    );
  }
} 