import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select } from './ui/Select';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { ImageUpload } from './ui/ImageUpload';
import { ColorPaletteSelector } from './ui/ColorPicker';
import { businessProfileSchema } from '../types/profile';
import type {
  BusinessProfileFormData,
  ImageUploadResult,
} from '../types/profile';
import type { BusinessProfile } from '../state/atoms';
import handleImageKitUpload from '../utils/imageKit';
import { useApiService } from '../services/apiService';
// import { fa } from 'zod/locales';

export interface ProfileFormProps {
  initialData?: BusinessProfile;
  onSubmit: (data: BusinessProfileFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

const fontOptions = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Open Sans', label: 'Open Sans' },
  { value: 'Lato', label: 'Lato' },
  { value: 'Montserrat', label: 'Montserrat' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Source Sans Pro', label: 'Source Sans Pro' },
  { value: 'Nunito', label: 'Nunito' },
];

const countryOptions = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'AU', label: 'Australia' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'IN', label: 'India' },
  { value: 'JP', label: 'Japan' },
];

export const ProfileForm: React.FC<ProfileFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { callApi } = useApiService();
  const [products, setProducts] = useState<string[]>(
    initialData?.products || ['']
  );
  const [includeAddress, setIncludeAddress] = useState(
    Boolean(initialData?.address)
  );
  const [logo, setLogo] = useState<File | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<BusinessProfileFormData>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      name: initialData?.name || '',
      tagline: initialData?.tagline || '',
      description: initialData?.description || '',
      logo: initialData?.logo || '',
      colorPalette: initialData?.colorPalette || {
        primary: '#3B82F6',
        secondary: '#1E40AF',
        accent: '#F59E0B',
      },
      typography: initialData?.typography || {
        primary: 'Inter',
        secondary: 'Roboto',
      },
      address: initialData?.address || {
        street: '',
        city: '',
        state: '',
        country: 'US',
        zipCode: '',
      },
      products: initialData?.products || [''],
    },
  });

  const handleImageUpload = (result: ImageUploadResult | null) => {
    setValue('logo', result?.url || '');
    setLogo(result?.imageFile || null);
  };

  const handleAddProduct = () => {
    const newProducts = [...products, ''];
    setProducts(newProducts);
    setValue('products', newProducts);
  };

  const handleRemoveProduct = (index: number) => {
    const newProducts = products.filter((_, i) => i !== index);
    setProducts(newProducts);
    setValue('products', newProducts);
  };

  const handleProductChange = (index: number, value: string) => {
    const newProducts = [...products];
    newProducts[index] = value;
    setProducts(newProducts);
    setValue('products', newProducts);
  };

  const handleLogoUpload = async () => {
    if (!logo) {
      setValue('logo', 'IMAGEKIT_LOGO_URL');
      return 'IMAGEKIT_LOGO_URL';
    }

    const logoUrl = await handleImageKitUpload(logo, callApi);
    if (!logoUrl) {
      console.log('Logo upload failed');
      setValue('logo', 'IMAGEKIT_LOGO_URL');
      return 'IMAGEKIT_LOGO_URL';
    }
    setValue('logo', logoUrl);
    return logoUrl;
  };

  const onFormSubmit = async (data: BusinessProfileFormData) => {
    // Handle logo upload to ImageKit
    const logoUrl = await handleLogoUpload();

    // Submit the form
    const submitData = {
      ...data,
      logo: logoUrl,
      products: products.filter(p => p.trim() !== ''),
      address: includeAddress ? data.address : undefined,
    };
    await onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className='space-y-6'>
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label='Business Name'
                placeholder='Enter your business name'
                error={errors.name?.message}
                fullWidth
                disabled={isLoading}
              />
            )}
          />

          <Controller
            name='tagline'
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label='Tagline'
                placeholder='A short, catchy tagline'
                error={errors.tagline?.message}
                fullWidth
                disabled={isLoading}
              />
            )}
          />

          <Controller
            name='description'
            control={control}
            render={({ field }) => (
              <Textarea
                {...field}
                label='Description'
                placeholder='Describe your business, products, and services'
                error={errors.description?.message}
                rows={4}
                fullWidth
                disabled={isLoading}
              />
            )}
          />
        </CardContent>
      </Card>

      {/* Logo Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Logo</CardTitle>
        </CardHeader>
        <CardContent>
          <Controller
            name='logo'
            control={control}
            render={({ field }) => (
              <ImageUpload
                value={field.value}
                onChange={handleImageUpload}
                label='Business Logo'
                helperText='Upload your business logo. Recommended size: 300x300px'
                disabled={isLoading}
                options={{
                  maxSize: 2 * 1024 * 1024, // 2MB
                  maxWidth: 500,
                  maxHeight: 500,
                }}
              />
            )}
          />
        </CardContent>
      </Card>

      {/* Color Palette */}
      <Card>
        <CardContent className='pt-6'>
          <Controller
            name='colorPalette'
            control={control}
            render={({ field }) => (
              <ColorPaletteSelector
                value={field.value}
                onChange={field.onChange}
                errors={{
                  primary: errors.colorPalette?.primary?.message,
                  secondary: errors.colorPalette?.secondary?.message,
                  accent: errors.colorPalette?.accent?.message,
                }}
                disabled={isLoading}
              />
            )}
          />
        </CardContent>
      </Card>

      {/* Typography */}
      <Card>
        <CardHeader>
          <CardTitle>Typography</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid gap-4 md:grid-cols-2'>
            <Controller
              name='typography.primary'
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label='Primary Font'
                  options={fontOptions}
                  error={errors.typography?.primary?.message}
                  fullWidth
                  disabled={isLoading}
                />
              )}
            />

            <Controller
              name='typography.secondary'
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label='Secondary Font'
                  options={fontOptions}
                  error={errors.typography?.secondary?.message}
                  fullWidth
                  disabled={isLoading}
                />
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Products/Services */}
      <Card>
        <CardHeader>
          <CardTitle>Products & Services</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          {products.map((product, index) => (
            <div key={index} className='flex gap-2'>
              <Input
                value={product}
                onChange={e => handleProductChange(index, e.target.value)}
                placeholder='Enter product or service'
                fullWidth
                disabled={isLoading}
              />
              {products.length > 1 && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => handleRemoveProduct(index)}
                  disabled={isLoading}
                >
                  <X className='h-4 w-4' />
                </Button>
              )}
            </div>
          ))}

          <Button
            type='button'
            variant='outline'
            onClick={handleAddProduct}
            disabled={isLoading}
            icon={<Plus className='h-4 w-4' />}
          >
            Add Product/Service
          </Button>

          {errors.products && (
            <p className='text-sm text-destructive'>
              {errors.products.message}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Address (Optional) */}
      <Card>
        <CardHeader>
          <CardTitle>Address (Optional)</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center space-x-2'>
            <input
              type='checkbox'
              id='includeAddress'
              checked={includeAddress}
              onChange={e => setIncludeAddress(e.target.checked)}
              disabled={isLoading}
              className='rounded border-border'
            />
            <label
              htmlFor='includeAddress'
              className='text-sm font-medium text-foreground'
            >
              Include business address
            </label>
          </div>

          {includeAddress && (
            <div className='space-y-4'>
              <Controller
                name='address.street'
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label='Street Address'
                    placeholder='123 Main Street'
                    error={errors.address?.street?.message}
                    fullWidth
                    disabled={isLoading}
                  />
                )}
              />

              <div className='grid gap-4 md:grid-cols-2'>
                <Controller
                  name='address.city'
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label='City'
                      placeholder='San Francisco'
                      error={errors.address?.city?.message}
                      fullWidth
                      disabled={isLoading}
                    />
                  )}
                />

                <Controller
                  name='address.state'
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label='State/Province'
                      placeholder='CA'
                      error={errors.address?.state?.message}
                      fullWidth
                      disabled={isLoading}
                    />
                  )}
                />
              </div>

              <div className='grid gap-4 md:grid-cols-2'>
                <Controller
                  name='address.country'
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label='Country'
                      options={countryOptions}
                      error={errors.address?.country?.message}
                      fullWidth
                      disabled={isLoading}
                    />
                  )}
                />

                <Controller
                  name='address.zipCode'
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label='ZIP/Postal Code'
                      placeholder='94105'
                      error={errors.address?.zipCode?.message}
                      fullWidth
                      disabled={isLoading}
                    />
                  )}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className='flex justify-end gap-3'>
        {onCancel && (
          <Button
            type='button'
            variant='outline'
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
        <Button type='submit' loading={isLoading} disabled={isLoading}>
          {initialData ? 'Update Profile' : 'Create Profile'}
        </Button>
      </div>
    </form>
  );
};
