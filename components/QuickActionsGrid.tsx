import React from 'react';
import QuizComplete from './QuizComplete';
import StreakRewards from './StreakRewards';
import DailyActivity from './DailyActivity';
import { motion } from 'framer-motion';
import { Zap, Book, Award, CheckCircle, Crown } from 'lucide-react';

interface QuickActionsGridProps {
  onRedeemCoins?: (coins: number) => void;
}

const QuickActionsGrid = ({ onRedeemCoins }: QuickActionsGridProps) => {
  const handleRedeemCoins = (coins: number) => {
    if (onRedeemCoins) {
      onRedeemCoins(coins);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="px-2 py-6 rounded-2xl relative">
      {/* Background gradient element */}


      {/* Header section */}
      <div className="relative mb-6 px-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-500" />
          <span>Learning Dashboard</span>
        </h2>
        <p className="text-sm text-slate-500 mt-1">Track your progress and earn rewards</p>
      </div>

      {/* Grid layout - compact 2 column layout */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4 max-w-4xl mx-auto"
        variants={container}
        initial="hidden"
        animate="show"
      >

        {/* Quiz Complete Card */}
        <motion.div variants={item} className="transform transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
          <QuizComplete onRedeem={handleRedeemCoins} />
        </motion.div>

        {/* Streak Rewards Card */}
        <motion.div variants={item} className="transform transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
          <StreakRewards onRedeem={handleRedeemCoins} />
        </motion.div>

        {/* Daily Activity Card */}
        <motion.div variants={item} className="transform transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
          <DailyActivity onRedeem={handleRedeemCoins} />
        </motion.div>

        {/* Achievement Summary Card - spans full width */}
        <motion.div
          variants={item}
          className="relative md:col-span-2 rounded-md font-bold cursor-pointer hover:-translate-y-0.5 transition duration-200 inline-block text-center bg-yellow-500 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset] p-4"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-full">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Keep Going!</h3>
                <p className="text-white/80">Complete tasks to earn more rewards</p>
              </div>
            </div>
            <div className="flex gap-6 flex-wrap justify-center">
              <div className="flex flex-col items-center">
                <span className="text-2xl font-bold">7</span>
                <span className="text-xs text-white/70">Quizzes</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-2xl font-bold">1</span>
                <span className="text-xs text-white/70">Streak Days</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-2xl font-bold">25%</span>
                <span className="text-xs text-white/70">Daily Tasks</span>
              </div>
            </div>
          </div>

          {/* Decorative elements */}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default QuickActionsGrid; 