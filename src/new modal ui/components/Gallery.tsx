
import React, { useEffect } from 'react';
import { Template } from '../types';

interface Props {
  templates: Template[];
  onSelect: (template: Template) => void;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
}

const Gallery: React.FC<Props> = ({ templates, onSelect, onLoadMore, isLoadingMore = false }) => {
  
  useEffect(() => {
    if (!onLoadMore) return;

    const handleScroll = () => {
      // Calculate scroll percentage
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      
      const scrollPercentage = (scrollTop + windowHeight) / docHeight;

      // Trigger if 80% down and not currently loading
      if (scrollPercentage > 0.8 && !isLoadingMore) {
        onLoadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onLoadMore, isLoadingMore]);

  return (
    <div className="p-4 md:p-8">
      <div className="masonry-grid gap-3 md:gap-8 space-y-3 md:space-y-8">
        {templates.map((template) => (
          <div 
            key={template.id}
            id={`template-card-${template.id}`} // Unique ID for scroll targeting
            onClick={() => onSelect(template)}
            className="break-inside-avoid relative group cursor-pointer overflow-hidden rounded-xl md:rounded-3xl bg-primaryLight border border-white/5 shadow-xl transition-all duration-500 hover:shadow-accent/10 hover:border-accent/40 hover:-translate-y-2"
          >
            <div className="relative">
              <img 
                src={template.imageUrl} 
                alt={template.name}
                className="w-full h-auto object-cover opacity-90 transition-opacity duration-500 group-hover:opacity-100"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primaryDark/90 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Like Count - Inspiration from user image */}
              <div className="absolute bottom-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white text-[11px] font-bold">
                <span>{Math.floor(Math.random() * 20) + 1}</span>
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
              </div>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
              <span className="inline-block bg-accent/20 text-accent px-2 py-0.5 rounded text-[8px] md:text-[9px] font-black uppercase tracking-widest mb-1 md:mb-2 backdrop-blur-sm border border-accent/20">
                {template.type}
              </span>
              <h3 className="text-white text-sm md:text-lg font-black leading-tight drop-shadow-md">
                {template.name}
              </h3>
            </div>
          </div>
        ))}
      </div>

      {/* Loading Spinner for Infinite Scroll */}
      {isLoadingMore && (
        <div className="flex flex-col items-center justify-center py-12 mt-4 animate-in fade-in slide-in-from-bottom-4">
          <div className="w-8 h-8 border-2 border-white/10 border-t-accent rounded-full animate-spin" />
          <p className="mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-textDim animate-pulse">Loading more designs...</p>
        </div>
      )}
    </div>
  );
};

export default Gallery;
