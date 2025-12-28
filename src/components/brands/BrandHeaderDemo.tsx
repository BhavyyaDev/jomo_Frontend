import React, { useState } from 'react';
import { RecoilRoot } from 'recoil';
import BrandHeader from './BrandHeader';

/**
 * Demo component showing BrandHeader usage
 * This demonstrates the component with different subscription states
 */
const BrandHeaderDemo: React.FC = () => {
  const [usedSlots, setUsedSlots] = useState(2);
  const maxSlots = 5;

  const subscription = {
    name: 'Pro Plan',
    usedSlots,
    maxSlots,
  };

  const handleCreateNew = () => {
    if (usedSlots < maxSlots) {
      setUsedSlots(prev => prev + 1);
      alert('Creating new brand...');
    }
  };

  const handleReset = () => {
    setUsedSlots(0);
  };

  return (
    <RecoilRoot>
      <div className='min-h-screen bg-background p-8'>
        <div className='mx-auto max-w-7xl'>
          <div className='mb-8'>
            <h2 className='mb-4 text-2xl font-bold text-foreground'>
              BrandHeader Component Demo
            </h2>
            <p className='mb-4 text-muted-foreground'>
              This component displays subscription information and allows
              creating new brands.
            </p>
            <button
              onClick={handleReset}
              className='rounded-lg bg-secondary px-4 py-2 text-secondary-foreground hover:bg-secondary/80'
            >
              Reset Slots
            </button>
          </div>

          <BrandHeader
            subscription={subscription}
            onCreateNew={handleCreateNew}
          />

          <div className='mt-8 rounded-lg border border-border bg-card p-4'>
            <h3 className='mb-2 text-lg font-semibold text-foreground'>
              Component Features:
            </h3>
            <ul className='list-inside list-disc space-y-2 text-muted-foreground'>
              <li>Displays subscription plan name with crown icon</li>
              <li>Shows used slots vs maximum slots</li>
              <li>Responsive design (mobile, tablet, desktop)</li>
              <li>Theme-aware styling (light/dark mode)</li>
              <li>Disabled state when limit is reached</li>
              <li>Accessible with ARIA labels</li>
            </ul>
          </div>

          <div className='mt-4 rounded-lg border border-border bg-card p-4'>
            <h3 className='mb-2 text-lg font-semibold text-foreground'>
              Current State:
            </h3>
            <pre className='text-sm text-muted-foreground'>
              {JSON.stringify(subscription, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </RecoilRoot>
  );
};

export default BrandHeaderDemo;
