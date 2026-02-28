import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Trophy, Medal, Loader2, User, ChevronRight } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useCoins } from "@/contexts/CoinsContext";

interface User {
  id: string;
  name: string;
  email: string;
  coins: number;
  rank: number;
  image?: string;
}

const Leaderboard = () => {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState(0);
  const [lastCoinsValue, setLastCoinsValue] = useState(0);
  const { refreshCoins, coins } = useCoins();

  const fetchLeaderboard = async (force = false) => {
    const now = Date.now();
    const cacheTime = 30000; // 30 seconds cache

    // Skip if we've fetched recently and not forcing
    if (!force && now - lastFetch < cacheTime && users.length > 0) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/leaderboard?limit=8&t=' + now);

      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard data');
      }

      const data = await response.json();
      setUsers(data.data || []);
      setLastFetch(now);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setError('Failed to load leaderboard. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch only
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Refresh leaderboard only when coins increase significantly (earned coins)
  useEffect(() => {
    if (coins > 0 && coins > lastCoinsValue) {
      const coinsDifference = coins - lastCoinsValue;
      // Only refresh if coins increased by 10 or more (significant change)
      if (coinsDifference >= 10) {
        fetchLeaderboard(true); // Force refresh when significant coins are earned
      }
      setLastCoinsValue(coins);
    } else if (coins > 0 && lastCoinsValue === 0) {
      // Initial coins load
      setLastCoinsValue(coins);
    }
  }, [coins, lastCoinsValue]);

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-800">Leaderboard</h2>
          <Trophy className="w-5 h-5 text-yellow-500" />
        </div>
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-800">Leaderboard</h2>
          <Trophy className="w-5 h-5 text-yellow-500" />
        </div>
        <div className="text-center py-6 text-slate-500">{error}</div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-800">Leaderboard</h2>
        <Trophy className="w-5 h-5 text-yellow-500" />
      </div>

      <div className="space-y-4">
        {users.length === 0 ? (
          <div className="text-center py-6 text-slate-500">
            No leaderboard data available yet. Start earning coins to rank up!
          </div>
        ) : (
          users.map((user) => {
            // Check if this user is the current logged-in user
            const isCurrentUser = session?.user?.email && (
              user.email === session.user.email ||
              (session.user.name && user.name === session.user.name)
            );

            return (
              <div
                key={user.id}
                className={`flex items-center justify-between p-4 rounded-lg ${isCurrentUser
                  ? 'bg-blue-50 border-2 border-blue-300 shadow-md'
                  : user.rank === 1
                    ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-400 shadow-md'
                    : user.rank === 2
                      ? 'bg-gradient-to-r from-slate-50 to-slate-100 border-2 border-slate-300 shadow-sm'
                      : user.rank === 3
                        ? 'bg-gradient-to-r from-[#CD7F32]/10 to-[#CD7F32]/20 border-2 border-[#CD7F32] shadow-sm'
                        : 'bg-slate-50 border border-slate-200'
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 mr-2 overflow-hidden">
                  {user.rank <= 3 ? (
                    <div className="relative flex-shrink-0">
                      <Medal
                        className={`w-6 h-6 ${user.rank === 1
                          ? 'text-yellow-500'
                          : user.rank === 2
                            ? 'text-slate-400'
                            : 'text-[#CD7F32]'
                          }`}
                      />
                      <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-bold text-white">
                        {user.rank}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm font-medium text-slate-500 w-6 text-center flex-shrink-0">
                      {user.rank}
                    </span>
                  )}
                  <Avatar className="h-6 w-6 border border-slate-200 flex-shrink-0">
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name} />
                    ) : (
                      <AvatarFallback className="bg-slate-100 text-slate-400 text-xs">
                        <User className="h-3 w-3" />
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <span className={`font-medium truncate max-w-[80px] sm:max-w-[120px] md:max-w-[150px] lg:max-w-[180px] ${isCurrentUser
                    ? 'text-blue-700'
                    : user.rank === 1
                      ? 'text-yellow-800'
                      : user.rank === 2
                        ? 'text-slate-800'
                        : user.rank === 3
                          ? 'text-[#CD7F32]'
                          : 'text-slate-800'
                    }`}
                    title={`${user.name}${isCurrentUser ? ' (You)' : ''}`}
                  >
                    {user.name}
                    {isCurrentUser && ' (You)'}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-sm font-medium ${isCurrentUser
                    ? 'text-blue-600'
                    : user.rank === 1
                      ? 'text-yellow-700'
                      : user.rank === 2
                        ? 'text-slate-600'
                        : user.rank === 3
                          ? 'text-[#CD7F32]'
                          : 'text-slate-600'
                    }`}>
                    {user.coins}
                  </span>
                  <span className="text-xs text-slate-400">coins</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-6 text-center">
        <Link href="/leaderboard">
          <Button variant="ghost" className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 w-full justify-center">
            View Full Leaderboard
            <ChevronRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </Card>
  );
};

export default Leaderboard; 