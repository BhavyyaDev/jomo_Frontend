import { render, screen, fireEvent } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { ThemeProvider, useTheme } from '../ThemeProvider';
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

// Test component that uses the theme hook
const TestComponent = () => {
  const { theme, toggleTheme, setTheme } = useTheme();

  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <button data-testid="toggle-theme" onClick={toggleTheme}>
        Toggle Theme
      </button>
      <button data-testid="set-dark" onClick={() => setTheme('dark')}>
        Set Dark
      </button>
      <button data-testid="set-light" onClick={() => setTheme('light')}>
        Set Light
      </button>
    </div>
  );
};

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>
    <ThemeProvider>
      {children}
    </ThemeProvider>
  </RecoilRoot>
);

describe('ThemeProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should provide theme context to children', () => {
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });

  it('should toggle theme correctly', () => {
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    const toggleButton = screen.getByTestId('toggle-theme');
    const themeDisplay = screen.getByTestId('current-theme');

    expect(themeDisplay).toHaveTextContent('light');

    fireEvent.click(toggleButton);
    expect(themeDisplay).toHaveTextContent('dark');

    fireEvent.click(toggleButton);
    expect(themeDisplay).toHaveTextContent('light');
  });

  it('should set theme directly', () => {
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    const setDarkButton = screen.getByTestId('set-dark');
    const setLightButton = screen.getByTestId('set-light');
    const themeDisplay = screen.getByTestId('current-theme');

    fireEvent.click(setDarkButton);
    expect(themeDisplay).toHaveTextContent('dark');

    fireEvent.click(setLightButton);
    expect(themeDisplay).toHaveTextContent('light');
  });

  it('should apply theme to document element', () => {
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    const setDarkButton = screen.getByTestId('set-dark');
    const setLightButton = screen.getByTestId('set-light');

    fireEvent.click(setDarkButton);
    expect(mockDocumentElement.classList.add).toHaveBeenCalledWith('dark');

    fireEvent.click(setLightButton);
    expect(mockDocumentElement.classList.remove).toHaveBeenCalledWith('dark');
  });

  it('should persist theme changes to localStorage', () => {
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    const setDarkButton = screen.getByTestId('set-dark');

    fireEvent.click(setDarkButton);
    expect(localStorageMock.setItem).toHaveBeenCalledWith('theme', 'dark');
  });

  it('should initialize with saved theme from localStorage', () => {
    localStorageMock.getItem.mockReturnValue('dark');

    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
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

    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
  });
});