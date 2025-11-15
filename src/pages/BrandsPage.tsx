import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, CardContent, Button, BrandGridSkeleton, Mascot } from '../components/ui';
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
  const [activeProfileID, setActiveProfileID] = useRecoilState(activeProfileIdState);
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
        toast.error(`You've reached your plan limit of ${plan.brands_limit} brand${plan.brands_limit > 1 ? 's' : ''}. Upgrade to create more!`);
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
    if (brandId === activeProfileID) {
      toast.error('This brand is already active');
      return;
    }
    setActiveProfileID(brandId);
    toast.success('Brand activated successfully');
  };

  const activeBrand = brands.find(brand => brand.id === activeProfileID);
  
  // Sort brands to show active brand first
  const sortedBrands = [...brands].sort((a, b) => {
    if (a.id === activeProfileID) return -1;
    if (b.id === activeProfileID) return 1;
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
      <div className="max-w-7xl mx-auto px-3 md:px-4 py-6 md:py-8 pb-20 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4 mb-6 md:mb-8">
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">My Brands</h1>
            <p className="text-sm md:text-base text-muted-foreground mt-1">
              Manage your brand profiles and create new ones
            </p>
            {/* Brand Limit Display */}
            {userProfileData && (
              <div className="flex items-center gap-2 mt-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs md:text-sm font-medium text-primary">
                  <Crown className="w-3 h-3 md:w-4 md:h-4" />
                  <span>
                    {userProfileData.brands.count}/{userProfileData.plan.brands_limit} Brands
                  </span>
                </div>
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  {userProfileData.plan.name} Plan
                </span>
              </div>
            )}
          </div>
          <Button
            onClick={handleCreateNew}
            icon={<Plus className="w-4 h-4" />}
            size="lg"
            className="w-full sm:w-auto"
          >
            Create New Brand
          </Button>
        </div>

        {/* Active Brand Display */}
        {activeBrand && (
          <Card className="mb-4 md:mb-6 border-2 border-primary bg-primary/5">
            <CardContent className="py-3 md:py-4">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="relative">
                  {activeBrand.logo ? (
                    <img
                      src={activeBrand.logo}
                      alt={`${activeBrand.name} logo`}
                      className="w-12 h-12 md:w-16 md:h-16 object-cover rounded-lg border-2 border-primary shadow-lg"
                    />
                  ) : (
                    <div
                      className="w-12 h-12 md:w-16 md:h-16 rounded-lg flex items-center justify-center text-white text-xl md:text-2xl font-bold border-2 border-primary shadow-lg"
                      style={{ backgroundColor: activeBrand.colorPalette.primary }}
                    >
                      {activeBrand.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute -top-1 -right-1 w-3 h-3 md:w-4 md:h-4 bg-primary rounded-full animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] md:text-xs font-semibold text-primary uppercase tracking-wide">
                      Current Active Profile
                    </span>
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-foreground truncate">
                    {activeBrand.name}
                  </h3>
                  <p className="text-xs md:text-sm text-muted-foreground truncate">
                    {activeBrand.tagline}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {brands.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="max-w-md mx-auto">
                <div className="flex justify-center mb-6">
                  <Mascot size='xl' animate={false} />
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  No brands yet
                </h2>
                <p className="text-muted-foreground mb-6">
                  Get started by creating your first brand profile. It only takes a few minutes!
                </p>
                <Button
                  onClick={handleCreateNew}
                  icon={<Plus className="w-4 h-4" />}
                  size="lg"
                >
                  Create Your First Brand
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Brand Grid - 2 columns on mobile */
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
            {sortedBrands.map((brand) => (
              <Card
                key={brand.id}
                className={`cursor-pointer hover:shadow-lg transition-all group relative ${brand.id === activeProfileID
                    ? 'ring-2 ring-primary shadow-xl shadow-primary/20'
                    : ''
                  }`}
                onClick={() => handleViewBrand(brand.id)}
              >
                <CardContent className="pt-3 md:pt-6 px-2 md:px-6 pb-3 md:pb-6">
                  {/* Active Badge */}
                  {brand.id === activeProfileID && (
                    <div className="absolute top-1.5 right-1.5 md:top-2 md:right-2 flex items-center gap-1 bg-primary text-primary-foreground px-1.5 md:px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-semibold">
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-full animate-pulse" />
                      <span className="hidden md:inline">Active</span>
                    </div>
                  )}
                  {/* Logo */}
                  <div className="flex items-center justify-center mb-2 md:mb-4">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={`${brand.name} logo`}
                        className="w-12 h-12 md:w-20 md:h-20 object-cover rounded-lg border-2 border-border"
                      />
                    ) : (
                      <div
                        className="w-12 h-12 md:w-20 md:h-20 rounded-lg flex items-center justify-center text-white text-lg md:text-2xl font-bold"
                        style={{ backgroundColor: brand.colorPalette.primary }}
                      >
                        {brand.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Brand Info - Full text, no trimming */}
                  <div className="mb-2 md:mb-4">
                    <h3 className="text-xs md:text-lg font-bold text-foreground mb-1 text-center break-words">
                      {brand.name}
                    </h3>
                    <p className="text-[10px] md:text-sm text-muted-foreground text-center break-words">
                      {brand.tagline}
                    </p>
                  </div>

                  {/* Color Palette Preview with borders */}
                  <div className="flex gap-1 md:gap-2 mb-2 md:mb-4">
                    <div
                      className="flex-1 h-5 md:h-8 rounded border border-gray-200 dark:border-gray-700"
                      style={{ backgroundColor: brand.colorPalette.primary }}
                    />
                    <div
                      className="flex-1 h-5 md:h-8 rounded border border-gray-200 dark:border-gray-700"
                      style={{ backgroundColor: brand.colorPalette.secondary }}
                    />
                    <div
                      className="flex-1 h-5 md:h-8 rounded border border-gray-200 dark:border-gray-700"
                      style={{ backgroundColor: brand.colorPalette.accent }}
                    />
                  </div>

                  {/* View/Edit Buttons Row */}
                  <div className="flex gap-1 md:gap-2 mb-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewBrand(brand.id);
                      }}
                      className="flex-1 h-7 md:h-8 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-1"
                      title="View"
                    >
                      <Eye className="w-3 h-3 md:w-4 md:h-4 text-muted-foreground" />
                      <span className="text-[10px] md:text-xs text-muted-foreground">View</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditBrand(brand.id, e);
                      }}
                      className="flex-1 h-7 md:h-8 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-1"
                      title="Edit"
                    >
                      <Edit className="w-3 h-3 md:w-4 md:h-4 text-muted-foreground" />
                      <span className="text-[10px] md:text-xs text-muted-foreground">Edit</span>
                    </button>
                  </div>

                  {/* Activate Button or Active Status */}
                  {brand.id === activeProfileID ? (
                    <button
                      onClick={(e) => handleActivateBrand(brand.id, e)}
                      className="w-full h-7 md:h-9 rounded-md bg-primary/10 text-primary font-semibold text-xs md:text-sm flex items-center justify-center gap-1.5 cursor-pointer hover:bg-primary/20 transition-colors"
                    >
                      <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                      Active
                    </button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full text-xs md:text-sm h-7 md:h-9"
                      onClick={(e) => handleActivateBrand(brand.id, e)}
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
