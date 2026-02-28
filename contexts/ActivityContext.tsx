"use client";

import React, { createContext, useContext, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';

type ActivityType = 'quiz' | 'visualization' | 'podcast' | 'codinglab' | 'learning' | 'lesson' | 'roadmap' | 'code' | 'ar' | 'notes';

interface ActivityContextType {
  trackActivity: (activityType: ActivityType, details?: Record<string, any>) => Promise<void>;
  refreshActivityGraph: () => void;
}

const ActivityContext = createContext<ActivityContextType>({
  trackActivity: async () => {},
  refreshActivityGraph: () => {},
});

export const useActivity = () => useContext(ActivityContext);

// Create a browser-safe event trigger
const triggerActivityRefresh = () => {
  if (typeof window === 'undefined') return;
  
  const event = new CustomEvent('activity-graph-refresh');
  window.dispatchEvent(event);
  console.log("Activity graph refresh event triggered");
};

export const ActivityProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: session } = useSession();
  
  // Track a user activity
  const trackActivity = useCallback(async (
    activityType: ActivityType,
    details: Record<string, any> = {}
  ) => {
    if (!session?.userId) return;
    
    try {
      console.log(`Tracking activity: ${activityType}`);
      
      const response = await fetch('/api/user/activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'track_activity',
          data: {
            activityType,
            details
          }
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error tracking activity:', errorData.error);
        return;
      }
      
      // Trigger activity graph refresh
      triggerActivityRefresh();
      
      // Also dispatch a custom event for real-time updates
      if (typeof window !== 'undefined') {
        const event = new CustomEvent('user-activity-update', { 
          detail: { 
            type: activityType,
            timestamp: new Date(),
            userId: session.userId,
            details
          } 
        });
        window.dispatchEvent(event);
      }
      
      console.log(`Activity ${activityType} tracked successfully`);
    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  }, [session?.userId]);
  
  // Function to manually refresh the activity graph
  const refreshActivityGraph = useCallback(() => {
    triggerActivityRefresh();
  }, []);

  return (
    <ActivityContext.Provider value={{ trackActivity, refreshActivityGraph }}>
      {children}
    </ActivityContext.Provider>
  );
}; 