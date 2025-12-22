import React from 'react';
import { render, screen } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { BrowserRouter } from 'react-router-dom';
import { EmbeddedGenerationFlow } from '../EmbeddedGenerationFlow';
import { businessProfilesState, creditBalanceState } from '../../state/atoms';
import type { BusinessProfile } from '../../state/atoms';

const mockProfile: BusinessProfile = {
  id: 'profile-1',
  userId: 'user-1',
  name: 'Test Business',
  tagline: 'Test Tagline',
  description: 'Test Description',
  colorPalette: {
    primary: '#FF0000',
    secondary: '#00FF00',
    accent: '#0000FF',
  },
  typography: {
    primary: 'Arial',
    secondary: 'Helvetica',
  },
  products: ['Product 1', 'Product 2'],
  createdAt: new Date(),
  updatedAt: new Date(),
};

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>
    <RecoilRoot
      initializeState={({ set }) => {
        set(businessProfilesState, [mockProfile]);
        set(creditBalanceState, 100);
      }}
    >
      {children}
    </RecoilRoot>
  </BrowserRouter>
);

describe('EmbeddedGenerationFlow', () => {
  it('renders the flow with progress steps', () => {
    render(
      <TestWrapper>
        <EmbeddedGenerationFlow />
      </TestWrapper>
    );

    // Check if progress steps are rendered (using getAllByText for multiple instances)
    expect(screen.getAllByText('Select Profile')).toHaveLength(2); // Desktop and mobile versions
    expect(screen.getByText('Choose Template')).toBeInTheDocument();
    expect(screen.getByText('Confirm & Generate')).toBeInTheDocument();
    expect(screen.getByText('Generating')).toBeInTheDocument();
    expect(screen.getByText('Complete')).toBeInTheDocument();
  });

  it('shows profile selection step initially', () => {
    render(
      <TestWrapper>
        <EmbeddedGenerationFlow />
      </TestWrapper>
    );

    expect(
      screen.getByText('Select Your Business Profile')
    ).toBeInTheDocument();
    expect(screen.getByText('Test Business')).toBeInTheDocument();
  });

  it('shows navigation buttons', () => {
    render(
      <TestWrapper>
        <EmbeddedGenerationFlow />
      </TestWrapper>
    );

    expect(screen.getByText('Back')).toBeInTheDocument();
    expect(screen.getByText('Next Step')).toBeInTheDocument();
  });
});
