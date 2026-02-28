import { useEffect, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Info, RefreshCw } from 'lucide-react';
import { useSession } from 'next-auth/react';

interface StreakGraphProps {
  data: {
    date: Date;
    count: number;
  }[];
  isLoading?: boolean;
}

const StreakGraph = ({ data: initialData, isLoading = false }: StreakGraphProps) => {
  const { data: session } = useSession();
  const [data, setData] = useState(initialData);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Function to refresh activity data
  const refreshActivityData = useCallback(async () => {
    if (!session?.userId) return;
    
    try {
      setIsRefreshing(true);
      const response = await fetch(`/api/user/activity?t=${Date.now()}`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.yearlyActivity) {
          setData(result.yearlyActivity);
          console.log('Activity graph data refreshed');
        }
      }
    } catch (error) {
      console.error('Error refreshing activity data:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [session?.userId]);

  // Update when initial data changes
  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  // Listen for activity update events
  useEffect(() => {
    const handleActivityUpdate = () => {
      console.log('Activity update detected, refreshing graph');
      refreshActivityData();
    };
    
    window.addEventListener('user-activity-update', handleActivityUpdate);
    window.addEventListener('activity-graph-refresh', handleActivityUpdate);
    
    return () => {
      window.removeEventListener('user-activity-update', handleActivityUpdate);
      window.removeEventListener('activity-graph-refresh', handleActivityUpdate);
    };
  }, [refreshActivityData]);

  // Get dates for the last year
  const getLastYearDates = () => {
    const dates = [];
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);

    for (let d = new Date(oneYearAgo); d <= today; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d));
    }
    return dates;
  };

  // Get activity level (0-4) based on count of unique activity types
  const getActivityLevel = (count: number) => {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count === 3 || count === 4) return 3;
    return 4; // 5 or more unique activities gets the darkest shade
  };

  const dates = getLastYearDates();
  const weeks = Math.ceil(dates.length / 7);

  // Group dates by week
  const weekColumns = Array.from({ length: weeks }, (_, weekIndex) => {
    return dates.slice(weekIndex * 7, (weekIndex + 1) * 7);
  });

  // Get month labels
  const months = Array.from(new Set(dates.map(date => 
    date.toLocaleString('default', { month: 'short' })
  )));

  const handleManualRefresh = () => {
    refreshActivityData();
  };

  if (isLoading) {
    return (
      <Card className="p-6 w-full">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-medium text-slate-800">Activity Graph</h3>
          <div className="animate-pulse bg-slate-200 h-6 w-24 rounded"></div>
        </div>
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 w-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-medium text-slate-800">Activity Graph</h3>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleManualRefresh}
            className="p-1 text-slate-500 hover:text-green-500 rounded-full hover:bg-green-50 transition-colors"
            disabled={isRefreshing}
            title="Refresh activity data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <div className="flex items-center gap-1">
            <span className="text-xs text-slate-500">Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`w-3 h-3 rounded-sm ${
                  level === 0
                    ? 'bg-slate-100'
                    : level === 1
                    ? 'bg-green-200'
                    : level === 2
                    ? 'bg-green-300'
                    : level === 3
                    ? 'bg-green-400'
                    : 'bg-green-500'
                }`}
              />
            ))}
            <span className="text-xs text-slate-500">More</span>
          </div>
          <Info className="w-4 h-4 text-slate-400" />
        </div>
      </div>

      <div className="flex flex-col">
        {/* Month labels */}
        <div className="flex text-xs text-slate-400 mb-2 pl-6">
          {months.map((month, i) => (
            <div
              key={i}
              className="flex-1"
              style={{ marginLeft: i === 0 ? '0' : '-8px' }}
            >
              {month}
            </div>
          ))}
        </div>

        {/* Day labels and graph */}
        <div className="flex gap-2">
          {/* Day labels */}
          <div className="text-xs text-slate-400 flex flex-col justify-between pr-2">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
          </div>

          {/* Graph */}
          <div className="flex-1 flex gap-1">
            {weekColumns.map((week, weekIndex) => (
              <div key={weekIndex} className="flex-1 flex flex-col gap-1">
                {week.map((date, dayIndex) => {
                  const activity = data.find(
                    d => {
                      // Ensure d.date is a Date object before calling toDateString
                      const activityDate = d.date instanceof Date ? d.date : new Date(d.date);
                      return activityDate.toDateString() === date.toDateString();
                    }
                  );
                  const level = getActivityLevel(activity?.count || 0);
                  
                  // Check if this is today's date
                  const isToday = new Date().toDateString() === date.toDateString();
                  
                  return (
                    <div
                      key={dayIndex}
                      className={`w-full aspect-square rounded-sm ${
                        level === 0
                          ? 'bg-slate-100'
                          : level === 1
                          ? 'bg-green-200'
                          : level === 2
                          ? 'bg-green-300'
                          : level === 3
                          ? 'bg-green-400'
                          : 'bg-green-500'
                      } ${isToday && level > 0 ? 'ring-2 ring-green-600' : ''}`}
                      title={`${date.toLocaleDateString()}: ${
                        activity?.count || 0
                      } activities`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default StreakGraph; 