import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, CardContent, Button, Spinner } from '../components/ui';
import { useProfileService } from '../hooks/useProfileService';
import { brandService } from '../services/brandService';
import { SocialMediaPreview } from '../components/brands/SocialMediaPreview';
import { ArrowLeft, Edit } from 'lucide-react';
import type { BusinessProfile } from '../state/atoms';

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
    navigate('/brands');
  };

  const handleEdit = () => {
    if (id) {
      navigate(`/brands/${id}/edit`);
    }
  };

  if (isLoading) {
    return (
      <Layout showBreadcrumbs={false} noPadding>
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error || !brand) {
    return (
      <Layout showBreadcrumbs={false} noPadding>
        <div className="max-w-4xl mx-auto px-4 py-8 lg:px-8">
          <Card className="text-center py-12">
            <CardContent>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Brand Not Found
              </h2>
              <p className="text-muted-foreground mb-6">
                The brand you're looking for doesn't exist or has been deleted.
              </p>
              <Button onClick={handleBack} icon={<ArrowLeft className="w-4 h-4" />}>
                Back to Brands
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showBreadcrumbs={false} noPadding>
      <div className="max-w-4xl mx-auto px-4 py-8 pb-24 lg:px-8 lg:pb-8">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            onClick={handleBack}
            icon={<ArrowLeft className="w-4 h-4" />}
          >
            Back to Brands
          </Button>
          <Button
            onClick={handleEdit}
            icon={<Edit className="w-4 h-4" />}
          >
            Edit Brand
          </Button>
        </div>

        {/* Brand Kit Preview */}
        <Card className="mb-6">
          <div className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
            <div className="border-b border-border pb-4 sm:pb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Your Brand Kit</h2>
              <p className="text-sm text-muted-foreground mt-1">Complete brand profile overview</p>
            </div>

            {/* Logo & Basic Info */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                {brand.logo && (
                  <img
                    src={brand.logo}
                    alt={`${brand.name} logo`}
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-lg object-cover border-2 border-border flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0 w-full">
                  <h3 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 break-words">{brand.name}</h3>
                  <p className="text-lg sm:text-xl text-muted-foreground mb-3 break-words">{brand.tagline}</p>
                  <p className="text-sm sm:text-base text-muted-foreground break-words leading-relaxed">{brand.description}</p>
                </div>
              </div>
            </div>

            {/* Color Palette */}
            <div className="border-t border-border pt-6 sm:pt-8">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
                <h3 className="text-lg sm:text-xl font-semibold text-foreground">Color Palette</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div className="space-y-3">
                  <div
                    className="w-full h-24 sm:h-32 rounded-lg border-2 border-border shadow-sm"
                    style={{ backgroundColor: brand.colorPalette.primary }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-1">Primary</p>
                    <p className="text-sm text-muted-foreground font-mono">{brand.colorPalette.primary}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div
                    className="w-full h-24 sm:h-32 rounded-lg border-2 border-border shadow-sm"
                    style={{ backgroundColor: brand.colorPalette.secondary }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-1">Secondary</p>
                    <p className="text-sm text-muted-foreground font-mono">{brand.colorPalette.secondary}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div
                    className="w-full h-24 sm:h-32 rounded-lg border-2 border-border shadow-sm"
                    style={{ backgroundColor: brand.colorPalette.accent }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-1">Accent</p>
                    <p className="text-sm text-muted-foreground font-mono">{brand.colorPalette.accent}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Typography */}
            <div className="border-t border-border pt-6 sm:pt-8">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
                <h3 className="text-lg sm:text-xl font-semibold text-foreground">Typography</h3>
              </div>
              
              {/* Typography Card - Similar to font selection */}
              <div className="bg-muted/30 border-2 border-primary rounded-lg p-4 sm:p-6">
                <div className="space-y-4">
                  <div className="text-center sm:text-left">
                    <p className="text-xs sm:text-sm text-muted-foreground mb-2">Selected Font Pair</p>
                    <h4 
                      style={{ fontFamily: brand.typography.primary }} 
                      className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2"
                    >
                      {brand.name}
                    </h4>
                    <p 
                      style={{ fontFamily: brand.typography.secondary }} 
                      className="text-sm sm:text-base text-muted-foreground"
                    >
                      {brand.tagline}
                    </p>
                  </div>
                  
                  <div className="border-t border-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Heading: {brand.typography.primary}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Body: {brand.typography.secondary}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Products & Services */}
            <div className="border-t border-border pt-6 sm:pt-8">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <h3 className="text-lg sm:text-xl font-semibold text-foreground">Products & Services</h3>
              </div>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {brand.products.map((product, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm sm:text-base bg-primary/10 text-primary border border-primary/20"
                  >
                    {product}
                  </span>
                ))}
              </div>
            </div>

            {/* Address */}
            {brand.address && (
              <div className="border-t border-border pt-6 sm:pt-8">
                <div className="flex items-center gap-2 mb-4 sm:mb-6">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground">Business Address</h3>
                </div>
                <div className="text-sm sm:text-base text-muted-foreground space-y-1">
                  <p>{brand.address.street}</p>
                  <p>
                    {brand.address.city}, {brand.address.state} {brand.address.zipCode}
                  </p>
                  <p>{brand.address.country}</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Social Media Preview */}
        <SocialMediaPreview formData={brandService.convertFromProfileFormat(brand)} />
      </div>
    </Layout>
  );
};
