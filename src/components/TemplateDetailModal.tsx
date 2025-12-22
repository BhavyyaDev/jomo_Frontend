import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Card, CardContent } from './ui/Card';
import { Spinner } from './ui/Spinner';
import type { Template } from '../types/template';
import { useTemplateService } from '../hooks/useTemplateService';

interface TemplateDetailModalProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
  onUseTemplate?: (template: Template) => void;
  onTemplateSelect?: (template: Template) => void;
}

export const TemplateDetailModal: React.FC<TemplateDetailModalProps> = ({
  template,
  isOpen,
  onClose,
  onUseTemplate,
  onTemplateSelect,
}) => {
  const [similarTemplates, setSimilarTemplates] = useState<Template[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const templateService = useTemplateService();

  useEffect(() => {
    if (template && isOpen) {
      fetchSimilarTemplates();
    }
  }, [template, isOpen]);

  const fetchSimilarTemplates = async () => {
    if (!template) return;

    setLoadingSimilar(true);
    try {
      const similar = await templateService.getSimilarTemplates(template.id);
      setSimilarTemplates(similar);
    } catch (error) {
      console.error('Error fetching similar templates:', error);
      setSimilarTemplates([]);
    } finally {
      setLoadingSimilar(false);
    }
  };

  const handleUseTemplate = () => {
    if (template) {
      onUseTemplate?.(template);
      onClose();
    }
  };

  const handleSimilarTemplateClick = (similarTemplate: Template) => {
    onTemplateSelect?.(similarTemplate);
  };

  const getComplexityColor = (complexity: Template['complexity']) => {
    switch (complexity) {
      case 'simple':
        return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20';
      case 'complex':
        return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  if (!template) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={template.name} size='xl'>
      <div className='space-y-6'>
        {/* Template Preview */}
        <div className='flex flex-col gap-6 lg:flex-row'>
          <div className='flex-1'>
            <div className='aspect-video overflow-hidden rounded-lg bg-muted'>
              <img
                src={template.previewUrl}
                alt={template.name}
                className='h-full w-full object-cover'
              />
            </div>
          </div>

          <div className='space-y-4 lg:w-80'>
            {/* Template Info */}
            <div>
              <h3 className='mb-2 text-lg font-semibold text-foreground'>
                {template.name}
              </h3>
              <p className='mb-4 text-sm text-muted-foreground'>
                {template.description}
              </p>
            </div>

            {/* Metadata */}
            <div className='space-y-3'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Category:</span>
                <span className='text-sm font-medium text-foreground'>
                  {template.category}
                </span>
              </div>

              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>
                  Aspect Ratio:
                </span>
                <span className='text-sm font-medium text-foreground'>
                  {template.aspectRatio}
                </span>
              </div>

              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>
                  Complexity:
                </span>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${getComplexityColor(template.complexity)}`}
                >
                  {template.complexity}
                </span>
              </div>

              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>
                  Popularity:
                </span>
                <div className='flex items-center gap-1'>
                  <span className='text-sm font-medium text-foreground'>
                    {template.popularity}%
                  </span>
                  <div className='flex items-center'>
                    <svg
                      className='h-4 w-4 fill-current text-yellow-400'
                      viewBox='0 0 20 20'
                    >
                      <path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div>
              <span className='mb-2 block text-sm text-muted-foreground'>
                Tags:
              </span>
              <div className='flex flex-wrap gap-2'>
                {template.tags.map(tag => (
                  <span
                    key={tag}
                    className='rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground'
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <Button onClick={handleUseTemplate} className='w-full' size='lg'>
              Use This Template
            </Button>
          </div>
        </div>

        {/* Similar Templates */}
        <div>
          <h4 className='mb-4 text-lg font-semibold text-foreground'>
            Similar Templates
          </h4>

          {loadingSimilar ? (
            <div className='flex justify-center py-8'>
              <Spinner size='md' />
            </div>
          ) : similarTemplates.length > 0 ? (
            <div className='grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6'>
              {similarTemplates.map(similarTemplate => (
                <Card
                  key={similarTemplate.id}
                  className='cursor-pointer transition-shadow hover:shadow-md'
                  onClick={() => handleSimilarTemplateClick(similarTemplate)}
                >
                  <div className='aspect-square'>
                    <img
                      src={similarTemplate.thumbnail}
                      alt={similarTemplate.name}
                      className='h-full w-full rounded-t-lg object-cover'
                    />
                  </div>
                  <CardContent className='p-3'>
                    <h5 className='truncate text-sm font-medium text-foreground'>
                      {similarTemplate.name}
                    </h5>
                    <p className='mt-1 text-xs text-muted-foreground'>
                      {similarTemplate.category}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className='py-8 text-center text-muted-foreground'>
              No similar templates found
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
