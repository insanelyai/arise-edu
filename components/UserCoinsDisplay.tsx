import React from 'react';
import { useSession } from 'next-auth/react';
import { Coins } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import { useCoins } from '@/contexts/CoinsContext';

interface UserCoinsDisplayProps {
  variant?: 'default' | 'sidebar' | 'navbar' | 'text';
  showLabel?: boolean;
}

const UserCoinsDisplay = ({
  variant = 'default',
  showLabel = true
}: UserCoinsDisplayProps) => {
  const { data: session } = useSession();
  const { coins, isLoading, errorMessage } = useCoins();

  if (!session) {
    return null;
  }

  // Different styles based on variant
  const getStyles = () => {
    switch (variant) {
      case 'sidebar':
        return 'flex items-center justify-start gap-2 w-full px-3 py-2';
      case 'navbar':
        return 'flex items-center gap-1';
      case 'text':
        return 'flex items-center gap-1 text-sm';
      default:
        return 'flex items-center gap-2';
    }
  };

  if (isLoading) {
    return (
      <div className={getStyles()}>
        {showLabel && <span>Coins:</span>}
        <Skeleton className="h-5 w-12" />
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className={getStyles() + ' text-red-500'}>
        <Coins size={16} />
        <span>Error</span>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={getStyles()}>
            {showLabel && <span className="text-muted-foreground">Coins:</span>}
            <Badge variant="secondary" className="flex items-center gap-1 py-1 bg-amber-100 text-amber-900 hover:bg-amber-200">
              <Coins size={14} className="text-amber-500" />
              <span className="font-medium">{coins}</span>
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>Your current coin balance</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default UserCoinsDisplay; 