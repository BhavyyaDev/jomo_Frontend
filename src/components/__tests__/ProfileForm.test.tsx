import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileForm } from '../ProfileForm';
import type { BusinessProfile } from '../../state/atoms';

import { vi } from 'vitest';

// Mock the services
vi.mock('../../services/profileService', () => ({
  profileService: {
    uploadImage: vi.fn().mockResolvedValue({
      url: 'https://example.com/image.jpg',
      width: 300,
      height: 300,
      size: 50000,
    }),
  },
}));

const mockProfile: BusinessProfile = {
  id: '1',
  userId: 'user1',
  name: 'Test Business',
  tagline: 'Test tagline',
  description: 'Test description',
  logo: 'https://example.com/logo.jpg',
  colorPalette: {
    primary: '#3B82F6',
    secondary: '#1E40AF',
    accent: '#F59E0B',
  },
  typography: {
    primary: 'Inter',
    secondary: 'Roboto',
  },
  address: {
    street: '123 Test St',
    city: 'Test City',
    state: 'TS',
    country: 'US',
    zipCode: '12345',
  },
  products: ['Product 1', 'Product 2'],
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-15'),
};

describe('ProfileForm', () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders form fields correctly', () => {
    render(
      <ProfileForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByLabelText(/business name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/tagline/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByText(/color palette/i)).toBeInTheDocument();
    expect(screen.getByText(/products & services/i)).toBeInTheDocument();
  });

  it('populates form with initial data', () => {
    render(
      <ProfileForm
        initialData={mockProfile}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByDisplayValue('Test Business')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test tagline')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test description')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Product 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Product 2')).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    const user = userEvent.setup();
    
    render(
      <ProfileForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const submitButton = screen.getByRole('button', { name: /create profile/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/business name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/tagline is required/i)).toBeInTheDocument();
      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('allows adding and removing products', async () => {
    const user = userEvent.setup();
    
    render(
      <ProfileForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    // Add a product
    const addButton = screen.getByRole('button', { name: /add product\/service/i });
    await user.click(addButton);

    const productInputs = screen.getAllByPlaceholderText(/enter product or service/i);
    expect(productInputs).toHaveLength(2);

    // Fill in products
    await user.type(productInputs[0], 'Product 1');
    await user.type(productInputs[1], 'Product 2');

    // Remove a product
    const removeButtons = screen.getAllByRole('button', { name: '' }); // X buttons
    const removeButton = removeButtons.find(button => 
      button.querySelector('svg')?.getAttribute('class')?.includes('w-4')
    );
    
    if (removeButton) {
      await user.click(removeButton);
    }

    await waitFor(() => {
      const updatedInputs = screen.getAllByPlaceholderText(/enter product or service/i);
      expect(updatedInputs).toHaveLength(1);
    });
  });

  it('toggles address section', async () => {
    const user = userEvent.setup();
    
    render(
      <ProfileForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const addressCheckbox = screen.getByLabelText(/include business address/i);
    
    // Address fields should not be visible initially
    expect(screen.queryByLabelText(/street address/i)).not.toBeInTheDocument();

    // Check the checkbox
    await user.click(addressCheckbox);

    // Address fields should now be visible
    await waitFor(() => {
      expect(screen.getByLabelText(/street address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/state\/province/i)).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    
    render(
      <ProfileForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    // Fill in required fields
    await user.type(screen.getByLabelText(/business name/i), 'Test Business');
    await user.type(screen.getByLabelText(/tagline/i), 'Test tagline');
    await user.type(screen.getByLabelText(/description/i), 'Test description');
    
    // Fill in a product
    const productInput = screen.getByPlaceholderText(/enter product or service/i);
    await user.type(productInput, 'Test Product');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /create profile/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Test Business',
          tagline: 'Test tagline',
          description: 'Test description',
          products: ['Test Product'],
        })
      );
    });
  });

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <ProfileForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('disables form when loading', () => {
    render(
      <ProfileForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        isLoading={true}
      />
    );

    expect(screen.getByLabelText(/business name/i)).toBeDisabled();
    expect(screen.getByLabelText(/tagline/i)).toBeDisabled();
    expect(screen.getByRole('button', { name: /create profile/i })).toBeDisabled();
  });
});