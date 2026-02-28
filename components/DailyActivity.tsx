import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { CheckCircle2, Coins, Circle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useSession } from 'next-auth/react';
import { useCoins } from "@/contexts/CoinsContext";

interface DailyActivityProps {
  onRedeem: (coins: number) => void;
}

interface Activity {
  id: number;
  name: string;
  type: string;
  completed: boolean;
}

const LOCAL_STORAGE_KEY = 'dailyActivitiesData';

const DailyActivity = ({ onRedeem }: DailyActivityProps) => {
  const { data: session } = useSession();
  const [tasks, setTasks] = useState<Activity[]>([]);
  const [isRedeemed, setIsRedeemed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState(0);
  const { toast } = useToast();
  const { refreshCoins } = useCoins();

  // Load from localStorage on mount
  useEffect(() => {
    if (!session?.userId) return;

    try {
      const savedData = localStorage.getItem(`${LOCAL_STORAGE_KEY}-${session.userId}`);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        console.log('Loaded daily activities from localStorage:', parsedData);

        // Check if the data is from today
        const today = new Date().toDateString();
        const savedDay = new Date(parsedData.lastUpdated).toDateString();

        if (today === savedDay) {
          setTasks(parsedData.tasks || []);
          setIsRedeemed(parsedData.isRedeemed || false);
          setIsLoading(false);
        }
      }
    } catch (error) {
      console.error('Error loading daily activities from localStorage:', error);
    }

    // Then fetch from server to get the latest data
    fetchDailyActivities();
  }, [session]);

  // Save to localStorage
  const saveToLocalStorage = (activitiesTasks: Activity[], claimed: boolean) => {
    if (!session?.userId) return;

    try {
      const dataToSave = {
        tasks: activitiesTasks,
        isRedeemed: claimed,
        lastUpdated: Date.now()
      };

      localStorage.setItem(`${LOCAL_STORAGE_KEY}-${session.userId}`, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving daily activities to localStorage:', error);
    }
  };

  const fetchDailyActivities = async (force = false) => {
    if (!session?.userId) return;

    const now = Date.now();
    const cacheTime = 60000; // 1 minute cache

    // Skip if we've fetched recently and not forcing
    if (!force && now - lastFetch < cacheTime && tasks.length > 0) {
      return;
    }

    setError(null);

    try {
      const response = await fetch('/api/user/daily-activities?t=' + now, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch daily activities');
      }

      const data = await response.json();

      const newTasks = data.activities || [];
      const newIsClaimed = data.rewardClaimed || false;

      setTasks(newTasks);
      setIsRedeemed(newIsClaimed);
      saveToLocalStorage(newTasks, newIsClaimed);
      setLastFetch(now);

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching daily activities:', error);
      setError('Failed to load activities');
      setIsLoading(false);
    }
  };

  // Listen for specific activity updates only
  useEffect(() => {
    const handleActivityUpdate = () => {
      fetchDailyActivities(true); // Force refresh on activity updates
    };

    window.addEventListener('user-activity-update', handleActivityUpdate);
    return () => window.removeEventListener('user-activity-update', handleActivityUpdate);
  }, []);

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const allCompleted = completedTasks === totalTasks && totalTasks > 0;

  const handleRedeem = async (e: React.MouseEvent) => {
    // Prevent any parent div click events
    e.preventDefault();
    e.stopPropagation();

    if (!session?.userId || !allCompleted || isRedeemed || isRedeeming) return;

    setIsRedeeming(true);

    try {
      // Directly update coins in the database - add 100 coins for daily activity
      const coinsToAdd = 100;
      const updateResponse = await fetch('/api/user/coins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          coins: coinsToAdd,
          action: 'add'
        }),
      });

      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        throw new Error(errorData.error || 'Failed to update coins');
      }

      const coinsResult = await updateResponse.json();
      console.log('Coins update result:', coinsResult);

      // Also mark the activity as claimed in the backend
      const activityResponse = await fetch('/api/user/daily-activities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'claim_reward'
        })
      });

      if (!activityResponse.ok) {
        console.warn('Failed to mark activity as claimed, but coins were added');
      } else {
        const activityResult = await activityResponse.json();
        console.log('Activity claim result:', activityResult);
      }

      // Update UI state
      setIsRedeemed(true);
      saveToLocalStorage(tasks, true);
      refreshCoins(); // Refresh global coin state
      onRedeem(coinsToAdd); // Update local UI state

      // Notify the user
      toast({
        variant: "default",
        title: "Successfully redeemed!",
        description: `${coinsToAdd} coins have been added to your total.`
      });

      // Trigger a global event to update other components
      window.dispatchEvent(new CustomEvent('user-activity-update'));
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

  if (isLoading && tasks.length === 0) {
    return (
      <Card className="p-4 h-[286px] flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#00C2D1]" />
            <h3 className="font-medium text-slate-800">Daily Activity</h3>
          </div>
        </div>
        <div className="flex-1 flex justify-center items-center">
          <Loader2 className="w-8 h-8 text-[#00C2D1] animate-spin" />
        </div>
        <div className="h-9"></div> {/* Placeholder for button height */}
      </Card>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <Card className="p-4 h-[286px] flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#00C2D1]" />
            <h3 className="font-medium text-slate-800">Daily Activity</h3>
          </div>
        </div>
        <div className="flex-1 flex justify-center items-center text-slate-500">{error}</div>
        <Button
          onClick={() => fetchDailyActivities()}
          variant="outline"
          className="w-full"
        >
          Try Again
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-4 h-[286px] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#00C2D1]" />
          <h3 className="font-medium text-slate-800">Daily Activity</h3>
        </div>
        <span className="text-sm text-slate-600">
          {completedTasks}/{totalTasks} tasks
        </span>
      </div>

      {/* Task List - Centered in the card */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="max-h-[140px] overflow-y-auto space-y-2 mb-3">
          {tasks.length === 0 ? (
            <div className="text-center py-3 text-slate-500">
              No daily activities available
            </div>
          ) : (
            tasks.map(task => (
              <div key={task.id} className="flex items-center gap-2">
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#00C2D1] flex-shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 flex-shrink-0" />
                )}
                <span className={`text-sm ${task.completed ? 'text-slate-700' : 'text-slate-400'}`}>
                  {task.name}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-slate-600">Progress</span>
            <span className="text-slate-600">
              {totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#00C2D1] transition-all duration-500"
              style={{
                width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Button at bottom */}
      <Button
        onClick={handleRedeem}
        disabled={!allCompleted || isRedeemed || isRedeeming}
        className={`w-full font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 ${allCompleted && !isRedeemed
          ? 'bg-gradient-to-b from-[#00C2D1] to-[#00C2D1]/80 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset]'
          : isRedeemed
            ? 'bg-gradient-to-b from-[#00C2D1]/80 to-[#00C2D1]/60 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.2)_inset]'
            : 'bg-slate-200 text-slate-500'
          }`}
      >
        {isRedeeming ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
            <span className="truncate">Processing...</span>
          </div>
        ) : isRedeemed ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <Coins className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Redeemed</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 w-full">
            <Coins className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Claim Daily Bonus (100 Coins)</span>
          </div>
        )}
      </Button>
    </Card>
  );
};

export default DailyActivity; 