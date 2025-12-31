import React from 'react';
import type { Template } from '../../types/trial';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TemplatePreviewProps {
  template: Template;
  templates: Template[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  templates,
  selectedId,
  onSelect,
}) => {
  const currentIndex = templates.findIndex(t => t._id.$oid === selectedId);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newIndex = currentIndex > 0 ? currentIndex - 1 : templates.length - 1;
    onSelect(templates[newIndex]._id.$oid);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newIndex = currentIndex < templates.length - 1 ? currentIndex + 1 : 0;
    onSelect(templates[newIndex]._id.$oid);
  };

  return (
    <div className='relative flex w-full flex-grow flex-col items-center justify-center overflow-hidden py-4'>
      {/* Mobile View: Single Card */}
      <div className='flex w-full max-w-md flex-col items-center px-6 md:hidden'>
        <div className='group relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-gray-900 shadow-2xl'>
          <img
            src={template.images.fullSize}
            alt={template.name}
            className='h-full w-full object-cover'
          />
        </div>
        <div className='mt-4 text-center'>
          <h3 className='text-lg font-semibold text-white'>{template.name}</h3>
          <p className='text-xs capitalize text-gray-400'>
            {template.category} • {template.difficulty}
          </p>
        </div>
      </div>

      {/* Desktop View: 3D-ish Slider */}
      <div className='relative hidden h-full w-full max-w-7xl items-center justify-center px-8 md:flex'>
        {/* Navigation Buttons */}
        <button
          onClick={handlePrev}
          className='absolute left-8 z-30 rounded-full border border-white/10 bg-black/50 p-3 text-white backdrop-blur-md transition-all hover:bg-[hsl(var(--accent))] hover:text-black'
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={handleNext}
          className='absolute right-8 z-30 rounded-full border border-white/10 bg-black/50 p-3 text-white backdrop-blur-md transition-all hover:bg-[hsl(var(--accent))] hover:text-black'
        >
          <ChevronRight size={24} />
        </button>

        <div className='flex h-[60vh] w-full items-center justify-center gap-8 lg:gap-16'>
          {templates.map((t, idx) => {
            // Determine relative position
            let position = 'hidden';
            let zIndex = 0;
            let opacity = 0;
            let scale = 0.8;
            let rotate = 0;
            let grayscale = 1;

            if (idx === currentIndex) {
              position = 'center';
              zIndex = 20;
              opacity = 1;
              scale = 1;
              grayscale = 0;
            } else if (
              idx ===
              (currentIndex - 1 + templates.length) % templates.length
            ) {
              position = 'left';
              zIndex = 10;
              opacity = 0.5;
              scale = 0.85;
              rotate = -5;
              grayscale = 1;
            } else if (idx === (currentIndex + 1) % templates.length) {
              position = 'right';
              zIndex = 10;
              opacity = 0.5;
              scale = 0.85;
              rotate = 5;
              grayscale = 1;
            }

            // If not one of the 3 active ones, don't render or hide deeply
            if (position === 'hidden') return null;

            return (
              <div
                key={t._id.$oid}
                onClick={() => onSelect(t._id.$oid)}
                className={`ease-[cubic-bezier(0.25,0.8,0.25,1)] relative cursor-pointer overflow-hidden rounded-2xl shadow-2xl transition-all duration-500 ${position === 'center' ? 'h-[45vh] w-[45vh] border-2 border-[hsl(var(--accent))] shadow-[0_0_30px_rgba(35,196,177,0.2)]' : 'h-[35vh] w-[35vh] border border-white/10'} `}
                style={{
                  zIndex,
                  opacity,
                  transform: `scale(${scale}) rotateY(${rotate}deg)`,
                  filter: `grayscale(${grayscale})`,
                }}
              >
                <img
                  src={t.images.fullSize}
                  alt={t.name}
                  className='h-full w-full object-cover'
                />
                {/* Overlay for non-active items */}
                {position !== 'center' && (
                  <div className='absolute inset-0 bg-black/40 transition-colors duration-300 hover:bg-transparent' />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TemplatePreview;
