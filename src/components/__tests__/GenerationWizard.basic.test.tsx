import React from 'react';
import { render, screen } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { BrowserRouter } from 'react-router-dom';
import { GenerationWizard } from '../GenerationWizard';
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
    accent: '#0000FF'
  },
  typography: {
    primary: 'Arial',
    secondary: 'Helvetica'
  },
  products: ['Product 1', 'Product 2'],
  createdAt: new Date(),
  updatedAt: new Date()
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

describe('GenerationWizard Basic', () => {
  it('renders when open', () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={() => {}}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Generate Poster')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={false}
          onClose={() => {}}
        />
      </TestWrapper>
    );

    expect(screen.queryByText('Generate Poster')).not.toBeInTheDocument();
  });

  it('shows profile selection step initially', () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={() => {}}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Select Profile')).toBeInTheDocument();
    expect(screen.getByText('Choose Template')).toBeInTheDocument();
    expect(screen.getByText('Confirm & Generate')).toBeInTheDocument();
  });
});