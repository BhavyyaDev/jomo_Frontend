import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Menu, X, Bell, Search } from 'lucide-react';

describe('Lucide Icons', () => {
  it('Menu icon renders', () => {
    render(<Menu />);
  });

  it('X icon renders', () => {
    render(<X />);
  });

  it('Bell icon renders', () => {
    render(<Bell />);
  });

  it('Search icon renders', () => {
    render(<Search />);
  });
});
