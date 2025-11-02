import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Zap, Save, Clock, ArrowRight } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Card, CardContent } from '../../ui/Card';

interface Step0_WelcomeProps {
  onNext: () => void;
  onCancel?: () => void;
}

const Step0_Welcome: React.FC<Step0_WelcomeProps> = ({ onNext, onCancel }) => {
  return (
    <div className="text-center max-w-2xl mx-auto">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-20 h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-primary to-primary/60 rounded-full mx-auto mb-6 flex items-center justify-center">
          <Sparkles className="w-10 h-10 lg:w-12 lg:h-12 text-primary-foreground" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Create Your Brand Profile</h1>
        <p className="text-base sm:text-lg text-muted-foreground mb-8">
          Let's build your brand identity in just 12 simple steps. 
          We'll guide you through everything you need.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <Card className="h-full">
            <CardContent className="pt-6 text-center">
              <Zap className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">AI-Powered</h3>
              <p className="text-sm text-muted-foreground">
                Get smart suggestions for names, colors, and more
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Card className="h-full">
            <CardContent className="pt-6 text-center">
              <Save className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Auto-Saved</h3>
              <p className="text-sm text-muted-foreground">
                Your progress is saved automatically
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <Card className="h-full">
            <CardContent className="pt-6 text-center">
              <Clock className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Quick Setup</h3>
              <p className="text-sm text-muted-foreground">
                Complete in under 5 minutes
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="flex flex-col sm:flex-row gap-3 justify-center"
      >
        {onCancel && (
          <Button 
            size="lg" 
            variant="outline"
            onClick={onCancel}
            className="min-w-[200px]"
          >
            Back to Brands
          </Button>
        )}
        <Button 
          size="lg" 
          onClick={onNext} 
          icon={<ArrowRight className="w-5 h-5" />}
          className="min-w-[200px]"
        >
          Let's Get Started
        </Button>
      </motion.div>
    </div>
  );
};

export { Step0_Welcome };
