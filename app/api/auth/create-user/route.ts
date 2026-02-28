import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { UserRole } from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    const { email, name, image, role } = await req.json();

    // Validate input
    if (!email) {
      return NextResponse.json({ message: 'Email is required' }, { status: 400 });
    }

    if (!role || !['student', 'teacher'].includes(role)) {
      return NextResponse.json({ message: 'Valid role is required' }, { status: 400 });
    }

    const collections = await getCollections();
    
    // Check if user already exists
    const existingUser = await collections.users.findOne({ email });
    
    if (existingUser) {
      // If user exists but doesn't have a role yet, update it
      if (!existingUser.role) {
        const updateResult = await collections.users.updateOne(
          { email },
          { 
            $set: { 
              role: role as UserRole,
              updatedAt: new Date()
            } 
          }
        );
        
        if (!updateResult.acknowledged) {
          throw new Error('Failed to update user role');
        }
        
        return NextResponse.json({ 
          success: true, 
          message: 'User role updated successfully',
          userId: existingUser._id.toString()
        });
      }
      
      // User already exists with a role assigned
      return NextResponse.json({ 
        success: true,
        message: 'User already has a role assigned',
        userId: existingUser._id.toString()
      });
    }

    // Create the user
    const now = new Date();
    const userData = {
      name: name || email.split('@')[0],
      email,
      image,
      role: role as UserRole,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collections.users.insertOne(userData);
    
    if (!result.acknowledged) {
      throw new Error('Failed to insert user');
    }

    return NextResponse.json({ 
      success: true, 
      message: 'User created successfully',
      userId: result.insertedId.toString()
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
} 