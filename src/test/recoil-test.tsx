import { RecoilRoot } from 'recoil';
import { useTheme } from '../contexts/ThemeProvider';
import { ThemeProvider } from '../contexts/ThemeProvider';

// Simple test component to verify Recoil integration
const TestComponent = () => {
  const { theme, toggleTheme, setTheme } = useTheme();

  return (
    <div>
      <h1>Theme Test</h1>
      <p>Current theme: {theme}</p>
      <button onClick={toggleTheme}>Toggle Theme</button>
      <button onClick={() => setTheme('light')}>Set Light</button>
      <button onClick={() => setTheme('dark')}>Set Dark</button>
    </div>
  );
};

// Test wrapper
export const RecoilTestApp = () => {
  return (
    <RecoilRoot>
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    </RecoilRoot>
  );
};

// This can be used to manually test the Recoil integration
export default RecoilTestApp;
