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
    <div className='mx-auto max-w-2xl text-center'>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className='mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 lg:h-24 lg:w-24'>
          <Sparkles className='h-10 w-10 text-primary-foreground lg:h-12 lg:w-12' />
        </div>
        <h1 className='mb-4 text-3xl font-bold sm:text-4xl'>
          Create Your Brand Profile
        </h1>
        <p className='mb-8 text-base text-muted-foreground sm:text-lg'>
          Let's build your brand identity in just 12 simple steps. We'll guide
          you through everything you need.
        </p>
      </motion.div>

      <div className='mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <Card className='h-full'>
            <CardContent className='pt-6 text-center'>
              <Zap className='mx-auto mb-3 h-8 w-8 text-primary' />
              <h3 className='mb-2 font-semibold'>AI-Powered</h3>
              <p className='text-sm text-muted-foreground'>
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
          <Card className='h-full'>
            <CardContent className='pt-6 text-center'>
              <Save className='mx-auto mb-3 h-8 w-8 text-primary' />
              <h3 className='mb-2 font-semibold'>Auto-Saved</h3>
              <p className='text-sm text-muted-foreground'>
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
          <Card className='h-full'>
            <CardContent className='pt-6 text-center'>
              <Clock className='mx-auto mb-3 h-8 w-8 text-primary' />
              <h3 className='mb-2 font-semibold'>Quick Setup</h3>
              <p className='text-sm text-muted-foreground'>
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
        className='flex flex-col justify-center gap-3 sm:flex-row'
      >
        {onCancel && (
          <Button
            size='lg'
            variant='outline'
            onClick={onCancel}
            className='min-w-[200px]'
          >
            Back to Brands
          </Button>
        )}
        <Button
          size='lg'
          onClick={onNext}
          icon={<ArrowRight className='h-5 w-5' />}
          className='min-w-[200px]'
        >
          Let's Get Started
        </Button>
      </motion.div>
    </div>
  );
};

export { Step0_Welcome };
