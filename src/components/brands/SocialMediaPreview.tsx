import React from 'react';
import { Card } from '../ui/Card';
import type { BrandFormData } from '../../state/atoms';

interface SocialMediaPreviewProps {
  formData: BrandFormData;
}

export const SocialMediaPreview: React.FC<SocialMediaPreviewProps> = ({ formData }) => {
  return (
    <Card>
      <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
        <div>
          <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-1">Social Media Preview</h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            See how your brand looks on different social media templates
          </p>
        </div>
        
        {/* 4 Different Layout Variations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Layout 1: Logo Top Left, Brand Name Bottom Right */}
          <div className="aspect-square rounded-lg relative overflow-hidden shadow-md">
            <img
              src="https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/891c8a3c-d57d-544f-93fb-d61182482ca3.png"
              alt="Template 1"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 p-4 sm:p-6 flex flex-col">
              {/* Logo at top left */}
              {formData.logo && (
                <img
                  src={formData.logo}
                  alt="Logo"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover shadow-lg"
                />
              )}
              {/* Brand name and tagline at bottom right */}
              <div className="mt-auto ml-auto text-right max-w-[70%]">
                <h2
                  className="text-lg sm:text-2xl md:text-3xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-0.5 sm:mb-1 break-words"
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className="text-xs sm:text-sm md:text-base text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] break-words line-clamp-2"
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* Layout 2: Logo Top Right, Brand Name Center Bottom */}
          <div className="aspect-square rounded-lg relative overflow-hidden shadow-md">
            <img
              src="https://dalovinium-templates-bucket.s3.amazonaws.com/51f338aa-7bca-5b40-b921-93e0d90380b3.png"
              alt="Template 2"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 p-4 sm:p-6 flex flex-col">
              {/* Logo at top right */}
              <div className="flex justify-end">
                {formData.logo && (
                  <img
                    src={formData.logo}
                    alt="Logo"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover shadow-lg"
                  />
                )}
              </div>
              {/* Brand name and tagline at center bottom */}
              <div className="mt-auto text-center px-2">
                <h2
                  className="text-lg sm:text-2xl md:text-3xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-0.5 sm:mb-1 break-words"
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className="text-xs sm:text-sm md:text-base text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] break-words line-clamp-2"
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* Layout 3: Logo Center Top, Brand Name Bottom Left */}
          <div className="aspect-square rounded-lg relative overflow-hidden shadow-md">
            <img
              src="https://dalovinium-templates-bucket.s3.amazonaws.com/43fc4a58-dd76-556a-9cf3-cf92b577fdf0.png"
              alt="Template 3"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 p-4 sm:p-6 flex flex-col">
              {/* Logo at center top */}
              <div className="flex justify-center">
                {formData.logo && (
                  <img
                    src={formData.logo}
                    alt="Logo"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover shadow-lg"
                  />
                )}
              </div>
              {/* Brand name and tagline at bottom left */}
              <div className="mt-auto text-left max-w-[75%]">
                <h2
                  className="text-lg sm:text-2xl md:text-3xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-0.5 sm:mb-1 break-words"
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className="text-xs sm:text-sm md:text-base text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] break-words line-clamp-2"
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* Layout 4: Logo Bottom Right, Brand Name Top Center */}
          <div className="aspect-square rounded-lg relative overflow-hidden shadow-md">
            <img
              src="https://dalovinium-templates-bucket.s3.amazonaws.com/31d409ed-72a3-56ed-bd24-334209b5254c.png"
              alt="Template 4"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 p-4 sm:p-6 flex flex-col">
              {/* Brand name and tagline at top center */}
              <div className="text-center mb-auto px-2">
                <h2
                  className="text-lg sm:text-2xl md:text-3xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-0.5 sm:mb-1 break-words"
                  style={{ fontFamily: formData.typography.primary }}
                >
                  {formData.businessName}
                </h2>
                <p
                  className="text-xs sm:text-sm md:text-base text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] break-words line-clamp-2"
                  style={{ fontFamily: formData.typography.secondary }}
                >
                  {formData.tagline}
                </p>
              </div>
              {/* Logo at bottom right */}
              <div className="flex justify-end">
                {formData.logo && (
                  <img
                    src={formData.logo}
                    alt="Logo"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover shadow-lg"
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
