import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Flame, Coins, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useSession } from 'next-auth/react';
import { useCoins } from "@/contexts/CoinsContext";

interface StreakRewardsProps {
  onRedeem: (coins: number) => void;
}

const StreakRewards = ({ onRedeem }: StreakRewardsProps) => {
  const { data: session } = useSession();
  const [streak, setStreak] = useState(0);
  const [isRedeemed, setIsRedeemed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const { toast } = useToast();
  const { refreshCoins } = useCoins();

  useEffect(() => {
    const fetchUserActivity = async () => {
      if (!session?.userId) return;

      try {
        const response = await fetch('/api/user/activity');

        if (!response.ok) {
          throw new Error('Failed to fetch user activity');
        }

        const data = await response.json();
        setStreak(data.activity.streak);

        // Check if streak reward was already claimed
        const streakReward = data.activity.rewards.find((r: any) => r.type === 'streak');
        setIsRedeemed(streakReward ? streakReward.claimed : false);

        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching user activity:', error);
        setIsLoading(false);
      }
    };

    fetchUserActivity();
  }, [session]);

  // Calculate coins based on streak length
  const getStreakCoins = (days: number) => {
    if (days < 3) return 0;
    if (days < 7) return 50;
    if (days < 14) return 100;
    if (days < 30) return 200;
    return 500;
  };

  const handleRedeem = async () => {
    if (streak < 3 || isRedeemed || !session?.userId || isRedeeming) return;

    try {
      setIsRedeeming(true);
      const coinsToAdd = getStreakCoins(streak);

      // Directly update coins in the database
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

      // Mark as redeemed in the user activity
      const activityResponse = await fetch('/api/user/activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'mark_redeemed',
          data: { rewardType: 'streak' }
        })
      });

      // Even if the activity update fails, we still consider the coins redeemed
      // since the coins were already added

      setIsRedeemed(true);
      refreshCoins(); // Refresh global coin state

      toast({
        variant: "default",
        title: "Successfully redeemed!",
        description: `${coinsToAdd} coins have been added to your total.`
      });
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

  if (isLoading) {
    return (
      <Card className="p-4 h-[286px] flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#FF647C]" />
            <h3 className="font-medium text-slate-800">Streak Rewards</h3>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#FF647C]"></div>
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
          <Flame className="w-5 h-5 text-[#FF647C]" />
          <h3 className="font-medium text-slate-800">Streak Rewards</h3>
        </div>
        <span className="text-sm text-slate-600">
          {streak} days
        </span>
      </div>

      {/* Content - Centered */}
      <div className="flex-1 flex flex-col justify-center space-y-4">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <p className="text-sm text-slate-600">Current Streak</p>
            <p className="text-lg font-semibold text-slate-800">{streak} days</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-slate-600">Coins Earned</p>
            <p className="text-lg font-semibold text-[#FF647C]">
              {getStreakCoins(streak)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-600">Next Reward</span>
            <span className="text-slate-600 truncate ml-2">
              {streak < 7 ? `${7 - streak} days to 100 coins` :
                streak < 14 ? `${14 - streak} days to 200 coins` :
                  streak < 30 ? `${30 - streak} days to 500 coins` : 'Max reward reached'}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#FF647C] transition-all duration-500"
              style={{
                width: `${Math.min((streak / 30) * 100, 100)}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Button at bottom */}
      <Button
        onClick={handleRedeem}
        disabled={streak < 3 || isRedeemed || isRedeeming}
        className={`w-full font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 ${streak >= 3 && !isRedeemed
            ? 'bg-gradient-to-b from-[#FF647C] to-[#FF647C]/80 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset]'
            : isRedeemed
              ? 'bg-gradient-to-b from-[#FF647C]/80 to-[#FF647C]/60 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.2)_inset]'
              : 'bg-slate-200 text-slate-500'
          }`}
      >
        {isRedeeming ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <RefreshCw className="w-4 h-4 animate-spin flex-shrink-0" />
            <span className="truncate">Redeeming...</span>
          </div>
        ) : isRedeemed ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <Coins className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Redeemed</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 w-full">
            <Coins className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Redeem {getStreakCoins(streak)} Coins</span>
          </div>
        )}
      </Button>
    </Card>
  );
};

export default StreakRewards; 