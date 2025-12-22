import React from 'react';
import { Mascot } from './Mascot';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      data-testid='spinner'
      role='status'
      aria-label='Loading'
      className={className}
    >
      <Mascot size={size} animate={true} />
      <span className='sr-only'>Loading...</span>
    </div>
  );
};

export { Spinner };
