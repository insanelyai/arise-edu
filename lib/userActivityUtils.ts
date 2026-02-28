import { getCollections } from './mongodb-collections';
import { UserActivity, UserStats } from '@/models/UserActivity';
import { ObjectId } from 'mongodb';

/**
 * SERVER-SIDE FUNCTIONS
 * These functions should only be imported and used in server components or API routes
 */

// Get the user's activity for today
export async function getUserTodayActivity(userId: string): Promise<UserActivity | null> {
  const collections = await getCollections();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const userActivity = await collections.activities?.findOne({
    userId,
    date: { $gte: today }
  });
  
  return userActivity as UserActivity | null;
}

// Get or initialize today's activity record
export async function getOrInitTodayActivity(userId: string): Promise<UserActivity> {
  const collections = await getCollections();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let activity = await getUserTodayActivity(userId);
  
  if (!activity) {
    // Check if there was activity yesterday for streak calculation
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const yesterdayActivity = await collections.activities?.findOne({
      userId,
      date: { 
        $gte: new Date(yesterday),
        $lt: today
      }
    });
    
    // Calculate streak
    let streak = 0;
    if (yesterdayActivity) {
      streak = (yesterdayActivity as UserActivity).streak + 1;
    } else {
      // Check if we need to reset streak
      const latestActivity = await collections.activities?.findOne(
        { userId },
        { sort: { date: -1 } }
      );
      
      if (latestActivity) {
        const lastDate = new Date((latestActivity as UserActivity).date);
        const daysSinceLastActive = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        
        // If it's been only 1 day since last activity, we continue the streak
        if (daysSinceLastActive <= 1) {
          streak = (latestActivity as UserActivity).streak + 1;
        }
      }
    }
    
    // Create new activity record for today
    const newActivity: Omit<UserActivity, '_id'> = {
      userId,
      date: today,
      timeSpent: 0,
      quizzesCompleted: 0,
      streak,
      activities: [],
      rewards: [
        {
          type: 'time',
          amount: 50,
          claimed: false
        },
        {
          type: 'streak',
          amount: calculateStreakReward(streak),
          claimed: false
        },
        {
          type: 'quiz',
          amount: 20, // 20 coins per quiz
          claimed: false
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await collections.activities?.insertOne(newActivity as any);
    if (result?.insertedId) {
      return {
        ...newActivity,
        _id: result.insertedId
      } as UserActivity;
    }
    
    throw new Error('Failed to create activity record');
  }
  
  // Check if activity has a quiz reward, if not add one
  const hasQuizReward = activity.rewards.some(r => r.type === 'quiz');
  if (!hasQuizReward) {
    await collections.activities.updateOne(
      { _id: activity._id },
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
    
    // Refresh the activity object with the newly added reward
    activity = await getUserTodayActivity(userId) as UserActivity;
  }
  
  return activity;
}

// Update time spent
export async function updateTimeSpent(userId: string, seconds: number): Promise<UserActivity> {
  const collections = await getCollections();
  const activity = await getOrInitTodayActivity(userId);
  
  const result = await collections.activities?.findOneAndUpdate(
    { _id: activity._id },
    { 
      $inc: { timeSpent: seconds },
      $set: { updatedAt: new Date() }
    },
    { returnDocument: 'after' }
  );
  
  return result ? (result as any) : activity;
}

// Track a quiz completion
export async function trackQuizCompletion(userId: string, quizId: string): Promise<UserActivity> {
  const collections = await getCollections();
  const activity = await getOrInitTodayActivity(userId);
  
  // Check if this quiz has already been tracked today to avoid duplicates
  const existingQuizToday = activity.activities.find(
    a => a.type === 'quiz' && a.details?.quizId === quizId
  );
  
  if (existingQuizToday) {
    return activity; // Quiz already tracked today, no need to increment again
  }
  
  // Update the activity record with the new quiz completion
  const result = await collections.activities?.findOneAndUpdate(
    { _id: activity._id },
    { 
      $inc: { quizzesCompleted: 1 },
      $push: { 
        activities: {
          type: 'quiz',
          timestamp: new Date(),
          details: { quizId }
        }
      },
      $set: { updatedAt: new Date() }
    },
    { returnDocument: 'after' }
  );
  
  // Check if we need to add a quiz reward (if it doesn't exist)
  const updatedActivity = result ? (result as any) : activity;
  const hasQuizReward = updatedActivity.rewards.some((r: any) => r.type === 'quiz');
  
  if (!hasQuizReward) {
    await collections.activities.updateOne(
      { _id: updatedActivity._id },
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
  
  // Sync the quiz with the redemption system to ensure it's available for redemption
  await syncQuizWithRedemptions(userId, quizId);
  
  return updatedActivity;
}

// Sync the quiz with the redemption system to ensure it's available for redemption
async function syncQuizWithRedemptions(userId: string, quizId: string): Promise<void> {
  try {
    const collections = await getCollections();
    
    // Log the start of synchronization
    console.log(`Syncing quiz completion: User ${userId}, Quiz ${quizId}`);
    
    // Get all completed quizzes for this user
    const quizActivities = await collections.activities
      .find({ 
        userId, 
        "activities.type": "quiz" 
      })
      .toArray();
      
    // Count unique quizzes
    const completedQuizIds = new Set<string>();
    
    quizActivities.forEach(activity => {
      activity.activities
        .filter(act => act.type === 'quiz')
        .forEach(quizActivity => {
          if (quizActivity.details?.quizId) {
            completedQuizIds.add(quizActivity.details.quizId as string);
          }
        });
    });
    
    const completedCount = completedQuizIds.size;
    console.log(`Found ${completedCount} completed quizzes for user ${userId}`);
    
    // Get redemption record
    const quizRedemptionRecord = await collections.quizRedemptions.findOne({ userId });
    
    if (!quizRedemptionRecord) {
      // If no redemption record exists, create one with 0 redeemed quizzes
      console.log(`Creating new redemption record for user ${userId}`);
      await collections.quizRedemptions.insertOne({
        userId,
        redeemedCount: 0,
        lastRedemptionDate: new Date(0), // Use epoch time instead of null
        completedQuizIds: Array.from(completedQuizIds) as string[], 
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log(`Created redemption record for user ${userId}`);
    } else {
      // Update the existing record with the latest completed quiz IDs
      console.log(`Updating existing redemption record for user ${userId}`);
      await collections.quizRedemptions.updateOne(
        { userId },
        { 
          $set: { 
            completedQuizIds: Array.from(completedQuizIds) as string[],
            updatedAt: new Date()
          } 
        }
      );
      console.log(`Updated redemption record for user ${userId}`);
    }
    
    console.log(`Quiz sync completed for user ${userId}, quiz ${quizId}`);
  } catch (error) {
    console.error('Error syncing quiz with redemptions:', error);
  }
}

// Claim rewards
export async function claimReward(userId: string, rewardType: 'streak' | 'quiz' | 'time' | 'activity'): Promise<{ success: boolean, coinsEarned: number }> {
  const collections = await getCollections();
  const activity = await getOrInitTodayActivity(userId);
  
  // Find the reward
  const rewardIndex = activity.rewards.findIndex(r => r.type === rewardType && !r.claimed);
  
  if (rewardIndex === -1) {
    return { success: false, coinsEarned: 0 };
  }
  
  const reward = activity.rewards[rewardIndex];
  
  // Mark the reward as claimed
  const result = await collections.activities?.findOneAndUpdate(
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
  
  if (!result) {
    return { success: false, coinsEarned: 0 };
  }
  
  // Update user stats (total coins)
  await updateUserStats(userId, reward.amount);
  
  return { success: true, coinsEarned: reward.amount };
}

// Get or create user stats
export async function getUserStats(userId: string): Promise<UserStats> {
  const collections = await getCollections();
  
  let userStats = await collections.userStats?.findOne({ userId });
  
  if (!userStats) {
    console.log(`Creating new user stats for user ${userId}`);
    // Initialize user stats
    const newStats: UserStats = {
      userId,
      totalCoins: 0,
      streakDays: 0,
      lastActive: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    try {
      await collections.userStats?.insertOne(newStats as any);
      console.log(`Created new user stats for user ${userId}`);
    } catch (error) {
      console.error(`Error creating user stats for user ${userId}:`, error);
      // If there was an error inserting, try to fetch again in case of a race condition
      userStats = await collections.userStats?.findOne({ userId });
      if (!userStats) {
        // If we still can't find it, throw the error
        throw error;
      }
      return userStats as UserStats;
    }
    return newStats;
  }
  
  // If totalCoins is undefined, set it to 0
  if (userStats.totalCoins === undefined || userStats.totalCoins === null) {
    await collections.userStats?.updateOne(
      { userId },
      { 
        $set: { 
          totalCoins: 0,
          updatedAt: new Date()
        } 
      }
    );
    userStats.totalCoins = 0;
  }
  
  return userStats as UserStats;
}

// Update user stats (add coins)
export async function updateUserStats(userId: string, coinsToAdd: number): Promise<UserStats> {
  const collections = await getCollections();
  
  // Get current stats or create if not exists
  await getUserStats(userId);
  
  const result = await collections.userStats?.findOneAndUpdate(
    { userId },
    { 
      $inc: { totalCoins: coinsToAdd },
      $set: { 
        lastActive: new Date(),
        updatedAt: new Date()
      }
    },
    { 
      returnDocument: 'after',
      upsert: true 
    }
  );
  
  return result ? (result as any) : { userId, totalCoins: coinsToAdd };
}

// Track a specific user activity (podcast, visualization, coding lab, etc.)
export async function trackUserActivity(
  userId: string, 
  activityType: 'quiz' | 'visualization' | 'podcast' | 'codinglab' | 'learning', 
  details?: Record<string, any>
): Promise<UserActivity> {
  const collections = await getCollections();
  const activity = await getOrInitTodayActivity(userId);
  
  console.log(`Tracking activity: ${activityType} for user ${userId}`);
  
  // Track the specific activity
  const result = await collections.activities?.findOneAndUpdate(
    { _id: activity._id },
    { 
      $push: { 
        activities: {
          type: activityType,
          timestamp: new Date(),
          details
        }
      },
      $set: { updatedAt: new Date() }
    },
    { returnDocument: 'after' }
  );
  
  const updatedActivity = result ? (result as any) : activity;
  
  // Update the daily count immediately to reflect in the graph
  // Create a CustomEvent that components can listen for
  if (typeof window !== 'undefined') {
    console.log(`Dispatching activity update event: ${activityType}`);
    const event = new CustomEvent('user-activity-update', { 
      detail: { 
        type: activityType,
        timestamp: new Date(),
        userId,
        activityCount: updatedActivity.activities.length
      } 
    });
    window.dispatchEvent(event);
  }
  
  return updatedActivity;
}

// Create a global event to trigger activity refresh for graphs
export const triggerActivityRefresh = () => {
  if (typeof window === 'undefined') return;
  
  const event = new CustomEvent('activity-graph-refresh');
  window.dispatchEvent(event);
  console.log("Activity graph refresh event triggered");
};

// Get user activity for the last year (for streak graph)
export async function getUserYearlyActivity(userId: string): Promise<{ date: Date; count: number }[]> {
  const collections = await getCollections();
  
  const yearAgo = new Date();
  yearAgo.setFullYear(yearAgo.getFullYear() - 1);
  
  const activities = await collections.activities?.find({
    userId,
    date: { $gte: yearAgo }
  }).toArray();
  
  if (!activities?.length) {
    return [];
  }
  
  // Map to the format needed for the streak graph
  return activities.map(activity => {
    // Count unique activity types instead of total activities
    const uniqueActivityTypes = new Set(activity.activities?.map(a => a.type) || []);
    
    // Return the number of unique activity types
    return {
      date: new Date(activity.date),
      count: uniqueActivityTypes.size
    };
  });
}

// Calculate streak reward based on streak length
function calculateStreakReward(streak: number): number {
  if (streak < 3) return 0;
  if (streak < 7) return 50;
  if (streak < 14) return 100;
  if (streak < 30) return 200;
  return 500;
}

/**
 * The following is a type-safe wrapper for client components to avoid direct import of server modules
 * DO NOT CHANGE OR MOVE - this isolation pattern prevents "Can't resolve 'net'" errors
 * Client components should only use these exports and not directly import any MongoDB functions
 */ 