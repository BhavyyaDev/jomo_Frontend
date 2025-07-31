import { renderHook, act } from '@testing-library/react';
import { RecoilRoot, useRecoilState, useRecoilValue } from 'recoil';
import { themeState } from '../atoms';
import { vi, beforeEach, afterEach, describe, it, expect } from 'vitest';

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

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>{children}</RecoilRoot>
);

describe('Theme State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with light theme by default', () => {
    const { result } = renderHook(
      () => useRecoilValue(themeState),
      { wrapper: TestWrapper }
    );

    expect(result.current).toBe('light');
  });

  it('should initialize with saved theme from localStorage', () => {
    localStorageMock.getItem.mockReturnValue('dark');

    const { result } = renderHook(
      () => useRecoilValue(themeState),
      { wrapper: TestWrapper }
    );

    expect(result.current).toBe('dark');
    expect(localStorageMock.getItem).toHaveBeenCalledWith('theme');
  });

  it('should initialize with system preference when no saved theme', () => {
    localStorageMock.getItem.mockReturnValue(null);
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { result } = renderHook(
      () => useRecoilValue(themeState),
      { wrapper: TestWrapper }
    );

    expect(result.current).toBe('dark');
  });

  it('should persist theme changes to localStorage', () => {
    const { result } = renderHook(
      () => useRecoilState(themeState),
      { wrapper: TestWrapper }
    );

    act(() => {
      result.current[1]('dark');
    });

    expect(localStorageMock.setItem).toHaveBeenCalledWith('theme', 'dark');
  });

  it('should apply dark class to document element when theme is dark', () => {
    const { result } = renderHook(
      () => useRecoilState(themeState),
      { wrapper: TestWrapper }
    );

    act(() => {
      result.current[1]('dark');
    });

    expect(mockDocumentElement.classList.add).toHaveBeenCalledWith('dark');
  });

  it('should remove dark class from document element when theme is light', () => {
    // Start with dark theme
    localStorageMock.getItem.mockReturnValue('dark');
    
    const { result } = renderHook(
      () => useRecoilState(themeState),
      { wrapper: TestWrapper }
    );

    act(() => {
      result.current[1]('light');
    });

    expect(mockDocumentElement.classList.remove).toHaveBeenCalledWith('dark');
  });

  it('should toggle between light and dark themes', () => {
    const { result } = renderHook(
      () => useRecoilState(themeState),
      { wrapper: TestWrapper }
    );

    // Start with light theme
    expect(result.current[0]).toBe('light');

    // Toggle to dark
    act(() => {
      result.current[1]('dark');
    });

    expect(result.current[0]).toBe('dark');

    // Toggle back to light
    act(() => {
      result.current[1]('light');
    });

    expect(result.current[0]).toBe('light');
  });
});