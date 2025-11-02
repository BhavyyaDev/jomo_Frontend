import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, CardContent, Button, BrandGridSkeleton } from '../components/ui';
import { useProfileService } from '../hooks/useProfileService';
import { Plus, Edit, Eye } from 'lucide-react';
import type { BusinessProfile } from '../state/atoms';

export const BrandsPage: React.FC = () => {
  const navigate = useNavigate();
  const profileService = useProfileService();
  const [brands, setBrands] = useState<BusinessProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeProfileID, setActiveProfileID] = useState<string | null>(null);

  useEffect(() => {
    loadBrands();
    // Load active profile ID from localStorage
    const storedActiveID = localStorage.getItem('activeProfileID');
    setActiveProfileID(storedActiveID);
  }, []);

  const loadBrands = async () => {
    setIsLoading(true);
    try {
      const fetchedBrands = await profileService.getProfiles();
      setBrands(fetchedBrands);
    } catch (error) {
      console.error('Failed to load brands:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNew = () => {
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
    setActiveProfileID(brandId);
    localStorage.setItem('activeProfileID', brandId);
  };

  const activeBrand = brands.find(brand => brand.id === activeProfileID);

  if (isLoading) {
    return (
      <Layout showBreadcrumbs={false} noPadding>
        <BrandGridSkeleton count={6} showActiveCard={!!activeProfileID} />
      </Layout>
    );
  }

  return (
    <Layout showBreadcrumbs={false} noPadding>
      <div className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Brands</h1>
            <p className="text-muted-foreground mt-1">
              Manage your brand profiles and create new ones
            </p>
          </div>
          <Button
            onClick={handleCreateNew}
            icon={<Plus className="w-4 h-4" />}
            size="lg"
          >
            Create New Brand
          </Button>
        </div>

        {/* Active Brand Display */}
        {activeBrand && (
          <Card className="mb-6 border-2 border-primary bg-primary/5">
            <CardContent className="py-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  {activeBrand.logo ? (
                    <img
                      src={activeBrand.logo}
                      alt={`${activeBrand.name} logo`}
                      className="w-16 h-16 object-cover rounded-lg border-2 border-primary shadow-lg"
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-lg flex items-center justify-center text-white text-2xl font-bold border-2 border-primary shadow-lg"
                      style={{ backgroundColor: activeBrand.colorPalette.primary }}
                    >
                      {activeBrand.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full animate-pulse" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                      Current Active Profile
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground">
                    {activeBrand.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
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
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-primary" />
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
          /* Brand Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {brands.map((brand) => (
              <Card
                key={brand.id}
                className={`cursor-pointer hover:shadow-lg transition-all group relative ${
                  brand.id === activeProfileID 
                    ? 'ring-2 ring-primary shadow-xl shadow-primary/20' 
                    : ''
                }`}
                onClick={() => handleViewBrand(brand.id)}
              >
                <CardContent className="pt-6">
                  {/* Active Badge */}
                  {brand.id === activeProfileID && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-semibold">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      Active
                    </div>
                  )}
                  {/* Logo */}
                  <div className="flex items-center justify-center mb-4">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={`${brand.name} logo`}
                        className="w-20 h-20 object-cover rounded-lg border-2 border-border"
                      />
                    ) : (
                      <div
                        className="w-20 h-20 rounded-lg flex items-center justify-center text-white text-2xl font-bold"
                        style={{ backgroundColor: brand.colorPalette.primary }}
                      >
                        {brand.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Brand Info */}
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-bold text-foreground mb-1 line-clamp-1">
                      {brand.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {brand.tagline}
                    </p>
                  </div>

                  {/* Color Palette Preview */}
                  <div className="flex gap-2 mb-4">
                    <div
                      className="flex-1 h-8 rounded"
                      style={{ backgroundColor: brand.colorPalette.primary }}
                    />
                    <div
                      className="flex-1 h-8 rounded"
                      style={{ backgroundColor: brand.colorPalette.secondary }}
                    />
                    <div
                      className="flex-1 h-8 rounded"
                      style={{ backgroundColor: brand.colorPalette.accent }}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {brand.id === activeProfileID ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleViewBrand(brand.id)}
                          icon={<Eye className="w-4 h-4" />}
                        >
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={(e) => handleEditBrand(brand.id, e)}
                          icon={<Edit className="w-4 h-4" />}
                        >
                          Edit
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1"
                          onClick={(e) => handleActivateBrand(brand.id, e)}
                        >
                          Activate
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewBrand(brand.id)}
                          icon={<Eye className="w-4 h-4" />}
                        >
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => handleEditBrand(brand.id, e)}
                          icon={<Edit className="w-4 h-4" />}
                        >
                          Edit
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
