import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Button } from '../../../components/ui/Button';

describe('Button Import Test', () => {
  it('can import and render Button component', () => {
    render(<Button>Test Button</Button>);
  });
});
