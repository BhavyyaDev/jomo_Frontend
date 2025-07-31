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

describe('State Management Basic Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should have all required atoms defined', () => {
    const atoms = require('../atoms.ts');
    
    // Check that all atoms exist and have the correct structure
    expect(atoms.themeState).toBeDefined();
    expect(atoms.themeState.key).toBe('themeState');
    expect(atoms.themeState.default).toBe('light');
    
    expect(atoms.authState).toBeDefined();
    expect(atoms.authState.key).toBe('authState');
    expect(atoms.authState.default).toEqual({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
    });
    
    expect(atoms.businessProfilesState).toBeDefined();
    expect(atoms.businessProfilesState.key).toBe('businessProfilesState');
    expect(atoms.businessProfilesState.default).toEqual([]);
    
    expect(atoms.selectedProfileState).toBeDefined();
    expect(atoms.selectedProfileState.key).toBe('selectedProfileState');
    expect(atoms.selectedProfileState.default).toBeNull();
    
    expect(atoms.creditBalanceState).toBeDefined();
    expect(atoms.creditBalanceState.key).toBe('creditBalanceState');
    expect(atoms.creditBalanceState.default).toBe(0);
    
    expect(atoms.creditTransactionsState).toBeDefined();
    expect(atoms.creditTransactionsState.key).toBe('creditTransactionsState');
    expect(atoms.creditTransactionsState.default).toEqual([]);
    
    expect(atoms.subscriptionState).toBeDefined();
    expect(atoms.subscriptionState.key).toBe('subscriptionState');
    expect(atoms.subscriptionState.default).toBeNull();
    
    expect(atoms.generationJobsState).toBeDefined();
    expect(atoms.generationJobsState.key).toBe('generationJobsState');
    expect(atoms.generationJobsState.default).toEqual([]);
  });

  it('should have all required selectors defined', () => {
    const selectors = require('../selectors.ts');
    
    // Check that all selectors exist and have the correct structure
    expect(selectors.availableCreditsSelector).toBeDefined();
    expect(selectors.availableCreditsSelector.key).toBe('availableCreditsSelector');
    
    expect(selectors.userPlanSelector).toBeDefined();
    expect(selectors.userPlanSelector.key).toBe('userPlanSelector');
    
    expect(selectors.profileCountSelector).toBeDefined();
    expect(selectors.profileCountSelector.key).toBe('profileCountSelector');
    
    expect(selectors.canCreateProfileSelector).toBeDefined();
    expect(selectors.canCreateProfileSelector.key).toBe('canCreateProfileSelector');
    
    expect(selectors.activeGenerationJobsSelector).toBeDefined();
    expect(selectors.activeGenerationJobsSelector.key).toBe('activeGenerationJobsSelector');
    
    expect(selectors.completedGenerationJobsSelector).toBeDefined();
    expect(selectors.completedGenerationJobsSelector.key).toBe('completedGenerationJobsSelector');
    
    expect(selectors.isAuthenticatedSelector).toBeDefined();
    expect(selectors.isAuthenticatedSelector.key).toBe('isAuthenticatedSelector');
    
    expect(selectors.userRoleSelector).toBeDefined();
    expect(selectors.userRoleSelector.key).toBe('userRoleSelector');
    
    expect(selectors.isAdminSelector).toBeDefined();
    expect(selectors.isAdminSelector.key).toBe('isAdminSelector');
    
    expect(selectors.subscriptionStatusSelector).toBeDefined();
    expect(selectors.subscriptionStatusSelector.key).toBe('subscriptionStatusSelector');
    
    expect(selectors.daysUntilRenewalSelector).toBeDefined();
    expect(selectors.daysUntilRenewalSelector.key).toBe('daysUntilRenewalSelector');
  });

  it('should have theme state with localStorage effects', () => {
    const { themeState } = require('../atoms.ts');
    
    // Test that theme state has effects (localStorage persistence)
    expect(themeState.effects).toBeDefined();
    expect(Array.isArray(themeState.effects)).toBe(true);
    expect(themeState.effects.length).toBeGreaterThan(0);
  });

  it('should export all required items from index', () => {
    const stateModule = require('../index.ts');
    
    // Check atoms are exported
    expect(stateModule.themeState).toBeDefined();
    expect(stateModule.authState).toBeDefined();
    expect(stateModule.businessProfilesState).toBeDefined();
    expect(stateModule.selectedProfileState).toBeDefined();
    expect(stateModule.creditBalanceState).toBeDefined();
    expect(stateModule.creditTransactionsState).toBeDefined();
    expect(stateModule.subscriptionState).toBeDefined();
    expect(stateModule.generationJobsState).toBeDefined();
    
    // Check selectors are exported
    expect(stateModule.availableCreditsSelector).toBeDefined();
    expect(stateModule.userPlanSelector).toBeDefined();
    expect(stateModule.profileCountSelector).toBeDefined();
    expect(stateModule.canCreateProfileSelector).toBeDefined();
    expect(stateModule.activeGenerationJobsSelector).toBeDefined();
    expect(stateModule.completedGenerationJobsSelector).toBeDefined();
    expect(stateModule.isAuthenticatedSelector).toBeDefined();
    expect(stateModule.userRoleSelector).toBeDefined();
    expect(stateModule.isAdminSelector).toBeDefined();
    expect(stateModule.subscriptionStatusSelector).toBeDefined();
    expect(stateModule.daysUntilRenewalSelector).toBeDefined();
  });

  it('should have proper TypeScript interfaces defined', () => {
    const atoms = require('../atoms.ts');
    
    // Test that the interfaces are properly structured by checking default values
    const authDefault = atoms.authState.default;
    expect(authDefault).toHaveProperty('user');
    expect(authDefault).toHaveProperty('isLoading');
    expect(authDefault).toHaveProperty('isAuthenticated');
    expect(authDefault).toHaveProperty('error');
    
    // Test array defaults
    expect(Array.isArray(atoms.businessProfilesState.default)).toBe(true);
    expect(Array.isArray(atoms.creditTransactionsState.default)).toBe(true);
    expect(Array.isArray(atoms.generationJobsState.default)).toBe(true);
  });

  it('should have ThemeProvider hook available', () => {
    const { useTheme } = require('../../contexts/ThemeProvider');
    expect(useTheme).toBeDefined();
    expect(typeof useTheme).toBe('function');
  });
});