import React, { useState, useEffect } from 'react';
import { MapPin, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '../../ui/Input';
import { Select, type SelectOption } from '../../ui/Select';

interface Step11_AddressProps {
  includeAddress: boolean;
  address?: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  onChange: (data: {
    includeAddress: boolean;
    address?: {
      street: string;
      city: string;
      state: string;
      country: string;
      zipCode: string;
    };
  }) => void;
  errors?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
}

// Indian states constant
const INDIAN_STATES: SelectOption[] = [
  { value: 'AN', label: 'Andaman and Nicobar Islands' },
  { value: 'AP', label: 'Andhra Pradesh' },
  { value: 'AR', label: 'Arunachal Pradesh' },
  { value: 'AS', label: 'Assam' },
  { value: 'BR', label: 'Bihar' },
  { value: 'CH', label: 'Chandigarh' },
  { value: 'CT', label: 'Chhattisgarh' },
  { value: 'DN', label: 'Dadra and Nagar Haveli and Daman and Diu' },
  { value: 'DL', label: 'Delhi' },
  { value: 'GA', label: 'Goa' },
  { value: 'GJ', label: 'Gujarat' },
  { value: 'HR', label: 'Haryana' },
  { value: 'HP', label: 'Himachal Pradesh' },
  { value: 'JK', label: 'Jammu and Kashmir' },
  { value: 'JH', label: 'Jharkhand' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'KL', label: 'Kerala' },
  { value: 'LA', label: 'Ladakh' },
  { value: 'LD', label: 'Lakshadweep' },
  { value: 'MP', label: 'Madhya Pradesh' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'MN', label: 'Manipur' },
  { value: 'ML', label: 'Meghalaya' },
  { value: 'MZ', label: 'Mizoram' },
  { value: 'NL', label: 'Nagaland' },
  { value: 'OR', label: 'Odisha' },
  { value: 'PY', label: 'Puducherry' },
  { value: 'PB', label: 'Punjab' },
  { value: 'RJ', label: 'Rajasthan' },
  { value: 'SK', label: 'Sikkim' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'TG', label: 'Telangana' },
  { value: 'TR', label: 'Tripura' },
  { value: 'UP', label: 'Uttar Pradesh' },
  { value: 'UT', label: 'Uttarakhand' },
  { value: 'WB', label: 'West Bengal' },
];

const Step11_Address: React.FC<Step11_AddressProps> = ({
  includeAddress,
  address = {
    street: '',
    city: '',
    state: '',
    country: 'India',
    zipCode: '',
  },
  onChange,
  errors = {},
}) => {
  // Local state for debounced auto-save
  const [localAddress, setLocalAddress] = useState(address);
  const [localIncludeAddress, setLocalIncludeAddress] =
    useState(includeAddress);

  // Handle checkbox toggle
  const handleCheckboxToggle = () => {
    const newIncludeAddress = !localIncludeAddress;
    setLocalIncludeAddress(newIncludeAddress);

    if (newIncludeAddress) {
      // When enabling, pass the current local address
      onChange({
        includeAddress: newIncludeAddress,
        address: localAddress,
      });
    } else {
      // When disabling, clear the address
      onChange({
        includeAddress: newIncludeAddress,
        address: undefined,
      });
    }
  };

  // Handle address field changes
  const handleAddressChange = (
    field: keyof typeof localAddress,
    value: string
  ) => {
    const updatedAddress = {
      ...localAddress,
      [field]: value,
    };
    setLocalAddress(updatedAddress);
  };

  // Debounced auto-save effect (1 second delay)
  useEffect(() => {
    if (!localIncludeAddress) return;

    const timer = setTimeout(() => {
      onChange({
        includeAddress: localIncludeAddress,
        address: localAddress,
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [localAddress, localIncludeAddress, onChange]);

  return (
    <div className='mx-auto max-w-2xl space-y-6'>
      {/* Checkbox to include address */}
      <div className='flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-4'>
        <button
          type='button'
          onClick={handleCheckboxToggle}
          className={`flex h-6 w-6 items-center justify-center rounded border-2 transition-all ${
            localIncludeAddress
              ? 'border-primary bg-primary'
              : 'border-input bg-background hover:border-primary/50'
          } `}
          aria-checked={localIncludeAddress}
          role='checkbox'
        >
          {localIncludeAddress && (
            <Check className='h-4 w-4 text-primary-foreground' />
          )}
        </button>
        <div className='flex-1'>
          <label
            htmlFor='include-address'
            className='cursor-pointer text-sm font-medium text-foreground'
            onClick={handleCheckboxToggle}
          >
            Include business address
          </label>
          <p className='mt-0.5 text-xs text-muted-foreground'>
            Add your business location (optional)
          </p>
        </div>
        <MapPin className='h-5 w-5 text-primary' />
      </div>

      {/* Address form - conditionally rendered with animation */}
      <AnimatePresence>
        {localIncludeAddress && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className='space-y-4'
          >
            {/* Street Address */}
            <Input
              label='Street Address'
              value={localAddress.street}
              onChange={e => handleAddressChange('street', e.target.value)}
              placeholder='Enter your street address'
              error={errors.street}
              fullWidth
            />

            {/* City */}
            <Input
              label='City'
              value={localAddress.city}
              onChange={e => handleAddressChange('city', e.target.value)}
              placeholder='Enter your city'
              error={errors.city}
              fullWidth
            />

            {/* State */}
            <Select
              label='State'
              value={localAddress.state}
              onChange={e => handleAddressChange('state', e.target.value)}
              options={INDIAN_STATES}
              placeholder='Select your state'
              error={errors.state}
              fullWidth
            />

            {/* Pincode */}
            <Input
              label='Pincode'
              value={localAddress.zipCode}
              onChange={e => handleAddressChange('zipCode', e.target.value)}
              placeholder='Enter 6-digit pincode'
              pattern='[0-9]{6}'
              maxLength={6}
              error={errors.zipCode}
              fullWidth
            />

            {/* Country (disabled, always India) */}
            <Input
              label='Country'
              value={localAddress.country}
              disabled
              fullWidth
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Helper text when address is not included */}
      {!localIncludeAddress && (
        <div className='rounded-lg border-2 border-dashed border-border px-4 py-8 text-center'>
          <MapPin className='mx-auto mb-3 h-12 w-12 text-muted-foreground opacity-50' />
          <p className='text-muted-foreground'>Business address is optional</p>
          <p className='mt-1 text-sm text-muted-foreground'>
            Check the box above if you'd like to include your location
          </p>
        </div>
      )}
    </div>
  );
};

export { Step11_Address };
