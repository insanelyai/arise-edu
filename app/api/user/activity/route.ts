import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getOrInitTodayActivity, updateTimeSpent, getUserYearlyActivity, getUserStats, claimReward, trackUserActivity } from '@/lib/userActivityUtils';
import { getCollections } from '@/lib/mongodb-collections';

// GET - Retrieve today's user activity and stats
export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const today = await getOrInitTodayActivity(token.userId.toString());
    const stats = await getUserStats(token.userId.toString());
    const yearlyActivity = await getUserYearlyActivity(token.userId.toString());
    
    return NextResponse.json({
      success: true,
      activity: today,
      stats,
      yearlyActivity
    });
  } catch (error) {
    console.error('Error getting user activity:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to retrieve user activity' 
    }, { status: 500 });
  }
}

// POST - Update user activity
export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ 
        success: false,
        error: 'Not authenticated' 
      }, { status: 401 });
    }
    
    const body = await req.json();
    const { action, data } = body;
    
    // Initialize today's activity record
    await getOrInitTodayActivity(token.userId.toString());
    
    let result;
    
    switch (action) {
      case 'update_time':
        // Update time spent (data should contain seconds)
        if (typeof data?.seconds !== 'number') {
          return NextResponse.json({ 
            success: false,
            error: 'Invalid data format' 
          }, { status: 400 });
        }
        result = await updateTimeSpent(token.userId.toString(), data.seconds);
        break;
        
      case 'claim_reward':
        // Claim a reward (data should contain reward type)
        if (!data?.rewardType || !['streak', 'quiz', 'time', 'activity'].includes(data.rewardType)) {
          return NextResponse.json({ 
            success: false,
            error: 'Invalid reward type' 
          }, { status: 400 });
        }
        result = await claimReward(token.userId.toString(), data.rewardType);
        break;

      case 'track_activity':
        // Track a specific activity (data should contain activity type and optional details)
        if (!data?.activityType || 
            !['quiz', 'visualization', 'podcast', 'codinglab', 'learning', 'lesson', 'roadmap', 'code', 'ar', 'notes'].includes(data.activityType)) {
          return NextResponse.json({ 
            success: false,
            error: 'Invalid activity type' 
          }, { status: 400 });
        }
        
        result = await trackUserActivity(
          token.userId.toString(), 
          data.activityType, 
          data.details || {}
        );
        break;

      case 'mark_redeemed':
        // Just mark a reward as redeemed without adding coins (data should contain reward type)
        if (!data?.rewardType || !['streak', 'quiz', 'time', 'activity'].includes(data.rewardType)) {
          return NextResponse.json({ 
            success: false,
            error: 'Invalid reward type' 
          }, { status: 400 });
        }
        
        // Get the current activity
        const collections = await getCollections();
        const activity = await getOrInitTodayActivity(token.userId.toString());
        
        // Find the reward index
        const rewardIndex = activity.rewards.findIndex(r => r.type === data.rewardType && !r.claimed);
        
        if (rewardIndex === -1) {
          return NextResponse.json({ 
            success: false,
            error: 'Reward not found or already claimed' 
          }, { status: 400 });
        }
        
        // Mark the reward as claimed without updating coins
        const updatedActivityResult = await collections.activities.findOneAndUpdate(
          { 
            _id: activity._id,
            [`rewards.${rewardIndex}.claimed`]: false
          },
          { 
            $set: { 
              [`rewards.${rewardIndex}.claimed`]: true,
              [`rewards.${rewardIndex}.timestamp`]: new Date(),
              updatedAt: new Date()
            }
          },
          { returnDocument: 'after' }
        );
        
        result = { 
          success: !!updatedActivityResult,
          markedAs: 'redeemed',
          rewardType: data.rewardType
        };
        break;
        
      default:
        return NextResponse.json({ 
          success: false,
          error: 'Invalid action' 
        }, { status: 400 });
    }
    
    return NextResponse.json({ 
      success: true, 
      result 
    });
  } catch (error) {
    console.error('Error updating user activity:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to update user activity' 
    }, { status: 500 });
  }
} 