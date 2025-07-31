import React, { memo } from 'react';


import type { Template } from '../types/template';

interface TemplateCardProps {
  template: Template;
  onSelect: (template: Template) => void;
  onUseTemplate?: (template: Template) => void;
  className?: string;
}

export const TemplateCard: React.FC<TemplateCardProps> = memo(({
  template,
  onSelect,
  onUseTemplate,
  className = '',
}) => {
  const handleCardClick = () => {
    onSelect(template);
  };

  const handleUseTemplate = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUseTemplate?.(template);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement download functionality
    console.log('Download template:', template.id);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement favorite functionality
    console.log('Favorite template:', template.id);
  };

  return (
    <div
      className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] ${className}`}
      onClick={handleCardClick}
      data-testid="template-card"
    >
      {/* Template Image Container - Natural aspect ratio */}
      <div className="relative overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 shadow-lg">
        <img
          src={template.thumbnail}
          alt={template.name}
          className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {/* Action Buttons - Top Right */}
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={handleFavorite}
              className="w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-lg"
              title="Add to favorites"
            >
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
            <button
              onClick={handleDownload}
              className="w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-lg"
              title="Download"
            >
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
          </div>

          {/* Teal Generate Button with Animations */}
          <div className="absolute bottom-6 left-6 right-6">
            <button
              onClick={handleUseTemplate}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 px-6 rounded-xl text-lg transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center justify-center gap-3 transform hover:scale-105 hover:-translate-y-1 group/btn"
            >
              <svg className="w-6 h-6 transition-transform duration-300 group-hover/btn:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span className="relative">
                Generate
                <div className="absolute inset-0 bg-white/20 rounded opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300 animate-pulse"></div>
              </span>
            </button>
          </div>

          {/* Template Title on Hover */}
          <div className="absolute bottom-20 left-6 right-6 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-white font-semibold text-lg line-clamp-2 drop-shadow-lg">
              {template.name}
            </h3>
            <p className="text-white/80 text-sm mt-1">
              {template.category}
            </p>
          </div>
        </div>

        {/* Premium Badge (if applicable) */}
        {template.complexity === 'complex' && (
          <div className="absolute top-4 left-4">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
              PRO
            </div>
          </div>
        )}
      </div>


    </div>
  );
});