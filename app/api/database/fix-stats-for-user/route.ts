import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { ObjectId } from 'mongodb';

// POST - Fix stats for a specific user
export async function POST(req: NextRequest) {
  try {
    // Get user ID from request
    const { userId, email } = await req.json();
    
    if (!userId && !email) {
      return NextResponse.json({ 
        error: 'Either userId or email is required' 
      }, { status: 400 });
    }
    
    const collections = await getCollections();
    
    // Find the user
    let user;
    if (userId) {
      // Try to convert string ID to ObjectId for MongoDB lookup
      try {
        user = await collections.users.findOne({ _id: new ObjectId(userId) });
      } catch {
        // If not a valid ObjectId, try as a string
        user = await collections.users.findOne({ _id: userId });
      }
    }
    
    if (!user && email) {
      user = await collections.users.findOne({ email });
    }
    
    if (!user) {
      return NextResponse.json({ 
        error: 'User not found' 
      }, { status: 404 });
    }
    
    const userIdStr = user._id.toString();
    const userEmail = user.email;
    console.log(`Found user: ${userIdStr}, email: ${userEmail}`);
    
    // Find all stats records that might belong to this user
    // Use type assertion to work around type issues with MongoDB filters
    const query: any = {
      $or: [
        { userId: userIdStr },  // Match by ObjectId string
        { _id: new ObjectId(userIdStr) },  // Match if the record itself is the user
      ]
    };
    
    // Add email to query if available
    if (userEmail) {
      query.$or.push({ userId: userEmail });
      // Also search for different record with email as ID
      query.$or.push({ _id: new ObjectId("67f920a2fa80b1205df45c45") });
    }
    
    const statsRecords = await collections.userStats.find(query).toArray();
    console.log(`Found ${statsRecords.length} stats records for user`);
    
    // If no stats record found for this user
    if (statsRecords.length === 0) {
      return NextResponse.json({ 
        error: 'No stats records found for user' 
      }, { status: 404 });
    }
    
    // If there's only one record, make sure it has the right structure
    if (statsRecords.length === 1) {
      const stat = statsRecords[0];
      const updates: any = {
        userId: userIdStr,  // Standardize to string format of ObjectId
        updatedAt: new Date()
      };
      
      // Ensure totalCoins field exists
      if (typeof stat.totalCoins !== 'number') {
        // Try to get from coins field
        if (typeof (stat as any).coins === 'number') {
          updates.totalCoins = (stat as any).coins;
        } else {
          updates.totalCoins = 0;
        }
      }
      
      // Apply updates
      await collections.userStats.updateOne(
        { _id: stat._id },
        { $set: updates }
      );
      
      return NextResponse.json({
        success: true,
        message: 'User stats updated',
        updates
      });
    }
    
    // If multiple records found, merge them
    console.log('Merging multiple stats records');
    
    // Find the record with the highest coins
    const mainRecord = statsRecords.reduce((prev, current) => {
      const prevCoins = typeof prev.totalCoins === 'number' ? prev.totalCoins : 
                        (typeof (prev as any).coins === 'number' ? (prev as any).coins : 0);
      
      const currentCoins = typeof current.totalCoins === 'number' ? current.totalCoins : 
                           (typeof (current as any).coins === 'number' ? (current as any).coins : 0);
      
      return prevCoins >= currentCoins ? prev : current;
    });
    
    // Calculate total coins from all records
    let totalCoins = 0;
    for (const record of statsRecords) {
      const recordCoins = typeof record.totalCoins === 'number' ? record.totalCoins : 
                          (typeof (record as any).coins === 'number' ? (record as any).coins : 0);
      totalCoins += recordCoins;
    }
    
    // Update the main record
    await collections.userStats.updateOne(
      { _id: mainRecord._id },
      { 
        $set: {
          userId: userIdStr,
          totalCoins,
          updatedAt: new Date()
        }
      }
    );
    
    // Delete other records
    for (const record of statsRecords) {
      if (record._id.toString() !== mainRecord._id.toString()) {
        await collections.userStats.deleteOne({ _id: record._id });
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'User stats merged and updated',
      userIdStr,
      totalCoins,
      recordsMerged: statsRecords.length
    });
  } catch (error) {
    console.error('Error fixing user stats:', error);
    return NextResponse.json(
      { error: 'Failed to fix user stats' },
      { status: 500 }
    );
  }
} 