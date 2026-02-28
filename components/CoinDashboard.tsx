"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Coins, ShoppingCart, Info, ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import Script from 'next/script';
import { useCoins } from "@/contexts/CoinsContext";
import { updateCoinsAfterPayment } from "@/utils/payment";

interface CoinDashboardProps {
  isOpen: boolean;
  onClose: () => void;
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

interface PurchaseOption {
  id: string;
  coins: number;
  price: number;
  currency: string;
}

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
}

interface RazorpayWindow extends Window {
  Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill: {
    name: string;
    email: string;
  };
  theme: {
    color: string;
  };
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

const purchaseOptions: PurchaseOption[] = [
  { id: '1', coins: 25, price: 10, currency: '₹' },
  { id: '2', coins: 50, price: 20, currency: '₹' },
  { id: '3', coins: 100, price: 35, currency: '₹' },
  { id: '4', coins: 250, price: 80, currency: '₹' },
  { id: '5', coins: 500, price: 150, currency: '₹' },
  { id: '6', coins: 1000, price: 280, currency: '₹' }
];

const CoinDashboard = ({ isOpen, onClose, onRedeem }: CoinDashboardProps) => {
  const [activitiesState, setActivitiesState] = useState<Activity[]>(activities);
  const [showShop, setShowShop] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();
  const { coins, refreshCoins, connectionError, errorMessage } = useCoins();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleRedeem = async (activityId: string) => {
    const activity = activitiesState.find(a => a.id === activityId);

    if (!activity) return;

    if (!activity.isCompleted) {
      toast({
        variant: "destructive",
        title: "Task not completed",
        description: "Coins cannot be redeemed."
      });
      return;
    }

    try {
      // Update coins in the database - make sure we're using the correct API
      const updateResponse = await fetch('/api/user/coins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          coins: activity.coins,
          action: 'add'
        }),
      });

      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        throw new Error(errorData.error || 'Failed to update coins');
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

      // Only use refreshCoins to update the global state
      refreshCoins();

      toast({
        variant: "default",
        title: "Successfully redeemed!",
        description: "Coins have been added to your total."
      });
    } catch (error) {
      console.error('Redeem error:', error);
      toast({
        variant: "destructive",
        title: "Failed to redeem coins",
        description: error instanceof Error ? error.message : "Please try again."
      });
    }
  };

  const handlePurchase = async (option: PurchaseOption) => {
    if (!isMounted) return;

    try {
      setIsProcessing(true);

      // Create order on backend
      const orderResponse = await fetch('/api/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: option.price }),
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        throw new Error(errorData.error || 'Failed to create order');
      }

      const { orderId } = await orderResponse.json();

      const options: RazorpayOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: option.price * 100,
        currency: 'INR',
        name: 'Learning Platform',
        description: `${option.coins} Coins Purchase`,
        order_id: orderId,
        handler: async (response: RazorpayResponse) => {
          try {
            // Send payment info to the backend for verification and processing
            const processResponse = await fetch('/api/process-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
                amount: option.price,
                coinsToAdd: option.coins,
                paymentMethod: 'razorpay'
              }),
            });

            if (!processResponse.ok) {
              const errorData = await processResponse.json();
              throw new Error(errorData.error || 'Failed to process payment');
            }

            // Get the response data
            const resultData = await processResponse.json();

            // Only refresh coins in the global context to update all components
            refreshCoins();

            toast({
              variant: "default",
              title: "Purchase successful!",
              description: `${option.coins} coins added to your wallet.`
            });
          } catch (paymentError) {
            console.error('Payment verification error:', paymentError);
            toast({
              variant: "destructive",
              title: "Payment verification failed",
              description: paymentError instanceof Error ? paymentError.message : "Please contact support if the issue persists."
            });
          }
        },
        prefill: {
          name: 'User Name', // You can get this from your user data
          email: 'user@example.com', // You can get this from your user data
        },
        theme: {
          color: '#F59E0B'
        }
      };

      const razorpayInstance = new ((window as unknown) as RazorpayWindow).Razorpay(options);
      razorpayInstance.open();
    } catch (purchaseError) {
      console.error('Purchase error:', purchaseError);
      toast({
        variant: "destructive",
        title: "Payment failed",
        description: purchaseError instanceof Error ? purchaseError.message : "Please try again."
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isMounted) {
    return null;
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-[90vw] h-[90vh] md:max-w-2xl lg:max-w-3xl xl:max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg md:text-xl">
              <Coins className="w-5 h-5 text-yellow-500" />
              Your Coins
            </DialogTitle>
            <DialogDescription>
              Manage your coins and purchase more to unlock premium features
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 md:space-y-6">
            {connectionError && (
              <div className="p-3 md:p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div>
                  <p className="font-medium text-amber-800">Database Connection Warning</p>
                  <p className="text-sm text-amber-700 mt-1">
                    {errorMessage || "Couldn't connect to the database. Some features may be unavailable."}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between p-3 md:p-4 bg-yellow-50 rounded-lg">
              <div className="text-center">
                <p className="text-sm text-slate-600">Total Coins</p>
                <p className="text-2xl md:text-3xl font-bold text-yellow-600">{coins}</p>
              </div>
              {showShop ? (
                <Button
                  variant="outline"
                  className="flex items-center gap-2 font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 bg-gradient-to-b from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 border-gray-300 text-gray-700 shadow-[0px_2px_0px_0px_rgba(255,255,255,0.4)_inset]"
                  onClick={() => setShowShop(false)}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="flex items-center gap-2 font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 bg-gradient-to-b from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 border-gray-300 text-gray-700 shadow-[0px_2px_0px_0px_rgba(255,255,255,0.4)_inset]"
                  onClick={() => setShowShop(true)}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Shop</span>
                </Button>
              )}
            </div>

            {showShop ? (
              <div className="space-y-4">
                <h3 className="text-base md:text-lg font-semibold">Purchase Coins</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {purchaseOptions.map((option) => (
                    <div key={option.id} className="p-4 border rounded-lg hover:border-yellow-500 transition-colors">
                      <div className="text-center space-y-2">
                        <p className="text-2xl font-bold text-yellow-600">{option.coins}</p>
                        <p className="text-sm text-slate-600">coins</p>
                        <p className="text-lg font-semibold">{option.currency}{option.price}</p>
                        <Button
                          onClick={() => handlePurchase(option)}
                          className="w-full font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 bg-gradient-to-b from-primary to-primary/80 text-primary-foreground shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset]"
                          disabled={isProcessing || connectionError}
                        >
                          {isProcessing ? 'Processing...' : 'Buy Now'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  <h3 className="text-base md:text-lg font-semibold">Earn Coins</h3>
                  <div className="space-y-3 md:space-y-4 max-h-[50vh] overflow-y-auto pr-2">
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
                                className={`font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 ${activity.isCompleted && !activity.isRedeemed
                                  ? 'bg-gradient-to-b from-yellow-500 to-yellow-500/80 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset]'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  }`}
                                disabled={!activity.isCompleted || activity.isRedeemed || connectionError}
                              >
                                {activity.isRedeemed ? 'Redeemed' : 'Redeem'}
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

                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-blue-800">How to earn more coins</h4>
                      <ul className="mt-2 space-y-2 text-sm text-blue-600">
                        <li>• Complete daily challenges and activities</li>
                        <li>• Maintain your learning streak</li>
                        <li>• Participate in quizzes and discussions</li>
                        <li>• Help other students in the community</li>
                        <li>• Watch educational videos and complete lessons</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CoinDashboard; 