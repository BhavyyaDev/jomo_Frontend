import React from 'react';
import { Card } from '../ui/Card';
import type { BrandFormData } from '../../state/atoms';

interface SocialMediaPreviewProps {
  formData: BrandFormData;
}

export const SocialMediaPreview: React.FC<SocialMediaPreviewProps> = ({
  formData,
}) => {
  return (
    <Card>
      <div className='space-y-3 p-4 sm:space-y-4 sm:p-6'>
        <div>
          <h3 className='mb-1 text-lg font-semibold text-foreground sm:text-xl'>
            Social Media Preview
          </h3>
          <p className='text-xs text-muted-foreground sm:text-sm'>
            See how your brand looks on different social media templates
          </p>
        </div>

        {/* 4 Different Layout Variations */}
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          {/* Layout 1: Logo Top Left, Brand Name Bottom Right */}
          <div className='relative aspect-square overflow-hidden rounded-lg shadow-md'>
            <img
              src='https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/891c8a3c-d57d-544f-93fb-d61182482ca3.png'
              alt='Template 1'
              className='absolute inset-0 h-full w-full object-cover'
            />
            <div className='absolute inset-0 flex flex-col p-4 sm:p-6'>
              {/* Logo at top left */}
              {formData.logo && (
                <img
                  src={formData.logo}
                  alt='Logo'
                  className='h-16 w-16 rounded-lg object-cover shadow-lg sm:h-20 sm:w-20'
                />
              )}
              {/* Brand name and tagline at bottom right */}
              <div className='ml-auto mt-auto max-w-[70%] text-right'>
                <h2
                  className='mb-0.5 break-words text-lg font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:mb-1 sm:text-2xl md:text-3xl'
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className='line-clamp-2 break-words text-xs text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] sm:text-sm md:text-base'
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* Layout 2: Logo Top Right, Brand Name Center Bottom */}
          <div className='relative aspect-square overflow-hidden rounded-lg shadow-md'>
            <img
              src='https://dalovinium-templates-bucket.s3.amazonaws.com/51f338aa-7bca-5b40-b921-93e0d90380b3.png'
              alt='Template 2'
              className='absolute inset-0 h-full w-full object-cover'
            />
            <div className='absolute inset-0 flex flex-col p-4 sm:p-6'>
              {/* Logo at top right */}
              <div className='flex justify-end'>
                {formData.logo && (
                  <img
                    src={formData.logo}
                    alt='Logo'
                    className='h-16 w-16 rounded-lg object-cover shadow-lg sm:h-20 sm:w-20'
                  />
                )}
              </div>
              {/* Brand name and tagline at center bottom */}
              <div className='mt-auto px-2 text-center'>
                <h2
                  className='mb-0.5 break-words text-lg font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:mb-1 sm:text-2xl md:text-3xl'
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className='line-clamp-2 break-words text-xs text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] sm:text-sm md:text-base'
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* Layout 3: Logo Center Top, Brand Name Bottom Left */}
          <div className='relative aspect-square overflow-hidden rounded-lg shadow-md'>
            <img
              src='https://dalovinium-templates-bucket.s3.amazonaws.com/43fc4a58-dd76-556a-9cf3-cf92b577fdf0.png'
              alt='Template 3'
              className='absolute inset-0 h-full w-full object-cover'
            />
            <div className='absolute inset-0 flex flex-col p-4 sm:p-6'>
              {/* Logo at center top */}
              <div className='flex justify-center'>
                {formData.logo && (
                  <img
                    src={formData.logo}
                    alt='Logo'
                    className='h-20 w-20 rounded-lg object-cover shadow-lg sm:h-24 sm:w-24'
                  />
                )}
              </div>
              {/* Brand name and tagline at bottom left */}
              <div className='mt-auto max-w-[75%] text-left'>
                <h2
                  className='mb-0.5 break-words text-lg font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:mb-1 sm:text-2xl md:text-3xl'
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className='line-clamp-2 break-words text-xs text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] sm:text-sm md:text-base'
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* Layout 4: Logo Bottom Right, Brand Name Top Center */}
          <div className='relative aspect-square overflow-hidden rounded-lg shadow-md'>
            <img
              src='https://dalovinium-templates-bucket.s3.amazonaws.com/31d409ed-72a3-56ed-bd24-334209b5254c.png'
              alt='Template 4'
              className='absolute inset-0 h-full w-full object-cover'
            />
            <div className='absolute inset-0 flex flex-col p-4 sm:p-6'>
              {/* Brand name and tagline at top center */}
              <div className='mb-auto px-2 text-center'>
                <h2
                  className='mb-0.5 break-words text-lg font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:mb-1 sm:text-2xl md:text-3xl'
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className='line-clamp-2 break-words text-xs text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] sm:text-sm md:text-base'
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
              {/* Logo at bottom right */}
              <div className='flex justify-end'>
                {formData.logo && (
                  <img
                    src={formData.logo}
                    alt='Logo'
                    className='h-20 w-20 rounded-lg object-cover shadow-lg sm:h-24 sm:w-24'
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
