import React, { useState, useEffect } from 'react';
import { useRecoilValue } from 'recoil';
import { themeState } from '../../state/atoms';
import type { BusinessProfile } from '../../state/atoms';
import { useProfileService } from '../../hooks/useProfileService';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import {
  IconCheck,
  IconEdit,
  IconPlus,
  IconTrash,
  IconArrowLeft,
  IconPin,
} from './BrandIcons';

interface BrandKitModalProps {
  brand: BusinessProfile;
  onClose: () => void;
  onUpdate: (updatedBrand: BusinessProfile) => void;
}

interface ProductItem {
  id: string;
  name: string;
}

// Available fonts for typography selection
const AVAILABLE_FONTS = [
  'Inter',
  'Roboto',
  'Roboto Mono',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Oswald',
  'Playfair Display',
  'Merriweather',
  'Space Grotesk',
  'Sora',
  'Poppins',
  'Raleway',
  'DM Sans',
  'Cinzel',
  'Bebas Neue',
  'Source Sans Pro',
  'Nunito',
  'PT Serif',
  'Work Sans',
];

const BrandKitModal: React.FC<BrandKitModalProps> = ({
  brand,
  onClose,
  onUpdate,
}) => {
  const theme = useRecoilValue(themeState);
  const { updateProfile } = useProfileService();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<BusinessProfile>(brand);
  const [hasChanges, setHasChanges] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Convert products array to ProductItem format for internal use
  const productsAsItems: ProductItem[] = brand.products.map((p, idx) => ({
    id: `${brand.id}-product-${idx}`,
    name: p,
  }));

  const [productItems, setProductItems] =
    useState<ProductItem[]>(productsAsItems);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  useEffect(() => {
    setFormData(brand);
    setIsEditing(false);
    setHasChanges(false);
    const items = brand.products.map((p, idx) => ({
      id: `${brand.id}-product-${idx}`,
      name: p,
    }));
    setProductItems(items);
  }, [brand]);

  useEffect(() => {
    const isDifferent = JSON.stringify(brand) !== JSON.stringify(formData);
    setHasChanges(isDifferent);
  }, [formData, brand]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Transform data to API format
      const updateData = {
        name: formData.name,
        tagline: formData.tagline,
        description: formData.description,
        logo: formData.logo,
        colorPalette: formData.colorPalette,
        typography: formData.typography,
        address: formData.address,
        products: productItems.map(p => p.name),
      };

      const updatedBrand = await updateProfile(brand.id, updateData);
      onUpdate(updatedBrand);
      setIsEditing(false);
      showSuccessToast(`Updates saved for ${formData.name}`);
    } catch (error) {
      console.error('Failed to update brand:', error);
      showErrorToast('Something went wrong');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(brand);
    const items = brand.products.map((p, idx) => ({
      id: `${brand.id}-product-${idx}`,
      name: p,
    }));
    setProductItems(items);
    setIsEditing(false);
  };

  const addFont = (font: string) => {
    const currentFonts = [
      formData.typography.primary,
      formData.typography.secondary,
    ].filter(f => f);

    if (currentFonts.length < 2 && !currentFonts.includes(font)) {
      if (!formData.typography.primary) {
        setFormData(prev => ({
          ...prev,
          typography: { ...prev.typography, primary: font },
        }));
      } else if (!formData.typography.secondary) {
        setFormData(prev => ({
          ...prev,
          typography: { ...prev.typography, secondary: font },
        }));
      }
    }
  };

  const removeFont = (fontType: 'primary' | 'secondary') => {
    setFormData(prev => ({
      ...prev,
      typography: { ...prev.typography, [fontType]: '' },
    }));
  };

  const addProduct = () => {
    if (!newProductName.trim()) return;
    if (productItems.length >= 5) return; // Hard limit for UI balance

    const newProduct: ProductItem = {
      id: `${brand.id}-product-${Date.now()}`,
      name: newProductName.trim(),
    };

    setProductItems(prev => [...prev, newProduct]);
    setFormData(prev => ({
      ...prev,
      products: [...prev.products, newProductName.trim()],
    }));
    setNewProductName('');
  };

  const removeProduct = (id: string) => {
    const updatedItems = productItems.filter(p => p.id !== id);
    setProductItems(updatedItems);
    setFormData(prev => ({
      ...prev,
      products: updatedItems.map(p => p.name),
    }));
  };

  const updateColor = (
    key: 'primary' | 'secondary' | 'accent',
    value: string
  ) => {
    setFormData(prev => ({
      ...prev,
      colorPalette: { ...prev.colorPalette, [key]: value },
    }));
  };

  // Theme-aware classes
  const bgBase = theme === 'dark' ? 'bg-[#020404]' : 'bg-gray-50';
  const bgGradient =
    theme === 'dark'
      ? 'bg-[radial-gradient(circle_at_top_right,_#002b2b_0%,_#020404_60%,_#000000_100%)]'
      : 'bg-[radial-gradient(circle_at_top_right,_#e0f2f1_0%,_#f5f5f5_60%,_#ffffff_100%)]';
  const bgCard =
    theme === 'dark'
      ? 'bg-gradient-to-br from-[#0d1414] to-[#050505]'
      : 'bg-gradient-to-br from-white to-gray-50';
  const borderColor =
    theme === 'dark' ? 'border-teal-900/20' : 'border-teal-200/40';
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const textSecondary = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const textMuted = theme === 'dark' ? 'text-gray-500' : 'text-gray-500';
  const hoverBorder =
    theme === 'dark' ? 'hover:border-teal-500/20' : 'hover:border-teal-400/40';
  const inputBg = theme === 'dark' ? 'bg-black/40' : 'bg-white/80';
  const inputBorder =
    theme === 'dark' ? 'border-teal-900/30' : 'border-gray-300';
  const inputFocus =
    theme === 'dark' ? 'focus:border-teal-550' : 'focus:border-teal-500';

  const cardStyle = `${bgCard} border ${borderColor} shadow-2xl rounded-3xl p-6 backdrop-blur-md ${hoverBorder} transition-all duration-300 group`;

  return (
    <div
      className={`fixed inset-0 z-[200] ${bgBase} ${textPrimary} custom-scrollbar animate-fade-in overflow-y-auto`}
    >
      {/* Rich Gradient Background */}
      <div
        className={`fixed inset-0 ${bgGradient} pointer-events-none opacity-80`}
      />

      {/* Top Navigation Bar */}
      <div
        className={`sticky top-0 z-50 ${theme === 'dark' ? 'bg-[#050505]/80' : 'bg-white/80'} border-b backdrop-blur-xl ${theme === 'dark' ? 'border-white/5' : 'border-gray-200'} flex items-center justify-between px-4 py-4 shadow-lg md:px-6`}
      >
        <div className='flex items-center gap-4'>
          <button
            onClick={onClose}
            className={`rounded-full p-2 ${theme === 'dark' ? 'text-gray-400 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'} transition-colors`}
          >
            <IconArrowLeft className='h-5 w-5' />
          </button>
          <div>
            <h1
              className={`text-xs font-bold uppercase tracking-widest md:text-sm ${theme === 'dark' ? 'text-teal-550/70' : 'text-teal-600/70'}`}
            >
              Brand Architecture
            </h1>
            <p
              className={`font-display max-w-[150px] truncate text-base font-bold leading-none md:max-w-none md:text-lg ${textPrimary}`}
            >
              {brand.name}
            </p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 md:px-5 ${theme === 'dark' ? 'border-white/10 bg-white/5 hover:bg-white/10' : 'border-gray-300 bg-gray-100 hover:bg-gray-200'} border text-xs font-bold uppercase tracking-wider transition-colors`}
            >
              <IconEdit className='h-4 w-4' />{' '}
              <span className='hidden xs:inline'>Edit Kit</span>
              <span className='xs:hidden'>Edit</span>
            </button>
          ) : (
            <div className='flex gap-2'>
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider md:px-5 ${textSecondary} ${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors disabled:opacity-50`}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!hasChanges || isSaving}
                className={`flex items-center gap-2 rounded-full px-4 py-2 md:px-6 ${theme === 'dark' ? 'bg-teal-550 text-black hover:bg-teal-400' : 'bg-teal-500 text-white hover:bg-teal-600'} text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(0,223,216,0.2)] disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <IconCheck className='h-4 w-4' />{' '}
                <span className='hidden xs:inline'>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </span>
                <span className='xs:hidden'>
                  {isSaving ? 'Saving...' : 'Save'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid Content */}
      <div className='relative z-10 mx-auto max-w-[1600px] p-4 pb-20 md:p-8'>
        {/* The Grid - Balanced 3 Column Layout */}
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* === COLUMN 1 (Logo, Language, Typography) === */}
          <div className='flex flex-col gap-6'>
            {/* Logo Card */}
            <div
              className={`${cardStyle} relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden ${theme === 'dark' ? 'bg-gradient-to-b from-[#0f1515] to-[#080a0a]' : 'bg-gradient-to-b from-gray-50 to-white'}`}
            >
              <div className='absolute left-0 top-6 z-10 w-full text-center'>
                <span
                  className={`text-[10px] uppercase tracking-widest ${textMuted} font-bold`}
                >
                  Logo
                </span>
              </div>

              <div className='flex w-full items-center justify-center p-8'>
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt='Logo'
                    className='h-auto max-h-[240px] w-full scale-100 object-contain drop-shadow-2xl transition-transform duration-700 group-hover:scale-105'
                  />
                ) : (
                  <div
                    className={`h-32 w-32 rounded-full ${theme === 'dark' ? 'bg-teal-900/20' : 'bg-teal-100'} flex items-center justify-center`}
                  >
                    <span
                      className={`text-4xl font-bold ${theme === 'dark' ? 'text-teal-550' : 'text-teal-600'}`}
                    >
                      {brand.name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Language */}
            <div className={`${cardStyle} flex items-center gap-4`}>
              <div
                className={`h-10 w-10 rounded-full ${theme === 'dark' ? 'border-teal-500/10 bg-teal-900/10' : 'border-teal-200 bg-teal-50'} flex items-center justify-center border text-xl`}
              >
                🇬🇧
              </div>
              <div>
                <span
                  className={`text-[10px] uppercase tracking-widest ${textMuted} mb-0.5 block font-bold`}
                >
                  Primary Language
                </span>
                <span
                  className={`text-sm font-bold md:text-base ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}
                >
                  English (UK)
                </span>
              </div>
            </div>

            {/* Typography */}
            <div className={`${cardStyle} flex-1`}>
              <div className='mb-6 flex items-center justify-between'>
                <span
                  className={`text-[10px] uppercase tracking-widest ${textMuted} font-bold`}
                >
                  Typography System
                </span>
              </div>

              <div className='space-y-4'>
                {[
                  { key: 'primary', font: formData.typography.primary },
                  { key: 'secondary', font: formData.typography.secondary },
                ]
                  .filter(item => item.font)
                  .map(({ key, font }) => (
                    <div
                      key={key}
                      className={`${theme === 'dark' ? 'border-white/5 bg-black/20 hover:bg-white/5' : 'border-gray-200 bg-white hover:bg-gray-50'} group relative flex items-center justify-between rounded-xl border p-5 transition-colors`}
                    >
                      <div>
                        <p
                          className={`text-sm font-bold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'} mb-1 font-mono uppercase tracking-wider`}
                        >
                          {font}
                        </p>
                        <p className={`text-[10px] ${textMuted}`}>
                          Regular • Bold • Italic
                        </p>
                      </div>
                      <div
                        className={`text-4xl ${textSecondary} ${theme === 'dark' ? 'group-hover:text-white' : 'group-hover:text-gray-900'} transition-colors`}
                        style={{ fontFamily: font }}
                      >
                        Aa
                      </div>
                      {isEditing && (
                        <button
                          onClick={() =>
                            removeFont(key as 'primary' | 'secondary')
                          }
                          className={`absolute -right-2 -top-2 ${theme === 'dark' ? 'border-red-700 bg-red-900/80' : 'border-red-600 bg-red-500'} rounded-full border p-1 text-white opacity-0 transition-opacity group-hover:opacity-100`}
                        >
                          <IconTrash className='h-3 w-3' />
                        </button>
                      )}
                    </div>
                  ))}

                {/* Show fallback when no fonts exist */}
                {!formData.typography.primary &&
                  !formData.typography.secondary && (
                    <div
                      className={`py-8 text-center ${theme === 'dark' ? 'text-gray-600' : 'text-gray-500'} text-xs italic`}
                    >
                      {isEditing
                        ? 'Click "Add Typeface" to add fonts'
                        : 'No typography added yet'}
                    </div>
                  )}

                {isEditing &&
                  [
                    formData.typography.primary,
                    formData.typography.secondary,
                  ].filter(f => f).length < 2 && (
                    <div className='group relative mt-4'>
                      <button
                        className={`w-full border border-dashed py-4 ${theme === 'dark' ? 'border-teal-900/40 text-gray-500 hover:border-teal-550 hover:text-teal-550' : 'border-teal-300 text-gray-600 hover:border-teal-500 hover:text-teal-600'} flex items-center justify-center gap-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors`}
                      >
                        <IconPlus className='h-4 w-4' /> Add Typeface
                      </button>
                      <div
                        className={`absolute left-0 top-full mt-2 w-full ${theme === 'dark' ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-white'} custom-scrollbar z-20 hidden max-h-48 overflow-y-auto rounded-xl border shadow-xl group-hover:block`}
                      >
                        {AVAILABLE_FONTS.filter(
                          f =>
                            f !== formData.typography.primary &&
                            f !== formData.typography.secondary
                        ).map(f => (
                          <button
                            key={f}
                            onClick={() => addFont(f)}
                            className={`w-full px-4 py-3 text-left ${theme === 'dark' ? 'border-white/5 text-gray-300 hover:bg-white/5 hover:text-white' : 'border-gray-100 text-gray-700 hover:bg-gray-50 hover:text-gray-900'} border-b font-sans text-sm last:border-0`}
                            style={{ fontFamily: f }}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>

          {/* === COLUMN 2 (Identity, Narrative) === */}
          <div className='flex flex-col gap-6'>
            {/* Brand Identity */}
            <div
              className={`${cardStyle} flex min-h-[220px] flex-col justify-center py-10 text-center`}
            >
              <span
                className={`text-[10px] uppercase tracking-widest ${theme === 'dark' ? 'text-teal-550/60' : 'text-teal-600/60'} mb-6 font-bold`}
              >
                Brand Identity
              </span>

              <div className='space-y-3'>
                <h2
                  className={`font-display text-4xl font-bold md:text-5xl ${textPrimary} tracking-tight`}
                >
                  {brand.name}
                </h2>

                {/* Editable Tagline */}
                {isEditing ? (
                  <input
                    type='text'
                    value={formData.tagline}
                    onChange={e =>
                      setFormData({ ...formData, tagline: e.target.value })
                    }
                    placeholder='Enter tagline (optional)...'
                    className={`w-full ${inputBg} rounded-lg border ${inputBorder} px-4 py-2 text-center text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} font-serif italic placeholder-muted ${inputFocus} focus:outline-none`}
                  />
                ) : (
                  <p className={`text-lg ${textSecondary} font-serif italic`}>
                    {brand.tagline ? (
                      `"${brand.tagline}"`
                    ) : (
                      <span className={`text-sm ${textMuted}`}>
                        No tagline added
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Description / Narrative */}
            <div className={`${cardStyle} flex-1`}>
              <span
                className={`text-[10px] uppercase tracking-widest ${textMuted} mb-4 block text-center font-bold`}
              >
                Brand Narrative
              </span>
              {isEditing ? (
                <textarea
                  value={formData.description}
                  onChange={e =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className={`w-full ${inputBg} rounded-xl border p-4 ${inputBorder} text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} leading-relaxed ${inputFocus} h-64 resize-none focus:outline-none`}
                />
              ) : (
                <p
                  className={`text-base md:text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} px-4 py-2 text-center font-light leading-relaxed`}
                >
                  {brand.description}
                </p>
              )}
            </div>
          </div>

          {/* === COLUMN 3 (Colors, Products, Address) === */}
          <div className='flex flex-col gap-6'>
            {/* Colors Card */}
            <div className={cardStyle}>
              <div className='mb-6 flex items-center justify-between'>
                <span
                  className={`text-[10px] uppercase tracking-widest ${textMuted} font-bold`}
                >
                  Brand Palette
                </span>
                {isEditing && (
                  <IconEdit
                    className={`h-3 w-3 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`}
                  />
                )}
              </div>

              <div className='flex flex-wrap justify-center gap-4'>
                {/* Always show all 3 color slots in edit mode, or only filled ones in view mode */}
                {(isEditing
                  ? [
                      ['primary', formData.colorPalette.primary || '#3B82F6'],
                      [
                        'secondary',
                        formData.colorPalette.secondary || '#64748b',
                      ],
                      ['accent', formData.colorPalette.accent || '#f59e0b'],
                    ]
                  : (
                      Object.entries(formData.colorPalette) as [
                        'primary' | 'secondary' | 'accent',
                        string,
                      ][]
                    ).filter(([_, value]) => value)
                ).map(([key, value]) => (
                  <div
                    key={key}
                    className='group relative flex flex-col items-center gap-2'
                  >
                    <div
                      className={`h-14 w-14 rounded-full border md:h-16 md:w-16 ${theme === 'dark' ? 'border-white/5' : 'border-gray-200'} relative overflow-hidden shadow-lg transition-transform group-hover:scale-105`}
                      style={{ backgroundColor: value }}
                    >
                      {isEditing && (
                        <input
                          type='color'
                          value={value}
                          onChange={e =>
                            updateColor(
                              key as 'primary' | 'secondary' | 'accent',
                              e.target.value
                            )
                          }
                          className='absolute -left-1/2 -top-1/2 h-[200%] w-[200%] cursor-pointer opacity-0'
                        />
                      )}
                    </div>
                    <div className='text-center'>
                      <p
                        className={`text-[10px] ${textSecondary} font-mono uppercase`}
                      >
                        {value}
                      </p>
                      <p
                        className={`text-[9px] ${theme === 'dark' ? 'text-gray-600' : 'text-gray-500'} font-bold uppercase tracking-wider`}
                      >
                        {key}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Show fallback when no colors exist and not editing */}
                {!isEditing &&
                  !(
                    formData.colorPalette.primary ||
                    formData.colorPalette.secondary ||
                    formData.colorPalette.accent
                  ) && (
                    <div
                      className={`py-8 text-center ${theme === 'dark' ? 'text-gray-600' : 'text-gray-500'} text-xs italic`}
                    >
                      No colors added yet
                    </div>
                  )}
              </div>
            </div>

            {/* Brand Products (Limited to 5) */}
            <div className={`${cardStyle}`}>
              <div className='mb-6 flex items-center justify-between'>
                <span
                  className={`text-[10px] uppercase tracking-widest ${textMuted} font-bold`}
                >
                  Brand Products
                </span>
                <span
                  className={`text-[10px] ${theme === 'dark' ? 'border-teal-500/20 bg-teal-950/50 text-teal-400' : 'border-teal-200 bg-teal-50 text-teal-600'} rounded border px-2 py-0.5`}
                >
                  {productItems.length} / 5
                </span>
              </div>

              <div className='grid grid-cols-1 gap-3'>
                {productItems.slice(0, 5).map(product => (
                  <div
                    key={product.id}
                    className={`group relative ${theme === 'dark' ? 'border-white/5 bg-black/20 hover:border-teal-500/30' : 'border-gray-200 bg-white hover:border-teal-300'} flex items-center gap-4 rounded-xl border p-3 transition-colors`}
                  >
                    <div
                      className={`h-10 w-10 ${theme === 'dark' ? 'border-white/5 bg-[#0a0a0a]' : 'border-gray-200 bg-gray-100'} flex shrink-0 items-center justify-center rounded-lg border`}
                    >
                      <span className={`font-display font-bold ${textMuted}`}>
                        {product.name.charAt(0)}
                      </span>
                    </div>
                    <div className='min-w-0 flex-1'>
                      <p
                        className={`text-sm font-bold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'} truncate`}
                      >
                        {product.name}
                      </p>
                      <p
                        className={`text-[10px] ${theme === 'dark' ? 'text-gray-600' : 'text-gray-500'} font-mono`}
                      >
                        Product
                      </p>
                    </div>
                    {isEditing && (
                      <button
                        onClick={() => removeProduct(product.id)}
                        className={`${theme === 'dark' ? 'text-red-500 hover:text-red-400' : 'text-red-600 hover:text-red-700'} p-2 opacity-50 hover:opacity-100`}
                      >
                        <IconTrash className='h-3 w-3' />
                      </button>
                    )}
                  </div>
                ))}

                {isEditing && productItems.length < 5 && (
                  <div className='mt-2 flex gap-2'>
                    <input
                      value={newProductName}
                      onChange={e => setNewProductName(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') addProduct();
                      }}
                      placeholder='Add product...'
                      className={`flex-1 ${theme === 'dark' ? 'border-teal-900/30 bg-black/50 placeholder-gray-700' : 'border-gray-300 bg-white placeholder-gray-400'} rounded-xl border px-3 text-xs ${textPrimary} ${inputFocus} focus:outline-none`}
                    />
                    <button
                      onClick={addProduct}
                      className={`${theme === 'dark' ? 'border-teal-900/30 bg-teal-900/20 hover:border-teal-550 hover:bg-teal-550 hover:text-black' : 'border-teal-200 bg-teal-50 hover:border-teal-500 hover:bg-teal-500 hover:text-white'} rounded-xl border p-3 transition-colors`}
                    >
                      <IconPlus className='h-4 w-4' />
                    </button>
                  </div>
                )}

                {!isEditing && productItems.length === 0 && (
                  <div
                    className={`py-8 text-center ${theme === 'dark' ? 'text-gray-600' : 'text-gray-500'} text-xs italic`}
                  >
                    No products available.
                  </div>
                )}
              </div>
            </div>

            {/* Address Card (Last) */}
            <div className={`${cardStyle} flex flex-1 flex-col gap-4`}>
              <div className='flex items-start gap-4'>
                <div
                  className={`h-10 w-10 rounded-full ${theme === 'dark' ? 'border-teal-500/10 bg-teal-900/10 text-teal-550' : 'border-teal-200 bg-teal-50 text-teal-600'} flex shrink-0 items-center justify-center border`}
                >
                  <IconPin className='h-4 w-4' />
                </div>
                <div className='w-full'>
                  <span
                    className={`text-[10px] uppercase tracking-widest ${textMuted} mb-2 block font-bold`}
                  >
                    Corporate Address
                  </span>

                  {isEditing ? (
                    <div className='space-y-3'>
                      <input
                        type='text'
                        value={formData.address?.street || ''}
                        onChange={e =>
                          setFormData({
                            ...formData,
                            address: {
                              ...formData.address,
                              street: e.target.value,
                              city: formData.address?.city || '',
                              state: formData.address?.state || '',
                              country: formData.address?.country || '',
                              zipCode: formData.address?.zipCode || '',
                            },
                          })
                        }
                        placeholder='Street address'
                        className={`w-full ${inputBg} border ${inputBorder} rounded-lg px-3 py-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} placeholder-muted ${inputFocus} focus:outline-none`}
                      />
                      <div className='grid grid-cols-2 gap-2'>
                        <input
                          type='text'
                          value={formData.address?.city || ''}
                          onChange={e =>
                            setFormData({
                              ...formData,
                              address: {
                                ...formData.address,
                                street: formData.address?.street || '',
                                city: e.target.value,
                                state: formData.address?.state || '',
                                country: formData.address?.country || '',
                                zipCode: formData.address?.zipCode || '',
                              },
                            })
                          }
                          placeholder='City'
                          className={`w-full ${inputBg} border ${inputBorder} rounded-lg px-3 py-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} placeholder-muted ${inputFocus} focus:outline-none`}
                        />
                        <input
                          type='text'
                          value={formData.address?.state || ''}
                          onChange={e =>
                            setFormData({
                              ...formData,
                              address: {
                                ...formData.address,
                                street: formData.address?.street || '',
                                city: formData.address?.city || '',
                                state: e.target.value,
                                country: formData.address?.country || '',
                                zipCode: formData.address?.zipCode || '',
                              },
                            })
                          }
                          placeholder='State'
                          className={`w-full ${inputBg} border ${inputBorder} rounded-lg px-3 py-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} placeholder-muted ${inputFocus} focus:outline-none`}
                        />
                      </div>
                      <div className='grid grid-cols-2 gap-2'>
                        <input
                          type='text'
                          value={formData.address?.country || ''}
                          onChange={e =>
                            setFormData({
                              ...formData,
                              address: {
                                ...formData.address,
                                street: formData.address?.street || '',
                                city: formData.address?.city || '',
                                state: formData.address?.state || '',
                                country: e.target.value,
                                zipCode: formData.address?.zipCode || '',
                              },
                            })
                          }
                          placeholder='Country'
                          className={`w-full ${inputBg} border ${inputBorder} rounded-lg px-3 py-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} placeholder-muted ${inputFocus} focus:outline-none`}
                        />
                        <input
                          type='text'
                          value={formData.address?.zipCode || ''}
                          onChange={e =>
                            setFormData({
                              ...formData,
                              address: {
                                ...formData.address,
                                street: formData.address?.street || '',
                                city: formData.address?.city || '',
                                state: formData.address?.state || '',
                                country: formData.address?.country || '',
                                zipCode: e.target.value,
                              },
                            })
                          }
                          placeholder='ZIP Code'
                          className={`w-full ${inputBg} border ${inputBorder} rounded-lg px-3 py-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} placeholder-muted ${inputFocus} focus:outline-none`}
                        />
                      </div>
                    </div>
                  ) : (
                    <span
                      className={`block text-sm font-light leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}
                    >
                      {formData.address
                        ? [
                            formData.address.street,
                            formData.address.city,
                            formData.address.state,
                            formData.address.country,
                            formData.address.zipCode,
                          ]
                            .filter(Boolean)
                            .join(', ')
                        : 'No address registered.'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandKitModal;
