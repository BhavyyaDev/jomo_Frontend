import React from 'react';
import { ArrowRight, Check } from 'lucide-react';

interface ActionAreaProps {
  onContinue: () => void;
}

const ActionArea: React.FC<ActionAreaProps> = ({ onContinue }) => {
  return (
    <div className='mx-auto flex w-full max-w-md flex-col gap-4 px-6 pb-8'>
      <button
        onClick={onContinue}
        className='group relative w-full overflow-hidden rounded-xl bg-[hsl(var(--accent))] py-4 text-lg font-bold text-black shadow-[0_4px_20px_rgba(35,196,177,0.3)] transition-all duration-300 hover:shadow-[0_4px_30px_rgba(35,196,177,0.5)] active:scale-[0.98]'
      >
        <span className='relative z-10 flex items-center justify-center gap-2'>
          Continue with This Template
          <ArrowRight className='h-5 w-5 transition-transform duration-300 group-hover:translate-x-1' />
        </span>
      </button>

      <div className='flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-medium text-gray-400 md:text-xs'>
        <span className='flex items-center gap-1'>
          <div className='rounded-full bg-[hsl(var(--accent))/10] p-0.5'>
            <Check size={10} className='text-[hsl(var(--accent))]' />
          </div>
          No signup required
        </span>
        <span className='flex items-center gap-1'>
          <div className='rounded-full bg-[hsl(var(--accent))/10] p-0.5'>
            <Check size={10} className='text-[hsl(var(--accent))]' />
          </div>
          3 easy steps
        </span>
        <span className='flex items-center gap-1'>
          <div className='rounded-full bg-[hsl(var(--accent))/10] p-0.5'>
            <Check size={10} className='text-[hsl(var(--accent))]' />
          </div>
          Get 4 variations
        </span>
      </div>
    </div>
  );
};

export default ActionArea;
