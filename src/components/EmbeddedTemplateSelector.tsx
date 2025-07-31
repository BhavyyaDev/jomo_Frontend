import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { templateService } from '../services/templateService';
import type { Template, TemplateFilters } from '../types/template';

interface EmbeddedTemplateSelectorProps {
  selectedTemplateId: string | null;
  onSelect: (templateId: string) => void;
  profileId: string | null;
}

export const EmbeddedTemplateSelector: React.FC<EmbeddedTemplateSelectorProps> = ({
  selectedTemplateId,
  onSelect,
  profileId
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const categories = templateService.getCategories();
  const businessTypes = templateService.getBusinessTypes().slice(0, 8);
  const colors = templateService.getColors().slice(0, 8);

  const observer = useRef<IntersectionObserver>();
  const lastTemplateElementRef = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMoreTemplates();
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore]);

  useEffect(() => {
    loadTemplates(true);
  }, [searchQuery, selectedCategory, selectedTags]);

  const loadTemplates = async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setPage(1);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      const filters: TemplateFilters = {
        search: searchQuery || undefined,
        category: selectedCategory || undefined,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        sortBy: 'popularity',
        sortOrder: 'desc'
      };

      const currentPage = reset ? 1 : page;
      const response = await templateService.getTemplates(filters, currentPage, 12);
      
      if (reset) {
        setTemplates(response.data);
      } else {
        setTemplates(prev => [...prev, ...response.data]);
      }
      
      setHasMore(response.hasMore);
      if (!reset) {
        setPage(prev => prev + 1);
      }
    } catch (err) {
      setError('Failed to load templates');
      console.error('Error loading templates:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMoreTemplates = () => {
    if (!loadingMore && hasMore) {
      loadTemplates(false);
    }
  };

  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category === selectedCategory ? '' : category);
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleTemplateSelect = (template: Template) => {
    onSelect(template.id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-muted-foreground">Loading templates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        className="text-center py-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto bg-destructive/10 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-destructive"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-3">
          Failed to Load Templates
        </h3>
        <p className="text-muted-foreground mb-6">{error}</p>
        <Button onClick={() => loadTemplates(true)} variant="outline">
          Try Again
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mb-4 shadow-lg"
          whileHover={{ scale: 1.05, rotate: -5 }}
          style={{ boxShadow: '0 0 25px rgba(168, 85, 247, 0.3)' }}
        >
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </motion.div>
        
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
          Choose Your Template
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Select a template design for your poster. The template will be customized with your business profile's colors and branding.
        </p>
      </motion.div>

      {/* Enhanced Search and Filters */}
      <motion.div
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Search Bar with Glow Effect */}
        <div className="relative">
          <motion.div
            className="relative"
            whileFocus={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <Input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-4 py-3 text-base rounded-xl border-2 border-border/50 bg-background/80 backdrop-blur-sm focus:border-accent-medium focus:ring-2 focus:ring-accent-medium/20 transition-all duration-300"
              style={{
                boxShadow: searchQuery ? '0 0 20px rgba(59, 130, 246, 0.2)' : 'none'
              }}
            />
            <motion.svg
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              animate={searchQuery ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </motion.svg>
          </motion.div>
        </div>

        {/* Enhanced Category Filters */}
        <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-border/50">
          <h4 className="text-base font-bold text-foreground mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-accent-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Categories
          </h4>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {categories.map((category, index) => (
              <motion.button
                key={category}
                onClick={() => handleCategoryFilter(category)}
                className={`px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-accent-medium to-accent-dark text-white shadow-lg'
                    : 'bg-muted/80 text-muted-foreground hover:bg-accent-light/50 hover:text-accent-dark hover:shadow-md'
                }`}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{
                  boxShadow: selectedCategory === category 
                    ? '0 0 20px rgba(59, 130, 246, 0.4)' 
                    : 'none'
                }}
              >
                {category}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Enhanced Business Types */}
        <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-border/50">
          <h4 className="text-base font-bold text-foreground mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-2M7 21h2m3-18v18m3-18v18m3-18v18" />
            </svg>
            Business Types
          </h4>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {businessTypes.map((business, index) => {
              const isSelected = selectedTags.includes(business.toLowerCase());
              return (
                <motion.button
                  key={business}
                  onClick={() => handleTagToggle(business.toLowerCase())}
                  className={`px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 ${
                    isSelected
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                      : 'bg-muted/80 text-muted-foreground hover:bg-purple-100 hover:text-purple-700 hover:shadow-md'
                  }`}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  style={{
                    boxShadow: isSelected 
                      ? '0 0 20px rgba(168, 85, 247, 0.4)' 
                      : 'none'
                  }}
                >
                  {business}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Active Filters */}
        <AnimatePresence>
          {(selectedCategory || selectedTags.length > 0 || searchQuery) && (
            <motion.div
              className="flex items-center space-x-2 text-sm"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <span className="text-muted-foreground">Active filters:</span>
              {searchQuery && (
                <span className="px-2 py-1 bg-accent-light text-accent-dark rounded-md">
                  "{searchQuery}"
                </span>
              )}
              {selectedCategory && (
                <span className="px-2 py-1 bg-accent-light text-accent-dark rounded-md">
                  {selectedCategory}
                </span>
              )}
              {selectedTags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-accent-light text-accent-dark rounded-md">
                  {tag}
                </span>
              ))}
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                  setSelectedTags([]);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                Clear all
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <motion.div
          className="text-center py-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-6">
            <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-muted-foreground"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-3">
            No Templates Found
          </h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria.
          </p>
        </motion.div>
      ) : (
        <motion.div
          className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-3 sm:gap-4 space-y-3 sm:space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {templates.map((template, index) => (
            <motion.div
              key={template.id}
              ref={index === templates.length - 1 ? lastTemplateElementRef : undefined}
              className="break-inside-avoid mb-3 sm:mb-4"
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ 
                delay: index * 0.03,
                type: 'spring',
                stiffness: 300,
                damping: 30
              }}
              whileHover={{ y: -5 }}
            >
              <Card
                className={`cursor-pointer transition-all duration-500 hover:shadow-2xl group relative overflow-hidden ${
                  selectedTemplateId === template.id
                    ? 'ring-2 ring-accent-medium border-accent-medium shadow-2xl bg-gradient-to-br from-accent-light/5 to-accent-medium/5'
                    : 'hover:border-accent-light hover:shadow-xl'
                }`}
                onClick={() => handleTemplateSelect(template)}
                style={{
                  boxShadow: selectedTemplateId === template.id 
                    ? '0 0 30px rgba(59, 130, 246, 0.3)' 
                    : undefined
                }}
              >
                <div className="relative group">
                  {/* Template Image */}
                  <div className="aspect-auto overflow-hidden">
                    <motion.img
                      src={template.thumbnail}
                      alt={template.name}
                      className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      whileHover={{ scale: 1.05 }}
                    />
                  </div>

                  {/* Selection Indicator */}
                  <AnimatePresence>
                    {selectedTemplateId === template.id && (
                      <motion.div
                        className="absolute top-3 right-3"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      >
                        <div className="w-8 h-8 bg-accent-medium rounded-full flex items-center justify-center shadow-lg">
                          <svg
                            className="w-5 h-5 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Complexity Badge */}
                  <div className="absolute top-3 left-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium shadow-sm ${
                        template.complexity === 'simple'
                          ? 'bg-green-100 text-green-800'
                          : template.complexity === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {template.complexity}
                    </span>
                  </div>

                  {/* Hover Overlay */}
                  <motion.div
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                  >
                    <motion.div
                      className="text-center text-white"
                      initial={{ y: 20, opacity: 0 }}
                      whileHover={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <h3 className="text-lg font-semibold mb-2">{template.name}</h3>
                      <p className="text-sm opacity-90">{template.category}</p>
                    </motion.div>
                  </motion.div>
                </div>

                {/* Template Info */}
                <div className="p-4">
                  <h4 className="text-base font-semibold text-foreground mb-2">
                    {template.name}
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {template.description}
                  </p>
                  
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {template.tags.slice(0, 3).map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-muted text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                    {template.tags.length > 3 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-muted text-muted-foreground">
                        +{template.tags.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Aspect Ratio and Popularity */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{template.aspectRatio}</span>
                    <div className="flex items-center space-x-1">
                      <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span>{template.popularity}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Loading More Indicator */}
      <AnimatePresence>
        {loadingMore && (
          <motion.div
            className="flex justify-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Spinner size="md" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* End of Results */}
      {!hasMore && templates.length > 0 && (
        <motion.div
          className="text-center py-8 text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-sm">You've seen all templates</p>
        </motion.div>
      )}
    </div>
  );
};