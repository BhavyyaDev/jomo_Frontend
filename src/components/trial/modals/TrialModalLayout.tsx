import React from 'react';

interface TrialModalLayoutProps {
  jobStatus: 'processing' | 'pending' | 'completed' | 'failed';
  jobData: any;
  leftSection: React.ReactNode;
  rightSection: React.ReactNode;
}

/**
 * Shared layout component for trial modals
 * Provides two-section layout: left (image/animation) and right (content)
 * Responsive: side-by-side on desktop, overlay on mobile
 */
export const TrialModalLayout: React.FC<TrialModalLayoutProps> = ({
  jobStatus,
  // jobData, // Not used - passed to child sections
  leftSection,
  rightSection,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-primaryDark font-['Plus_Jakarta_Sans'] text-white duration-500 animate-in fade-in md:flex-row">
      {/* --- LEFT SECTION: VISUALIZER / HERO SECTION --- */}
      <div
        className={`group absolute relative inset-0 z-0 h-full w-full overflow-hidden transition-all duration-700 md:h-full md:w-[40%] md:border-r md:border-white/5`}
      >
        {/* Background Base */}
        <div className='absolute inset-0 bg-[#0f1716]' />

        {/* Ambient Glow */}
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_#1a2423_0%,_#050a09_100%)] opacity-50' />

        {/* Content Container */}
        <div className='relative z-10 flex h-full w-full items-center justify-center p-0'>
          {leftSection}
        </div>
      </div>

      {/* --- RIGHT SECTION: CONTROLS SECTION --- */}
      <div
        className={`absolute bottom-0 z-20 flex w-full flex-col transition-all duration-500 md:relative md:h-full md:w-[60%] md:justify-start md:bg-gradient-to-br md:from-[#131d1c] md:to-[#0a100f] ${
          jobStatus === 'processing'
            ? 'pointer-events-auto h-auto md:h-full'
            : 'pointer-events-none h-auto bg-transparent md:pointer-events-auto'
        }`}
      >
        {rightSection}
      </div>
    </div>
  );
};
