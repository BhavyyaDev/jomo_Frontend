import React from 'react';
import { render, screen } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { BrowserRouter } from 'react-router-dom';
import { GeneratePage } from '../GeneratePage';
import {
  businessProfilesState,
  creditBalanceState,
  generationJobsState,
} from '../../state/atoms';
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
        set(generationJobsState, []);
      }}
    >
      {children}
    </RecoilRoot>
  </BrowserRouter>
);

describe('GeneratePage', () => {
  it('renders the page title and description', () => {
    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    expect(
      screen.getByRole('heading', { name: 'Generate Poster' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Create AI-powered posters using your business profiles and templates'
      )
    ).toBeInTheDocument();
  });

  it('shows generate button when profiles exist', () => {
    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    expect(
      screen.getByRole('button', { name: 'Generate Poster' })
    ).toBeInTheDocument();
    expect(screen.getByText('Start New Generation')).toBeInTheDocument();
  });

  it('shows empty state when no profiles exist', () => {
    render(
      <TestWrapper>
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, []);
            set(creditBalanceState, 100);
            set(generationJobsState, []);
          }}
        >
          <GeneratePage />
        </RecoilRoot>
      </TestWrapper>
    );

    expect(
      screen.getByText(
        'You need to create at least one business profile before generating posters.'
      )
    ).toBeInTheDocument();
  });

  it('shows empty state when no generations exist', () => {
    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    expect(screen.getByText('No Generations Yet')).toBeInTheDocument();
    expect(
      screen.getByText('Start creating your first AI-powered poster')
    ).toBeInTheDocument();
  });
});
