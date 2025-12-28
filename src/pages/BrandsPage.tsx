import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import {
  Card,
  CardContent,
  Button,
  BrandGridSkeleton,
  Mascot,
} from '../components/ui';
import { useProfileService } from '../hooks/useProfileService';
import { Plus, Edit, Eye, Crown } from 'lucide-react';
import type { BusinessProfile } from '../state/atoms';
import { toast } from 'react-hot-toast';
import { useRecoilState, useRecoilValue } from 'recoil';
import { activeProfileIdState, userProfileDataState } from '../state/atoms';

export const BrandsPage: React.FC = () => {
  const navigate = useNavigate();
  const profileService = useProfileService();
  const [brands, setBrands] = useState<BusinessProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeProfileID, setActiveProfileID] =
    useRecoilState(activeProfileIdState);
  const userProfileData = useRecoilValue(userProfileDataState);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    setIsLoading(true);
    try {
      const fetchedBrands = await profileService.getProfiles();
      setBrands(fetchedBrands);

      // Note: The brand count in userProfileData will be updated by Layout.tsx
      // when it fetches the profile data. We don't need to manually update it here.
    } catch (error) {
      console.error('Failed to load brands:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNew = () => {
    // Check if user has reached brand limit
    if (userProfileData) {
      const { brands: brandsInfo, plan } = userProfileData;
      if (brandsInfo.count >= plan.brands_limit) {
        toast.error(
          `You've reached your plan limit of ${plan.brands_limit} brand${plan.brands_limit > 1 ? 's' : ''}. Upgrade to create more!`
        );
        navigate('/subscription?tab=plans');
        return;
      }
    }
    navigate('/brands/new');
  };

  const handleViewBrand = (brandId: string) => {
    navigate(`/brands/${brandId}`);
  };

  const handleEditBrand = (brandId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/brands/${brandId}/edit`);
  };

  const handleActivateBrand = (brandId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (brandId === activeProfileID?.id) {
      toast.error('This brand is already active');
      return;
    }
    const brand = brands.find(b => b.id === brandId);
    if (brand) {
      setActiveProfileID({ id: brandId, name: brand.name });
      toast.success('Brand activated successfully');
    }
  };

  const activeBrand = brands.find(brand => brand.id === activeProfileID?.id);

  // Sort brands to show active brand first
  const sortedBrands = [...brands].sort((a, b) => {
    if (a.id === activeProfileID?.id) return -1;
    if (b.id === activeProfileID?.id) return 1;
    return 0;
  });

  if (isLoading) {
    return (
      <Layout showBreadcrumbs={false} noPadding>
        <BrandGridSkeleton count={6} showActiveCard={!!activeProfileID} />
      </Layout>
    );
  }

  return (
    <Layout showBreadcrumbs={false} noPadding>
      <div className='mx-auto max-w-7xl px-3 py-6 pb-20 md:px-4 md:py-8 lg:px-8'>
        {/* Header */}
        <div className='mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between md:mb-8 md:gap-4'>
          <div className='flex-1'>
            <h1 className='text-2xl font-bold text-foreground md:text-3xl'>
              My Brands
            </h1>
            <p className='mt-1 text-sm text-muted-foreground md:text-base'>
              Manage your brand profiles and create new ones
            </p>
            {/* Brand Limit Display */}
            {userProfileData && (
              <div className='mt-2 flex items-center gap-2'>
                <div className='inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary md:text-sm'>
                  <Crown className='h-3 w-3 md:h-4 md:w-4' />
                  <span>
                    {userProfileData.brands.count}/
                    {userProfileData.plan.brands_limit} Brands
                  </span>
                </div>
                <span className='hidden text-xs text-muted-foreground sm:inline'>
                  {userProfileData.plan.name} Plan
                </span>
              </div>
            )}
          </div>
          <Button
            onClick={handleCreateNew}
            icon={<Plus className='h-4 w-4' />}
            size='lg'
            className='w-full sm:w-auto'
          >
            Create New Brand
          </Button>
        </div>

        {/* Active Brand Display */}
        {activeBrand && (
          <Card className='mb-4 border-2 border-primary bg-primary/5 md:mb-6'>
            <CardContent className='py-3 md:py-4'>
              <div className='flex items-center gap-3 md:gap-4'>
                <div className='relative'>
                  {activeBrand.logo ? (
                    <img
                      src={activeBrand.logo}
                      alt={`${activeBrand.name} logo`}
                      className='h-12 w-12 rounded-lg border-2 border-primary object-cover shadow-lg md:h-16 md:w-16'
                    />
                  ) : (
                    <div
                      className='flex h-12 w-12 items-center justify-center rounded-lg border-2 border-primary text-xl font-bold text-white shadow-lg md:h-16 md:w-16 md:text-2xl'
                      style={{
                        backgroundColor: activeBrand.colorPalette.primary,
                      }}
                    >
                      {activeBrand.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className='absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full bg-primary md:h-4 md:w-4' />
                </div>
                <div className='min-w-0 flex-1'>
                  <div className='mb-1 flex items-center gap-2'>
                    <span className='text-[10px] font-semibold uppercase tracking-wide text-primary md:text-xs'>
                      Current Active Profile
                    </span>
                  </div>
                  <h3 className='truncate text-base font-bold text-foreground md:text-lg'>
                    {activeBrand.name}
                  </h3>
                  <p className='truncate text-xs text-muted-foreground md:text-sm'>
                    {activeBrand.tagline}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {brands.length === 0 ? (
          <Card className='py-12 text-center'>
            <CardContent>
              <div className='mx-auto max-w-md'>
                <div className='mb-6 flex justify-center'>
                  <Mascot size='xl' animate={false} />
                </div>
                <h2 className='mb-2 text-xl font-semibold text-foreground'>
                  No brands yet
                </h2>
                <p className='mb-6 text-muted-foreground'>
                  Get started by creating your first brand profile. It only
                  takes a few minutes!
                </p>
                <Button
                  onClick={handleCreateNew}
                  icon={<Plus className='h-4 w-4' />}
                  size='lg'
                >
                  Create Your First Brand
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Brand Grid - 2 columns on mobile */
          <div className='grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3'>
            {sortedBrands.map(brand => (
              <Card
                key={brand.id}
                className={`group relative cursor-pointer transition-all hover:shadow-lg ${
                  brand.id === activeProfileID?.id
                    ? 'shadow-xl shadow-primary/20 ring-2 ring-primary'
                    : ''
                }`}
                onClick={() => handleViewBrand(brand.id)}
              >
                <CardContent className='px-2 pb-3 pt-3 md:px-6 md:pb-6 md:pt-6'>
                  {/* Active Badge */}
                  {brand.id === activeProfileID?.id && (
                    <div className='absolute right-1.5 top-1.5 flex items-center gap-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground md:right-2 md:top-2 md:px-2 md:py-1 md:text-xs'>
                      <div className='h-1.5 w-1.5 animate-pulse rounded-full bg-white md:h-2 md:w-2' />
                      <span className='hidden md:inline'>Active</span>
                    </div>
                  )}
                  {/* Logo */}
                  <div className='mb-2 flex items-center justify-center md:mb-4'>
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={`${brand.name} logo`}
                        className='h-12 w-12 rounded-lg border-2 border-border object-cover md:h-20 md:w-20'
                      />
                    ) : (
                      <div
                        className='flex h-12 w-12 items-center justify-center rounded-lg text-lg font-bold text-white md:h-20 md:w-20 md:text-2xl'
                        style={{ backgroundColor: brand.colorPalette.primary }}
                      >
                        {brand.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Brand Info - Full text, no trimming */}
                  <div className='mb-2 md:mb-4'>
                    <h3 className='mb-1 break-words text-center text-xs font-bold text-foreground md:text-lg'>
                      {brand.name}
                    </h3>
                    <p className='break-words text-center text-[10px] text-muted-foreground md:text-sm'>
                      {brand.tagline}
                    </p>
                  </div>

                  {/* Color Palette Preview with borders */}
                  <div className='mb-2 flex gap-1 md:mb-4 md:gap-2'>
                    <div
                      className='h-5 flex-1 rounded border border-gray-200 dark:border-gray-700 md:h-8'
                      style={{ backgroundColor: brand.colorPalette.primary }}
                    />
                    <div
                      className='h-5 flex-1 rounded border border-gray-200 dark:border-gray-700 md:h-8'
                      style={{ backgroundColor: brand.colorPalette.secondary }}
                    />
                    <div
                      className='h-5 flex-1 rounded border border-gray-200 dark:border-gray-700 md:h-8'
                      style={{ backgroundColor: brand.colorPalette.accent }}
                    />
                  </div>

                  {/* View/Edit Buttons Row */}
                  <div className='mb-2 flex gap-1 md:gap-2'>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleViewBrand(brand.id);
                      }}
                      className='flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-gray-300 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800 md:h-8'
                      title='View'
                    >
                      <Eye className='h-3 w-3 text-muted-foreground md:h-4 md:w-4' />
                      <span className='text-[10px] text-muted-foreground md:text-xs'>
                        View
                      </span>
                    </button>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleEditBrand(brand.id, e);
                      }}
                      className='flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-gray-300 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800 md:h-8'
                      title='Edit'
                    >
                      <Edit className='h-3 w-3 text-muted-foreground md:h-4 md:w-4' />
                      <span className='text-[10px] text-muted-foreground md:text-xs'>
                        Edit
                      </span>
                    </button>
                  </div>

                  {/* Activate Button or Active Status */}
                  {brand.id === activeProfileID?.id ? (
                    <button
                      onClick={e => handleActivateBrand(brand.id, e)}
                      className='flex h-7 w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary/10 text-xs font-semibold text-primary transition-colors hover:bg-primary/20 md:h-9 md:text-sm'
                    >
                      <div className='h-2 w-2 animate-pulse rounded-full bg-primary' />
                      Active
                    </button>
                  ) : (
                    <Button
                      variant='primary'
                      size='sm'
                      className='h-7 w-full text-xs md:h-9 md:text-sm'
                      onClick={e => handleActivateBrand(brand.id, e)}
                    >
                      Activate
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
