import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock document.documentElement
const mockDocumentElement = {
  classList: {
    add: vi.fn(),
    remove: vi.fn(),
  },
};

Object.defineProperty(document, 'documentElement', {
  value: mockDocumentElement,
});

describe('State Management Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should export all required atoms', () => {
    // Test that all atoms are properly exported
    const atoms = require('../atoms.ts');

    expect(atoms.themeState).toBeDefined();
    expect(atoms.authState).toBeDefined();
    expect(atoms.businessProfilesState).toBeDefined();
    expect(atoms.selectedProfileState).toBeDefined();
    expect(atoms.creditBalanceState).toBeDefined();
    expect(atoms.creditTransactionsState).toBeDefined();
    expect(atoms.subscriptionState).toBeDefined();
    expect(atoms.generationJobsState).toBeDefined();
  });

  it('should export all required selectors', () => {
    // Test that all selectors are properly exported
    const selectors = require('../selectors.ts');

    expect(selectors.availableCreditsSelector).toBeDefined();
    expect(selectors.userPlanSelector).toBeDefined();
    expect(selectors.profileCountSelector).toBeDefined();
    expect(selectors.canCreateProfileSelector).toBeDefined();
    expect(selectors.activeGenerationJobsSelector).toBeDefined();
    expect(selectors.completedGenerationJobsSelector).toBeDefined();
    expect(selectors.isAuthenticatedSelector).toBeDefined();
    expect(selectors.userRoleSelector).toBeDefined();
    expect(selectors.isAdminSelector).toBeDefined();
    expect(selectors.subscriptionStatusSelector).toBeDefined();
    expect(selectors.daysUntilRenewalSelector).toBeDefined();
  });

  it('should export all required types', () => {
    // Test that all types are properly exported
    const types = require('../index.ts');

    // These should be available as types (we can't directly test types, but we can test the module exports)
    expect(typeof types).toBe('object');
  });

  it('should have proper atom configurations', () => {
    const {
      themeState,
      authState,
      creditBalanceState,
    } = require('../atoms.ts');

    // Test atom keys are unique
    expect(themeState.key).toBe('themeState');
    expect(authState.key).toBe('authState');
    expect(creditBalanceState.key).toBe('creditBalanceState');
  });

  it('should have proper selector configurations', () => {
    const {
      availableCreditsSelector,
      userPlanSelector,
    } = require('../selectors.ts');

    // Test selector keys are unique
    expect(availableCreditsSelector.key).toBe('availableCreditsSelector');
    expect(userPlanSelector.key).toBe('userPlanSelector');
  });

  it('should have theme state with localStorage effects', () => {
    const { themeState } = require('../atoms.ts');

    // Test that theme state has effects (localStorage persistence)
    expect(themeState.effects).toBeDefined();
    expect(Array.isArray(themeState.effects)).toBeDefined();
    expect(themeState.effects.length).toBeGreaterThan(0);
  });
});
