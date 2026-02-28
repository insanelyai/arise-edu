import React from 'react';
import { Card } from '@/components/ui/card';
import { Crown, Zap, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FreemiumFeature = () => {
  const premiumFeatures = [
    'Unlimited AI-generated content',
    'Advanced analytics dashboard',
    'Priority support',
    'Custom learning paths',
    'Offline access',
  ];

  return (
    <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-purple-500" />
          <h3 className="font-medium text-slate-800">Premium Features</h3>
        </div>
        <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
          Try Premium
        </span>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          {premiumFeatures.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-500" />
              <span className="text-sm text-slate-600">{feature}</span>
            </div>
          ))}
        </div>

        <div className="pt-4">
          <Button
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white p-1 h-auto min-h-[40px] mt-[19px]"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>Upgrade to Premium</span>
            </div>
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default FreemiumFeature; 