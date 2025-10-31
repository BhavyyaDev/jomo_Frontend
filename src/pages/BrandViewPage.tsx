import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, CardContent, CardHeader, CardTitle, Button, Spinner } from '../components/ui';
import { brandService } from '../services/brandService';
import { ArrowLeft, Edit } from 'lucide-react';
import type { BusinessProfile } from '../state/atoms';

export const BrandViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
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
      const fetchedBrand = await brandService.getBrand(brandId);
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
      <Layout showBreadcrumbs={false}>
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error || !brand) {
    return (
      <Layout showBreadcrumbs={false}>
        <div className="max-w-4xl mx-auto px-4 py-8">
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
    <Layout showBreadcrumbs={false}>
      <div className="max-w-4xl mx-auto px-4 py-8">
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
          <CardHeader>
            <CardTitle>Brand Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Logo & Basic Info */}
            <div className="flex flex-col sm:flex-row items-start gap-6">
              {brand.logo && (
                <img
                  src={brand.logo}
                  alt={`${brand.name} logo`}
                  className="w-24 h-24 rounded-lg object-cover border-2 border-border"
                />
              )}
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-foreground mb-1">{brand.name}</h2>
                <p className="text-lg text-muted-foreground mb-2">{brand.tagline}</p>
                <p className="text-sm text-muted-foreground">{brand.description}</p>
              </div>
            </div>

            {/* Color Palette */}
            <div>
              <h3 className="font-semibold text-foreground mb-3">Color Palette</h3>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[120px]">
                  <div
                    className="w-full h-20 rounded-lg mb-2 border border-border"
                    style={{ backgroundColor: brand.colorPalette.primary }}
                  />
                  <p className="text-xs font-medium text-foreground">Primary</p>
                  <p className="text-xs text-muted-foreground font-mono">{brand.colorPalette.primary}</p>
                </div>
                <div className="flex-1 min-w-[120px]">
                  <div
                    className="w-full h-20 rounded-lg mb-2 border border-border"
                    style={{ backgroundColor: brand.colorPalette.secondary }}
                  />
                  <p className="text-xs font-medium text-foreground">Secondary</p>
                  <p className="text-xs text-muted-foreground font-mono">{brand.colorPalette.secondary}</p>
                </div>
                <div className="flex-1 min-w-[120px]">
                  <div
                    className="w-full h-20 rounded-lg mb-2 border border-border"
                    style={{ backgroundColor: brand.colorPalette.accent }}
                  />
                  <p className="text-xs font-medium text-foreground">Accent</p>
                  <p className="text-xs text-muted-foreground font-mono">{brand.colorPalette.accent}</p>
                </div>
              </div>
            </div>

            {/* Typography */}
            <div>
              <h3 className="font-semibold text-foreground mb-3">Typography</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Primary Font (Headings)</p>
                  <p
                    className="text-xl font-bold text-foreground"
                    style={{ fontFamily: brand.typography.primary }}
                  >
                    {brand.typography.primary}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Secondary Font (Body)</p>
                  <p
                    className="text-sm text-foreground"
                    style={{ fontFamily: brand.typography.secondary }}
                  >
                    {brand.typography.secondary}
                  </p>
                </div>
              </div>
            </div>

            {/* Products & Services */}
            <div>
              <h3 className="font-semibold text-foreground mb-3">Products & Services</h3>
              <div className="flex flex-wrap gap-2">
                {brand.products.map((product, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary border border-primary/20"
                  >
                    {product}
                  </span>
                ))}
              </div>
            </div>

            {/* Address */}
            {brand.address && (
              <div>
                <h3 className="font-semibold text-foreground mb-3">Business Address</h3>
                <div className="text-sm text-muted-foreground">
                  <p>{brand.address.street}</p>
                  <p>
                    {brand.address.city}, {brand.address.state} {brand.address.zipCode}
                  </p>
                  <p>{brand.address.country}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sample Social Media Post Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Sample Social Media Post</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="aspect-square rounded-lg p-8 flex flex-col justify-center items-center text-center"
              style={{
                backgroundColor: brand.colorPalette.primary,
                color: '#ffffff'
              }}
            >
              {brand.logo && (
                <img
                  src={brand.logo}
                  alt="Logo"
                  className="w-20 h-20 mb-4 rounded-lg"
                />
              )}
              <h2
                className="text-3xl font-bold mb-2"
                style={{ fontFamily: brand.typography.primary }}
              >
                {brand.name}
              </h2>
              <p
                className="text-lg opacity-90"
                style={{ fontFamily: brand.typography.secondary }}
              >
                {brand.tagline}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};
