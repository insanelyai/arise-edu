import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Clock, Coins, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/use-toast';
import { useSession } from 'next-auth/react';
import { useCoins } from '@/contexts/CoinsContext';

interface TimeSpentProps {
  onRedeem: (coins: number) => void;
}

const LOCAL_STORAGE_KEY = 'timeSpentData';

const TimeSpent = ({ onRedeem }: TimeSpentProps) => {
  const { data: session } = useSession();
  const { refreshCoins } = useCoins();
  const [timeSpent, setTimeSpent] = useState(0); // in seconds
  const [isClaimed, setIsClaimed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const { toast } = useToast();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const accumulatedTimeRef = useRef(0);
  const lastSavedTimeRef = useRef(Date.now());

  // Load data from localStorage on mount
  useEffect(() => {
    if (!session?.userId) return;

    try {
      // Try to load from localStorage first
      const savedData = localStorage.getItem(`${LOCAL_STORAGE_KEY}-${session.userId}`);
      if (savedData) {
        const { timeSpent: savedTime, isClaimed: savedClaimed, lastUpdated } = JSON.parse(savedData);

        // Only use data if it's from today
        const today = new Date().toDateString();
        const savedDay = new Date(lastUpdated).toDateString();

        if (today === savedDay) {
          console.log('Loading time data from localStorage:', savedTime, savedClaimed);
          setTimeSpent(savedTime);
          setIsClaimed(savedClaimed);
        }
      }
    } catch (error) {
      console.error('Error loading time data from localStorage:', error);
    }

    // Then try to fetch from server to ensure we have the latest data
    fetchUserActivity();
  }, [session]);

  // Function to save data to localStorage
  const saveToLocalStorage = (time: number, claimed: boolean) => {
    if (!session?.userId) return;

    try {
      const dataToSave = {
        timeSpent: time,
        isClaimed: claimed,
        lastUpdated: Date.now()
      };

      localStorage.setItem(`${LOCAL_STORAGE_KEY}-${session.userId}`, JSON.stringify(dataToSave));
      lastSavedTimeRef.current = Date.now();
    } catch (error) {
      console.error('Error saving time data to localStorage:', error);
    }
  };

  // Sync with server time spent
  const fetchUserActivity = async () => {
    if (!session?.userId) return;

    try {
      const response = await fetch('/api/user/activity?t=' + Date.now(), {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user activity');
      }

      const data = await response.json();

      // Get current time from state and localStorage
      const currentTimeSpent = timeSpent;

      // Determine which time value to use: take the larger of the two
      const serverTime = data.activity.timeSpent || 0;
      const newTimeSpent = Math.max(currentTimeSpent, serverTime);

      console.log('Time data comparison - Local:', currentTimeSpent, 'Server:', serverTime, 'Using:', newTimeSpent);

      // Only update the time if it's greater than what we already have
      if (newTimeSpent > currentTimeSpent) {
        setTimeSpent(newTimeSpent);
      }

      // Check if time reward was already claimed
      const timeReward = data.activity.rewards.find((r: any) => r.type === 'time');
      const newIsClaimed = timeReward ? timeReward.claimed : false;

      // Always update claim status from server
      setIsClaimed(newIsClaimed);

      // Save the latest data to localStorage
      saveToLocalStorage(newTimeSpent, newIsClaimed);

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching user activity:', error);
      setIsLoading(false);
    }
  };

  // Listen for activity updates to refresh claim status
  useEffect(() => {
    const handleActivityUpdate = () => {
      console.log('Activity update detected, refreshing time spent data...');
      fetchUserActivity();
    };

    window.addEventListener('user-activity-update', handleActivityUpdate);
    return () => window.removeEventListener('user-activity-update', handleActivityUpdate);
  }, []);

  // Real-time time tracking
  useEffect(() => {
    if (!session?.userId) return;

    // Clear any existing interval
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Start a timer to increment local time
    timerRef.current = setInterval(() => {
      setTimeSpent(prev => {
        const newTime = prev + 1;

        // Save to localStorage every 15 seconds
        if (accumulatedTimeRef.current % 15 === 0) {
          saveToLocalStorage(newTime, isClaimed);
        }

        return newTime;
      });

      accumulatedTimeRef.current++;

      // Sync with server every 30 seconds
      if (accumulatedTimeRef.current >= 30) {
        syncTimeWithServer(accumulatedTimeRef.current);
        accumulatedTimeRef.current = 0;
      }

      // Show notification when reaching 1 hour if not claimed
      if (timeSpent + 1 === 3600 && !isClaimed) {
        toast({
          variant: "default",
          title: "Time Goal Achieved!",
          description: "You've spent 1 hour on the platform today. You can now claim your reward!"
        });
      }
    }, 1000);

    // Cleanup function
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);

        // Sync one last time when component unmounts
        if (accumulatedTimeRef.current > 0) {
          syncTimeWithServer(accumulatedTimeRef.current);
          saveToLocalStorage(timeSpent, isClaimed);
        }
      }
    };
  }, [session, timeSpent, isClaimed]);

  // Sync time spent with server
  const syncTimeWithServer = async (seconds: number) => {
    if (!session?.userId) return;

    try {
      const response = await fetch('/api/user/activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'update_time',
          data: { seconds }
        })
      });

      if (response.ok) {
        // Save successful sync to localStorage
        saveToLocalStorage(timeSpent, isClaimed);
      } else {
        console.error('Failed to sync time with server:', await response.text());
      }
    } catch (error) {
      console.error('Error syncing time with server:', error);
    }
  };

  const handleClaim = async (e: React.MouseEvent) => {
    // Prevent any parent div click events
    e.preventDefault();
    e.stopPropagation();

    if (timeSpent < 3600 || isClaimed || !session?.userId || isRedeeming) return;

    setIsRedeeming(true);

    try {
      // First ensure time spent is synced with server
      await syncTimeWithServer(accumulatedTimeRef.current);
      accumulatedTimeRef.current = 0;

      const response = await fetch('/api/user/activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'claim_reward',
          data: { rewardType: 'time' }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to claim reward');
      }

      const data = await response.json();

      if (data.result && data.result.success) {
        // Update local state
        setIsClaimed(true);

        // Update localStorage
        saveToLocalStorage(timeSpent, true);

        // Update coins in the UI
        const coinsEarned = data.result.coinsEarned || 50;
        onRedeem(coinsEarned);
        refreshCoins(); // Update global coins context

        // Show success toast
        toast({
          variant: "default",
          title: "Congrats!",
          description: `You've earned ${coinsEarned} coins for spending 1 hour today.`
        });

        // Trigger a global event to update other components
        window.dispatchEvent(new CustomEvent('user-activity-update'));
      } else {
        throw new Error(data.error || 'Failed to claim reward');
      }
    } catch (error) {
      console.error('Error claiming reward:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to claim reward. Please try again."
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  // Format time as HH:MM:SS
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  };

  const progress = Math.min((timeSpent / 3600) * 100, 100);

  if (isLoading) {
    return (
      <Card className="p-4 h-[286px] flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            <h3 className="font-medium text-slate-800">Time Spent</h3>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </div>
        <div className="h-9"></div> {/* Placeholder for button height */}
      </Card>
    );
  }

  return (
    <Card className="p-4 h-[286px] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#5C5FFF]" />
          <h3 className="font-medium text-slate-800">Time Spent</h3>
        </div>
      </div>

      {/* Daily Goal Text */}
      <div className="space-y-2 -mb-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Daily Goal: 1 hour</span>
          <span className="text-slate-600">{progress.toFixed(0)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Centered Timer */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="text-3xl font-bold text-[#5C5FFF]">
          {formatTime(timeSpent)}
        </div>
        <div className="text-xs text-slate-500 mt-1">
          {progress >= 100 ? 'Goal completed!' : 'Keep going!'}
        </div>
      </div>

      {/* Button at bottom */}
      <Button
        onClick={handleClaim}
        disabled={timeSpent < 3600 || isClaimed || isRedeeming}
        className={`w-full ${timeSpent >= 3600 && !isClaimed
            ? 'bg-[#5C5FFF] hover:bg-[#5C5FFF]/90'
            : isClaimed
              ? 'bg-[#00C2D1] text-white'
              : 'bg-slate-200 text-slate-500'
          }`}
      >
        {isRedeeming ? (
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Processing...</span>
          </div>
        ) : isClaimed ? (
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4" />
            <span>Claimed</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4" />
            <span>Claim 50 Coins</span>
          </div>
        )}
      </Button>
    </Card>
  );
};

export default TimeSpent; 