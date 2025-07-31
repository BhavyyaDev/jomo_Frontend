import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProfileFormSkeleton } from '../ProfileFormSkeleton';

describe('ProfileFormSkeleton', () => {
  it('renders profile form skeleton with default props', () => {
    render(<ProfileFormSkeleton />);
    
    const skeleton = screen.getByTestId('profile-form-skeleton');
    expect(skeleton).toBeInTheDocument();
    
    // Should have many skeleton elements for form fields
    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons.length).toBeGreaterThan(20);
  });

  it('applies custom className', () => {
    render(<ProfileFormSkeleton className="custom-form" />);
    
    const skeleton = screen.getByTestId('profile-form-skeleton');
    expect(skeleton).toHaveClass('custom-form');
  });

  it('renders different modes correctly', () => {
    const { rerender } = render(<ProfileFormSkeleton mode="create" />);
    
    let skeleton = screen.getByTestId('profile-form-skeleton');
    expect(skeleton).toBeInTheDocument();
    
    rerender(<ProfileFormSkeleton mode="edit" />);
    
    skeleton = screen.getByTestId('profile-form-skeleton');
    expect(skeleton).toBeInTheDocument();
  });

  it('has proper form structure with cards', () => {
    render(<ProfileFormSkeleton />);
    
    const skeleton = screen.getByTestId('profile-form-skeleton');
    
    // Should have multiple card sections
    const cards = skeleton.querySelectorAll('[class*="bg-card"]');
    expect(cards.length).toBeGreaterThan(3);
  });

  it('renders header section', () => {
    render(<ProfileFormSkeleton />);
    
    const skeleton = screen.getByTestId('profile-form-skeleton');
    
    // Should have header skeletons at the top
    const headerSection = skeleton.firstElementChild;
    expect(headerSection).toHaveClass('space-y-2');
  });

  it('renders action buttons section', () => {
    render(<ProfileFormSkeleton />);
    
    const skeleton = screen.getByTestId('profile-form-skeleton');
    
    // Should have button skeletons at the bottom
    const buttonSection = skeleton.querySelector('.flex.justify-end');
    expect(buttonSection).toBeInTheDocument();
  });

  it('has proper spacing and layout classes', () => {
    render(<ProfileFormSkeleton />);
    
    const skeleton = screen.getByTestId('profile-form-skeleton');
    expect(skeleton).toHaveClass('max-w-2xl', 'mx-auto', 'space-y-6');
  });

  it('renders form field groups', () => {
    render(<ProfileFormSkeleton />);
    
    // Should have multiple sections with form field patterns
    const skeletons = screen.getAllByTestId('skeleton');
    
    // Check for various skeleton sizes that represent different form elements
    const fieldSkeletons = skeletons.filter(skeleton => 
      skeleton.style.height === '40px' || skeleton.className.includes('h-10')
    );
    expect(fieldSkeletons.length).toBeGreaterThan(0);
  });
});