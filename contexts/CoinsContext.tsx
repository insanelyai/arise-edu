"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface CoinsContextType {
  coins: number;
  isLoading: boolean;
  connectionError: boolean;
  errorMessage: string;
  refreshCoins: () => Promise<void>;
  updateCoins: (newAmount: number) => void;
}

const CoinsContext = createContext<CoinsContextType>({
  coins: 0,
  isLoading: true,
  connectionError: false,
  errorMessage: '',
  refreshCoins: async () => { },
  updateCoins: () => { },
});

export const useCoins = () => useContext(CoinsContext);

export const CoinsProvider = ({ children }: { children: React.ReactNode }) => {
  const [coins, setCoins] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastFetch, setLastFetch] = useState(0);

  const refreshCoins = useCallback(async () => {
    const now = Date.now();
    const cacheTime = 15000; // 15 seconds cache

    // Skip if we've fetched recently and have a valid coins value
    if (now - lastFetch < cacheTime && coins >= 0 && !isLoading) {
      return;
    }

    try {
      setIsLoading(true);
      setConnectionError(false);
      setErrorMessage('');

      // Use the more reliable user/coins API instead of get-coins
      const response = await fetch('/api/user/coins?t=' + now); // Add cache buster

      if (response.ok) {
        const data = await response.json();

        if (data.success && typeof data.coins === 'number') {
          setCoins(data.coins);
        } else if (data.coins !== undefined && data.coins !== null) {
          // Fallback if success flag is missing but coins exist
          setCoins(data.coins);
        } else {
          // Ensure we default to 0 if no coins found
          setCoins(0);
        }

        // Check if there's a database connection error
        if (data.error === 'Failed to connect to database') {
          setConnectionError(true);
          setErrorMessage('Could not connect to database.');
        }
      } else {
        const errorData = await response.json();
        console.error('Failed to fetch coins:', errorData);

        if (errorData.error === 'Failed to connect to database') {
          setConnectionError(true);
          setErrorMessage('Could not connect to database.');
        } else {
          setConnectionError(true);
          setErrorMessage(errorData.message || 'Failed to fetch coins');
        }

        // Still set coins if available in the error response
        if (typeof errorData.coins === 'number') {
          setCoins(errorData.coins);
        } else {
          // Ensure we default to 0 if no coins found
          setCoins(0);
        }
      }
    } catch (error) {
      console.error('Error fetching coins:', error);
      setConnectionError(true);
      setErrorMessage('Network error. Could not reach the server.');
      setCoins(0); // Default to 0 on error
    } finally {
      setIsLoading(false);
      setLastFetch(now);
    }
  }, [lastFetch, isLoading, coins]);

  // Direct update function for when we know the new value (e.g., after payment)
  const updateCoins = useCallback((newAmount: number) => {
    setCoins(newAmount);
  }, []);

  // Fetch coins on first render only
  useEffect(() => {
    refreshCoins();
  }, [refreshCoins]);

  return (
    <CoinsContext.Provider value={{
      coins,
      isLoading,
      connectionError,
      errorMessage,
      refreshCoins,
      updateCoins
    }}>
      {children}
    </CoinsContext.Provider>
  );
}; 