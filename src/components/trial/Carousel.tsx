import React, { useRef, useEffect } from 'react';
import type { Template } from '../../types/trial';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface CarouselProps {
  templates: Template[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const Carousel: React.FC<CarouselProps> = ({
  templates,
  selectedId,
  onSelect,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll active element into view smoothly when selected
  useEffect(() => {
    if (scrollRef.current) {
      const selectedEl = document.getElementById(`thumb-${selectedId}`);
      if (selectedEl) {
        const container = scrollRef.current;
        const scrollLeft =
          selectedEl.offsetLeft -
          container.clientWidth / 2 +
          selectedEl.clientWidth / 2;
        container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
      }
    }
  }, [selectedId]);

  return (
    <div className='mx-auto mb-6 mt-2 w-full max-w-md flex-shrink-0 md:hidden'>
      <div className='mb-2 flex items-center justify-between px-6 text-[10px] font-semibold uppercase tracking-widest text-gray-500'>
        <span className='flex items-center gap-1'>
          <ChevronLeft size={10} /> Swipe for more
        </span>
        <span className='flex items-center gap-1'>
          Swipe for more <ChevronRight size={10} />
        </span>
      </div>

      <div
        ref={scrollRef}
        className='no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4'
        style={{ scrollBehavior: 'smooth' }}
      >
        {templates.map(template => {
          const isSelected = template._id.$oid === selectedId;
          return (
            <button
              key={template._id.$oid}
              id={`thumb-${template._id.$oid}`}
              onClick={() => onSelect(template._id.$oid)}
              className={`relative h-20 w-20 flex-shrink-0 snap-center overflow-hidden rounded-lg transition-all duration-300 ${
                isSelected
                  ? 'z-10 scale-110 shadow-[0_0_15px_hsl(var(--accent)/0.3)] ring-2 ring-[hsl(var(--accent))]'
                  : 'scale-95 opacity-60 grayscale hover:opacity-100 hover:grayscale-0'
              } `}
            >
              <img
                src={template.images.thumbnail}
                alt={template.name}
                className='h-full w-full object-cover'
              />
              {isSelected && (
                <div className='pointer-events-none absolute inset-0 bg-[hsl(var(--accent)/0.1)]' />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Carousel;
