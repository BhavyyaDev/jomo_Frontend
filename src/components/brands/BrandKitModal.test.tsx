import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import BrandKitModal from './BrandKitModal';
import type { BusinessProfile } from '../../state/atoms';

// Mock the hooks
vi.mock('../../hooks/useProfileService', () => ({
  useProfileService: () => ({
    updateProfile: vi.fn(),
  }),
}));

const mockBrand: BusinessProfile = {
  id: 'test-brand-1',
  userId: 'user-123',
  name: 'Test Brand',
  tagline: 'Test Tagline',
  description: 'Test Description',
  logo: 'https://example.com/logo.png',
  colorPalette: {
    primary: '#3B82F6',
    secondary: '#64748b',
    accent: '#f59e0b',
  },
  typography: {
    primary: 'Inter',
    secondary: 'Roboto',
  },
  products: ['Product 1', 'Product 2'],
  address: {
    street: '123 Test St',
    city: 'Test City',
    state: 'TS',
    country: 'Test Country',
    zipCode: '12345',
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('BrandKitModal', () => {
  it('renders brand information in view mode', () => {
    const onClose = vi.fn();
    const onUpdate = vi.fn();

    render(
      <RecoilRoot>
        <BrandKitModal
          brand={mockBrand}
          onClose={onClose}
          onUpdate={onUpdate}
        />
      </RecoilRoot>
    );

    // Check if brand name is displayed (using getAllByText since it appears multiple times)
    const brandNames = screen.getAllByText('Test Brand');
    expect(brandNames.length).toBeGreaterThan(0);
    expect(screen.getByText('"Test Tagline"')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });
});
