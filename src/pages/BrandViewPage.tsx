import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import {
  Card,
  CardContent,
  Button,
  BrandViewSkeleton,
  Mascot,
} from '../components/ui';
import { useProfileService } from '../hooks/useProfileService';
import { brandService } from '../services/brandService';
import { SocialMediaPreview } from '../components/brands/SocialMediaPreview';
import { ArrowLeft, Edit, Zap } from 'lucide-react';
import type { BusinessProfile } from '../state/atoms';
import { clearDraft } from '../utils/brandDraft';

export const BrandViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const profileService = useProfileService();
  const [brand, setBrand] = useState<BusinessProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadBrand(id);
    }
  }, [id]);

  const loadBrand = async (brandId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedBrand = await profileService.getProfile(brandId);
      setBrand(fetchedBrand);
    } catch (err) {
      console.error('Failed to load brand:', err);
      setError('Brand not found');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    // Clear any existing drafts when navigating back
    clearDraft();
    navigate('/brands');
  };

  const handleEdit = () => {
    if (id) {
      navigate(`/brands/${id}/edit`);
    }
  };

  const handleGenerate = () => {
    navigate('/templates');
  };

  if (isLoading) {
    return (
      <Layout showBreadcrumbs={false} noPadding>
        <BrandViewSkeleton />
      </Layout>
    );
  }

  if (error || !brand) {
    return (
      <Layout showBreadcrumbs={false} noPadding>
        <div className='mx-auto max-w-5xl px-4 py-8 lg:px-8'>
          <Card className='py-12 text-center'>
            <CardContent>
              <div className='flex flex-col items-center space-y-4'>
                <Mascot size='lg' animate={false} />
                <h2 className='mb-2 text-xl font-semibold text-foreground'>
                  Brand Not Found
                </h2>
                <p className='mb-6 text-muted-foreground'>
                  The brand you're looking for doesn't exist or has been
                  deleted.
                </p>
                <Button
                  onClick={handleBack}
                  icon={<ArrowLeft className='h-4 w-4' />}
                >
                  Back to Brands
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showBreadcrumbs={false} noPadding>
      <div className='mx-auto max-w-5xl px-4 py-8 pb-24 lg:px-8 lg:pb-8'>
        {/* Header Actions */}
        <div className='mb-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center'>
          <Button
            variant='outline'
            onClick={handleBack}
            icon={<ArrowLeft className='h-4 w-4' />}
            className='w-full sm:w-auto'
          >
            Back to Brands
          </Button>
          <div className='flex gap-2'>
            <Button
              variant='outline'
              onClick={handleEdit}
              icon={<Edit className='h-4 w-4' />}
              className='flex-1 sm:flex-none'
            >
              Edit Brand
            </Button>
            <Button
              onClick={handleGenerate}
              icon={<Zap className='h-4 w-4' />}
              className='flex-1 sm:flex-none'
            >
              Generate Poster
            </Button>
          </div>
        </div>

        {/* Brand Kit Preview */}
        <Card className='mb-6 border-2 border-primary/20 shadow-lg'>
          <div className='space-y-6 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 p-4 sm:space-y-8 sm:p-6 md:p-8'>
            {/* Enhanced Header */}
            <div className='border-b-2 border-primary/20 pb-6 text-center'>
              <div className='mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10'>
                <svg
                  className='h-8 w-8 text-primary'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01'
                  />
                </svg>
              </div>
              <h2 className='mb-2 text-3xl font-bold text-foreground sm:text-4xl'>
                Your Brand Kit
              </h2>
              <p className='mx-auto max-w-2xl text-base text-muted-foreground sm:text-lg'>
                Complete brand profile overview - ready to use for poster
                generation
              </p>
            </div>

            {/* Logo & Basic Info */}
            <div className='space-y-4'>
              <div className='flex flex-col items-start gap-4 sm:flex-row sm:gap-6'>
                {brand.logo && (
                  <img
                    src={brand.logo}
                    alt={`${brand.name} logo`}
                    className='h-24 w-24 flex-shrink-0 rounded-lg border-2 border-border object-cover sm:h-32 sm:w-32'
                  />
                )}
                <div className='w-full min-w-0 flex-1'>
                  <h3 className='mb-2 break-words text-2xl font-bold text-foreground sm:text-3xl'>
                    {brand.name}
                  </h3>
                  <p className='mb-3 break-words text-lg text-muted-foreground sm:text-xl'>
                    {brand.tagline}
                  </p>
                  <p className='break-words text-sm leading-relaxed text-muted-foreground sm:text-base'>
                    {brand.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Color Palette */}
            <div className='border-t border-border pt-6 sm:pt-8'>
              <div className='mb-4 flex items-center gap-2 sm:mb-6'>
                <svg
                  className='h-5 w-5 text-primary sm:h-6 sm:w-6'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01'
                  />
                </svg>
                <h3 className='text-lg font-semibold text-foreground sm:text-xl'>
                  Color Palette
                </h3>
              </div>
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6'>
                <div className='space-y-3'>
                  <div
                    className='h-24 w-full rounded-lg border-2 border-border shadow-sm sm:h-32'
                    style={{ backgroundColor: brand.colorPalette.primary }}
                  />
                  <div>
                    <p className='mb-1 text-sm font-semibold text-foreground'>
                      Primary
                    </p>
                    <p className='font-mono text-sm text-muted-foreground'>
                      {brand.colorPalette.primary}
                    </p>
                  </div>
                </div>
                <div className='space-y-3'>
                  <div
                    className='h-24 w-full rounded-lg border-2 border-border shadow-sm sm:h-32'
                    style={{ backgroundColor: brand.colorPalette.secondary }}
                  />
                  <div>
                    <p className='mb-1 text-sm font-semibold text-foreground'>
                      Secondary
                    </p>
                    <p className='font-mono text-sm text-muted-foreground'>
                      {brand.colorPalette.secondary}
                    </p>
                  </div>
                </div>
                <div className='space-y-3'>
                  <div
                    className='h-24 w-full rounded-lg border-2 border-border shadow-sm sm:h-32'
                    style={{ backgroundColor: brand.colorPalette.accent }}
                  />
                  <div>
                    <p className='mb-1 text-sm font-semibold text-foreground'>
                      Accent
                    </p>
                    <p className='font-mono text-sm text-muted-foreground'>
                      {brand.colorPalette.accent}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Typography */}
            <div className='border-t border-border pt-6 sm:pt-8'>
              <div className='mb-4 flex items-center gap-2 sm:mb-6'>
                <svg
                  className='h-5 w-5 text-primary sm:h-6 sm:w-6'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129'
                  />
                </svg>
                <h3 className='text-lg font-semibold text-foreground sm:text-xl'>
                  Typography
                </h3>
              </div>

              {/* Typography Card - Similar to font selection */}
              <div className='rounded-lg border-2 border-primary bg-muted/30 p-4 sm:p-6'>
                <div className='space-y-4'>
                  <div className='text-center sm:text-left'>
                    <p className='mb-2 text-xs text-muted-foreground sm:text-sm'>
                      Selected Font Pair
                    </p>
                    <h4
                      style={{ fontFamily: brand.typography.primary }}
                      className='mb-2 text-2xl font-bold text-foreground sm:text-3xl md:text-4xl'
                    >
                      {brand.name}
                    </h4>
                    <p
                      style={{ fontFamily: brand.typography.secondary }}
                      className='text-sm text-muted-foreground sm:text-base'
                    >
                      {brand.tagline}
                    </p>
                  </div>

                  <div className='grid grid-cols-1 gap-3 border-t border-border pt-4 text-xs sm:grid-cols-2 sm:text-sm'>
                    <div>
                      <p className='mb-1 text-muted-foreground'>
                        Heading: {brand.typography.primary}
                      </p>
                    </div>
                    <div>
                      <p className='mb-1 text-muted-foreground'>
                        Body: {brand.typography.secondary}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Products & Services */}
            <div className='border-t border-border pt-6 sm:pt-8'>
              <div className='mb-4 flex items-center gap-2 sm:mb-6'>
                <svg
                  className='h-5 w-5 text-primary sm:h-6 sm:w-6'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4'
                  />
                </svg>
                <h3 className='text-lg font-semibold text-foreground sm:text-xl'>
                  Products & Services
                </h3>
              </div>
              <div className='flex flex-wrap gap-2 sm:gap-3'>
                {brand.products.map((product, index) => (
                  <span
                    key={index}
                    className='inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-sm text-primary sm:px-4 sm:py-2 sm:text-base'
                  >
                    {product}
                  </span>
                ))}
              </div>
            </div>

            {/* Address */}
            {brand.address && (
              <div className='border-t border-border pt-6 sm:pt-8'>
                <div className='mb-4 flex items-center gap-2 sm:mb-6'>
                  <svg
                    className='h-5 w-5 text-primary sm:h-6 sm:w-6'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
                    />
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
                    />
                  </svg>
                  <h3 className='text-lg font-semibold text-foreground sm:text-xl'>
                    Business Address
                  </h3>
                </div>
                <div className='space-y-1 text-sm text-muted-foreground sm:text-base'>
                  <p>{brand.address.street}</p>
                  <p>
                    {brand.address.city}, {brand.address.state}{' '}
                    {brand.address.zipCode}
                  </p>
                  <p>{brand.address.country}</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Social Media Preview */}
        <SocialMediaPreview
          formData={brandService.convertFromProfileFormat(brand)}
        />
      </div>
    </Layout>
  );
};
