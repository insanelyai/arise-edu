import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';
import { ObjectId } from 'mongodb';

// POST - Fix user stats records by ensuring proper field names and user references
export async function POST(req: NextRequest) {
  try {
    // Basic auth check for security
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const collections = await getCollections();
    
    // Get all users
    const allUsers = await collections.users.find({}).toArray();
    console.log('Total users:', allUsers.length);
    
    const results = {
      totalUsers: allUsers.length,
      created: 0,
      updated: 0,
      standardized: 0,
      skipped: 0,
      errors: [] as Array<{
        userId: string;
        error: string;
      }>
    };
    
    // Process each user
    for (const user of allUsers) {
      const userId = user._id.toString();
      const userEmail = user.email;
      
      try {
        // First check if there's a record with the user's ObjectId
        let userStats = await collections.userStats.findOne({ userId });
        
        // If not found by ObjectId, check if there's a record with the user's email
        if (!userStats && userEmail) {
          userStats = await collections.userStats.findOne({ userId: userEmail });
        }
        
        if (!userStats) {
          // Create new stats for user
          await collections.userStats.insertOne({
            userId, // Use ObjectId string format
            email: userEmail, // Also store email for reference
            totalCoins: 0,
            streakDays: 0,
            lastActive: new Date(),
            createdAt: new Date(),
            updatedAt: new Date()
          });
          console.log(`Created new user stats for user ${userId}`);
          results.created++;
        } else {
          // Standardize existing record
          const updates: any = {
            updatedAt: new Date()
          };
          
          // Ensure we have the email stored
          if (!userStats.email && userEmail) {
            updates.email = userEmail;
          }
          
          // Standardize coins field to totalCoins if needed
          if (typeof userStats.totalCoins !== 'number') {
            if (typeof (userStats as any).coins === 'number') {
              updates.totalCoins = (userStats as any).coins;
            } else {
              updates.totalCoins = 0;
            }
          }
          
          // Apply updates if needed
          if (Object.keys(updates).length > 1) { // More than just updatedAt
            await collections.userStats.updateOne(
              { _id: userStats._id },
              { $set: updates }
            );
            console.log(`Standardized stats for user ${userId}`);
            results.standardized++;
          } else {
            results.skipped++;
          }
        }
      } catch (error) {
        console.error(`Error processing user ${userId}:`, error);
        results.errors.push({
          userId,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'User stats standardization completed',
      results
    });
  } catch (error) {
    console.error('Error fixing user stats:', error);
    return NextResponse.json(
      { error: 'Failed to fix user stats' },
      { status: 500 }
    );
  }
} 