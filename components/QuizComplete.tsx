import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { BookOpen, Coins, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useSession } from 'next-auth/react';
import { useCoins } from "@/contexts/CoinsContext";

interface QuizCompleteProps {
  onRedeem: (coins: number) => void;
}

interface QuizRewardsData {
  completedCount: number;
  redeemedCount: number;
  unredeemedCount: number;
  coinsAvailable: number;
  lastRedemptionDate: string | null;
  quizIds?: string[];
}

const QUIZ_SUBMISSION_EVENT = 'quizSubmitted';
const LOCAL_STORAGE_KEY = 'quizRewardsData';

export const triggerQuizRefresh = () => {
  const event = new CustomEvent(QUIZ_SUBMISSION_EVENT);
  window.dispatchEvent(event);
  console.log("Quiz refresh event triggered");
  localStorage.setItem('quizSubmitted', Date.now().toString());
};

const QuizComplete = ({ onRedeem }: QuizCompleteProps) => {
  const { data: session } = useSession();
  const [quizRewards, setQuizRewards] = useState<QuizRewardsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState(0);
  const { toast } = useToast();
  const { refreshCoins } = useCoins();

  // Load from localStorage
  useEffect(() => {
    if (!session?.userId) return;

    try {
      const savedData = localStorage.getItem(`${LOCAL_STORAGE_KEY}-${session.userId}`);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        console.log('Loaded quiz rewards from localStorage:', parsedData);

        // Check if the data is from today
        const today = new Date().toDateString();
        const savedDay = new Date(parsedData.lastUpdated).toDateString();

        if (today === savedDay) {
          setQuizRewards(parsedData.rewards);
        }
      }
    } catch (error) {
      console.error('Error loading quiz rewards from localStorage:', error);
    }
  }, [session]);

  // Save to localStorage
  const saveToLocalStorage = (rewards: QuizRewardsData) => {
    if (!session?.userId) return;

    try {
      const dataToSave = {
        rewards,
        lastUpdated: Date.now()
      };

      localStorage.setItem(`${LOCAL_STORAGE_KEY}-${session.userId}`, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving quiz rewards to localStorage:', error);
    }
  };

  const fetchQuizRewards = useCallback(async (forceRefresh = false) => {
    if (!session?.userId) return;

    const now = Date.now();
    const cacheTime = 60000; // 1 minute cache

    // Skip if we've fetched recently and not forcing
    if (!forceRefresh && now - lastFetch < cacheTime && quizRewards) {
      return;
    }

    try {
      setIsRefreshing(forceRefresh);
      setError(null);

      // Adding a cache buster and force refresh parameter to ensure we get fresh data
      const url = `/api/user/quiz-rewards?t=${now}${forceRefresh ? '&refresh=true' : ''}`;

      const response = await fetch(url, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch quiz rewards data');
      }

      const data = await response.json();

      if (!data) {
        throw new Error('Received empty response from server');
      }


      const newRewards = {
        completedCount: data.completedCount || 0,
        redeemedCount: data.redeemedCount || 0,
        unredeemedCount: data.unredeemedCount || 0,
        coinsAvailable: data.coinsAvailable || 0,
        lastRedemptionDate: data.lastRedemptionDate,
        quizIds: data.quizIds || []
      };

      setQuizRewards(newRewards);
      saveToLocalStorage(newRewards);
      setLastFetch(now);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching quiz rewards:', error);
      setError(error instanceof Error ? error.message : 'Failed to load quiz rewards');
      setIsLoading(false);
    } finally {
      setIsRefreshing(false);
    }
  }, [session, lastFetch, quizRewards]);

  // Listen for quiz submission events
  useEffect(() => {
    const handleQuizSubmission = () => {
      // Add a small delay to ensure the backend has processed the submission
      setTimeout(() => {
        fetchQuizRewards(true);
      }, 1000);
    };

    window.addEventListener(QUIZ_SUBMISSION_EVENT, handleQuizSubmission);

    // Also check localStorage for cross-tab communication
    const checkLocalStorage = () => {
      const quizSubmitted = localStorage.getItem('quizSubmitted');
      if (quizSubmitted) {
        const submissionTime = parseInt(quizSubmitted);
        const now = Date.now();
        // Only process if the submission happened in the last 10 seconds
        if (now - submissionTime < 10000) {
          fetchQuizRewards(true);
          localStorage.removeItem('quizSubmitted');
        }
      }
    };

    checkLocalStorage();
    const storageCheckInterval = setInterval(checkLocalStorage, 2000);

    return () => {
      window.removeEventListener(QUIZ_SUBMISSION_EVENT, handleQuizSubmission);
      clearInterval(storageCheckInterval);
    };
  }, [fetchQuizRewards]);

  // Initial fetch only
  useEffect(() => {
    if (!quizRewards) {
      fetchQuizRewards();
    }
  }, [fetchQuizRewards, quizRewards]);

  const handleRedeem = async (e: React.MouseEvent) => {
    // Prevent any parent div click events
    e.preventDefault();
    e.stopPropagation();

    if (!quizRewards?.unredeemedCount || isRedeeming || !session?.userId) return;

    try {
      setIsRedeeming(true);
      setError(null);

      const response = await fetch('/api/user/quiz-rewards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to redeem quiz rewards');
      }

      const result = await response.json();
      console.log('Redemption result:', result);

      if (result.success) {
        // Update local state
        const updatedRewards = {
          ...(quizRewards || {
            completedCount: 0,
            redeemedCount: 0,
            unredeemedCount: 0,
            coinsAvailable: 0,
            lastRedemptionDate: null,
          }),
          redeemedCount: (quizRewards?.redeemedCount || 0) + (quizRewards?.unredeemedCount || 0),
          unredeemedCount: 0,
          coinsAvailable: 0,
          lastRedemptionDate: new Date().toISOString()
        };

        setQuizRewards(updatedRewards);
        saveToLocalStorage(updatedRewards);

        // Update coins in UI
        const coinsAdded = result.coinsAdded || 0;
        onRedeem(coinsAdded);
        refreshCoins();

        // Notify user
        toast({
          variant: "default",
          title: "Successfully redeemed!",
          description: `You've earned ${coinsAdded} coins for completing ${result.quizzesRedeemed} quizzes.`,
        });

        // Trigger a global activity update
        window.dispatchEvent(new CustomEvent('user-activity-update'));
      } else {
        throw new Error(result.error || 'Failed to redeem rewards');
      }
    } catch (error) {
      console.error('Error redeeming quiz rewards:', error);
      setError(error instanceof Error ? error.message : 'Failed to redeem quiz rewards');
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to redeem quiz rewards. Please try again."
      });
    } finally {
      setIsRedeeming(false);
      // Refresh the rewards data after a slight delay
      setTimeout(() => fetchQuizRewards(true), 1000);
    }
  };

  const handleRefresh = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fetchQuizRewards(true);
  };

  if (isLoading && !quizRewards) {
    return (
      <Card className="p-4 h-[286px] flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#FF647C]" />
            <h3 className="font-medium text-slate-800">Quiz Rewards</h3>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#FF647C]"></div>
        </div>
        <div className="h-9"></div> {/* Placeholder for button height */}
      </Card>
    );
  }

  if (error && !quizRewards) {
    return (
      <Card className="p-4 h-[286px] flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#FF647C]" />
            <h3 className="font-medium text-slate-800">Quiz Rewards</h3>
          </div>
          <button
            onClick={handleRefresh}
            className="p-1 text-slate-500 hover:text-[#FF647C] rounded-full hover:bg-[#FF647C]/10 transition-colors"
            disabled={isRefreshing}
            title="Refresh quiz data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <div className="text-sm text-amber-700">
              {error}
            </div>
          </div>
        </div>
        <Button
          onClick={handleRefresh}
          variant="outline"
          className="w-full"
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          Try Again
        </Button>
      </Card>
    );
  }

  // Default to empty values if data isn't loaded yet
  const displayRewards = quizRewards || {
    completedCount: 0,
    redeemedCount: 0,
    unredeemedCount: 0,
    coinsAvailable: 0,
    lastRedemptionDate: null
  };

  const hasUnredeemedQuizzes = displayRewards.unredeemedCount > 0;

  return (
    <Card className="p-4 h-[286px] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#FF647C]" />
          <h3 className="font-medium text-slate-800">Quiz Rewards</h3>
          {hasUnredeemedQuizzes && (
            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium rounded-full bg-[#FF647C]/20 text-[#FF647C]">
              {displayRewards.unredeemedCount}
            </span>
          )}
        </div>
        <button
          onClick={handleRefresh}
          className="p-1 text-slate-500 hover:text-[#FF647C] rounded-full hover:bg-[#FF647C]/10 transition-colors"
          disabled={isRefreshing}
          title="Refresh quiz data"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 p-3 rounded-lg text-center">
            <div className="text-xl font-semibold text-slate-800">
              {displayRewards.completedCount}
            </div>
            <div className="text-xs text-slate-500">Completed</div>
          </div>
          <div className="bg-slate-50 p-3 rounded-lg text-center">
            <div className="text-xl font-semibold text-slate-800">
              {displayRewards.redeemedCount}
            </div>
            <div className="text-xs text-slate-500">Redeemed</div>
          </div>
        </div>

        {hasUnredeemedQuizzes ? (
          <div className="bg-[#FF647C]/10 p-3 rounded-lg border border-[#FF647C]/20 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-[#FF647C]">
                {displayRewards.unredeemedCount} quiz{displayRewards.unredeemedCount !== 1 ? 'zes' : ''} completed!
              </div>
              <div className="text-xs text-[#FF647C]/80">
                {displayRewards.coinsAvailable} coins available to claim
              </div>
            </div>
            <Coins className="w-5 h-5 text-[#FF647C]" />
          </div>
        ) : (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
            <div className="text-sm text-slate-600 text-center">
              Complete more quizzes to earn rewards
            </div>
          </div>
        )}
      </div>

      {/* Button at bottom */}
      <Button
        onClick={handleRedeem}
        disabled={!hasUnredeemedQuizzes || isRedeeming}
        className={`w-full font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 ${hasUnredeemedQuizzes && !isRedeeming
          ? 'bg-gradient-to-b from-[#FF647C] to-[#FF647C]/80 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset]'
          : 'bg-slate-200 text-slate-500'
          }`}
      >
        {isRedeeming ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="truncate">Processing...</span>
          </div>
        ) : hasUnredeemedQuizzes ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <Coins className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Claim {displayRewards.coinsAvailable} Coins</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 w-full">
            <Coins className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">No Rewards Available</span>
          </div>
        )}
      </Button>
    </Card>
  );
};

export default QuizComplete;
