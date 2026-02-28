import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Coins, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

interface CoinsModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalCoins: number;
  onRedeem: (coins: number) => void;
}

interface Activity {
  id: string;
  name: string;
  description: string;
  coins: number;
  isCompleted: boolean;
  isRedeemed: boolean;
}

const activities: Activity[] = [
  {
    id: '1',
    name: 'Complete Daily Challenge',
    description: 'Complete today\'s challenge',
    coins: 25,
    isCompleted: true,
    isRedeemed: false
  },
  {
    id: '2',
    name: 'Watch Educational Video',
    description: 'Watch and complete a video lesson',
    coins: 15,
    isCompleted: false,
    isRedeemed: false
  },
  {
    id: '3',
    name: 'Solve Practice Problems',
    description: 'Successfully solve 5 practice problems',
    coins: 20,
    isCompleted: true,
    isRedeemed: false
  },
  {
    id: '4',
    name: 'Participate in Quiz',
    description: 'Take and complete a quiz',
    coins: 30,
    isCompleted: false,
    isRedeemed: false
  },
  {
    id: '5',
    name: 'Help Other Students',
    description: 'Answer a question in the forum',
    coins: 10,
    isCompleted: true,
    isRedeemed: false
  },
  {
    id: '6',
    name: 'Maintain Streak',
    description: 'Complete activities for 3 consecutive days',
    coins: 50,
    isCompleted: false,
    isRedeemed: false
  }
];

const CoinsModal = ({ isOpen, onClose, totalCoins, onRedeem }: CoinsModalProps) => {
  const [activitiesState, setActivitiesState] = useState<Activity[]>(activities);
  const { toast } = useToast();

  const handleRedeem = (activityId: string) => {
    const activity = activitiesState.find(a => a.id === activityId);
    
    if (!activity) return;

    if (!activity.isCompleted) {
      toast({
        variant: "destructive",
        title: "Task not completed",
        description: "Coins cannot be redeemed.",
        icon: "❌"
      });
      return;
    }

    setActivitiesState(prevActivities => {
      const updatedActivities = prevActivities.map(activity => {
        if (activity.id === activityId) {
          return { ...activity, isRedeemed: true };
        }
        return activity;
      });
      return updatedActivities;
    });

    onRedeem(activity.coins);
    
    toast({
      variant: "default",
      title: "Successfully redeemed!",
      description: "Coins have been added to your total.",
      icon: "✅"
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] md:max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg md:text-xl">
            <Coins className="w-5 h-5 text-yellow-500" />
            Your Coins
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 md:space-y-6">
          <div className="flex items-center justify-center p-3 md:p-4 bg-yellow-50 rounded-lg">
            <div className="text-center">
              <p className="text-sm text-slate-600">Total Coins</p>
              <p className="text-2xl md:text-3xl font-bold text-yellow-600">{totalCoins}</p>
            </div>
          </div>

          <div>
            <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3">Earn Coins</h3>
            <div className="space-y-3 md:space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {activitiesState.map((activity) => (
                <div key={activity.id} className="flex items-start gap-2 md:gap-3 p-2 md:p-3 bg-slate-50 rounded-lg">
                  <div className="p-1.5 md:p-2 bg-yellow-100 rounded-full flex-shrink-0">
                    <Coins className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <p className="font-medium text-slate-800 text-sm md:text-base truncate">
                        {activity.name}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs md:text-sm font-medium text-yellow-600 whitespace-nowrap">
                          {activity.coins} coins
                        </span>
                        <Button
                          size="sm"
                          onClick={() => handleRedeem(activity.id)}
                          className={`${
                            activity.isCompleted && !activity.isRedeemed
                              ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          }`}
                          disabled={!activity.isCompleted || activity.isRedeemed}
                        >
                          {activity.isRedeemed ? (
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          ) : (
                            'Redeem'
                          )}
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs md:text-sm text-slate-600 mt-1 line-clamp-2">
                      {activity.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CoinsModal; 