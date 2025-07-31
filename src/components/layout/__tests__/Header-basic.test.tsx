import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';
import { describe, it, expect, vi } from 'vitest';
import { Header } from '../Header';
import { AuthMock } from '../../../test/auth-mock';

describe('Header Component - Basic Test', () => {
  it('renders without crashing', () => {
    render(
      <MemoryRouter>
        <RecoilRoot>
          <AuthMock>
            <Header onMenuToggle={vi.fn()} isSidebarOpen={false} />
          </AuthMock>
        </RecoilRoot>
      </MemoryRouter>
    );
    
    expect(screen.getByText('Jomobit')).toBeInTheDocument();
  });
});