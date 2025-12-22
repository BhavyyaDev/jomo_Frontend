import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';
import { MobileBottomNav } from '../MobileBottomNav';
import { Breadcrumbs } from '../Breadcrumbs';

// Simple test to verify components can render without errors
describe('Layout Components - Basic Rendering', () => {
  it('MobileBottomNav renders without crashing', () => {
    render(
      <BrowserRouter>
        <MobileBottomNav />
      </BrowserRouter>
    );
  });

  it('Breadcrumbs renders without crashing', () => {
    render(
      <BrowserRouter>
        <Breadcrumbs />
      </BrowserRouter>
    );
  });
});
