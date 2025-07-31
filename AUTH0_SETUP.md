# Auth0 Setup Guide

This application uses Auth0 for authentication. Follow these steps to set up Auth0 integration.

## Prerequisites

1. An Auth0 account (sign up at [auth0.com](https://auth0.com))
2. Node.js and npm installed

## Auth0 Configuration

### 1. Create an Auth0 Application

1. Log in to your Auth0 Dashboard
2. Go to Applications > Applications
3. Click "Create Application"
4. Choose "Single Page Application" as the application type
5. Select "React" as the technology

### 2. Configure Application Settings

In your Auth0 application settings, configure the following:

**Allowed Callback URLs:**
```
http://localhost:5173/callback, https://yourdomain.com/callback
```

**Allowed Logout URLs:**
```
http://localhost:5173, https://yourdomain.com
```

**Allowed Web Origins:**
```
http://localhost:5173, https://yourdomain.com
```

**Allowed Origins (CORS):**
```
http://localhost:5173, https://yourdomain.com
```

### 3. Environment Variables

Create a `.env` file in your project root with the following variables:

```env
# Auth0 Configuration
VITE_AUTH0_DOMAIN=your-auth0-domain.auth0.com
VITE_AUTH0_CLIENT_ID=your-auth0-client-id
VITE_AUTH0_AUDIENCE=your-api-audience (optional)
VITE_AUTH0_REDIRECT_URI=http://localhost:5173
```

Replace the values with your actual Auth0 application settings:

- **VITE_AUTH0_DOMAIN**: Your Auth0 domain (found in Application Settings)
- **VITE_AUTH0_CLIENT_ID**: Your Auth0 client ID (found in Application Settings)
- **VITE_AUTH0_AUDIENCE**: Your API audience (optional, for API access)
- **VITE_AUTH0_REDIRECT_URI**: The callback URL after authentication

## Application Structure

The Auth0 integration follows these patterns:

### Core Components

1. **Auth0ProviderWithNavigate** (`src/auth0-provider-with-navigate.tsx`)
   - Wraps the entire app with Auth0Provider
   - Handles navigation after authentication
   - Validates configuration

2. **AuthenticationGuard** (`src/components/AuthenticationGuard.tsx`)
   - Protects routes that require authentication
   - Uses Auth0's `withAuthenticationRequired` HOC
   - Shows loading state during authentication check

3. **PageLoader** (`src/components/PageLoader.tsx`)
   - Displays loading spinner during authentication
   - Used throughout the app for consistent loading states

### Authentication Components

1. **LoginButton** (`src/components/LoginButton.tsx`)
   - Triggers Auth0 login flow
   - Configurable return URL
   - Handles login with redirect

2. **LogoutButton** (`src/components/LogoutButton.tsx`)
   - Triggers Auth0 logout flow
   - Returns user to origin URL
   - Clears authentication state

### Pages

1. **LoginPage** (`src/pages/LoginPage.tsx`)
   - Public login page
   - Redirects authenticated users
   - Shows authentication errors

2. **DashboardPage** (`src/pages/DashboardPage.tsx`)
   - Protected dashboard
   - Displays user information
   - Shows Auth0 user profile data

3. **CallbackPage** (`src/pages/CallbackPage.tsx`)
   - Handles Auth0 callback after login
   - Shows errors if authentication fails
   - Displays loading state during processing

## Theme System

The application includes a comprehensive theme system with light and dark modes:

### Theme Provider

The `ThemeProvider` automatically detects system preferences and persists user choices:

```tsx
import { ThemeProvider, useTheme } from './contexts/ThemeProvider';

// Wrap your app
<ThemeProvider>
  <App />
</ThemeProvider>

// Use in components
const { theme, toggleTheme, setTheme } = useTheme();
```

### Theme Toggle Component

```tsx
import { ThemeToggle } from './components/ThemeToggle';

<ThemeToggle className="custom-classes" />
```

## Responsive Design

All authentication pages are fully responsive with:

- **Mobile-first approach**: Optimized for mobile devices
- **Breakpoint system**: xs, sm, md, lg, xl, 2xl breakpoints
- **Flexible layouts**: Grid and flexbox layouts that adapt to screen size
- **Touch-friendly**: Large touch targets and proper spacing

## Usage Examples

### Protecting a Route

```tsx
import { AuthenticationGuard } from './components/AuthenticationGuard';
import { MyProtectedComponent } from './components/MyProtectedComponent';

// In your routes
<Route 
  path="/protected" 
  element={<AuthenticationGuard component={MyProtectedComponent} />} 
/>
```

### Using Auth0 Hooks

```tsx
import { useAuth0 } from '@auth0/auth0-react';

const MyComponent = () => {
  const { user, isAuthenticated, isLoading, loginWithRedirect, logout } = useAuth0();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please log in</div>;

  return (
    <div>
      <h1>Welcome, {user?.name}!</h1>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
};
```

### Authentication Buttons

The application includes pre-built authentication buttons:

```tsx
import { LoginButton, SignupButton, LogoutButton } from './components';

// Login button
<LoginButton 
  returnTo="/dashboard" 
  className="custom-classes" 
/>

// Signup button
<SignupButton 
  returnTo="/dashboard" 
  className="custom-classes" 
/>

// Logout button (automatically redirects to login after logout)
<LogoutButton className="custom-classes" />
```

### Custom Login with Options

```tsx
import { useAuth0 } from '@auth0/auth0-react';

const CustomLogin = () => {
  const { loginWithRedirect } = useAuth0();

  const handleLogin = () => {
    loginWithRedirect({
      appState: {
        returnTo: '/dashboard'
      },
      authorizationParams: {
        prompt: 'login',
        screen_hint: 'signup' // For signup flow
      }
    });
  };

  return <button onClick={handleLogin}>Sign Up</button>;
};
```

## Logout Flow

The logout functionality has been properly implemented:

1. **Logout Button**: Triggers Auth0 logout and redirects to origin
2. **App Routing**: Automatically redirects unauthenticated users to `/login`
3. **Seamless Flow**: Users are smoothly transitioned from dashboard → logout → login page

## Development

### Running the Application

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up your `.env` file with Auth0 credentials

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:5173

### Testing

The application includes comprehensive tests for authentication flows:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Building for Production

```bash
npm run build
```

## Troubleshooting

### Common Issues

1. **Configuration Error**: Make sure all required environment variables are set
2. **Callback URL Mismatch**: Ensure callback URLs in Auth0 match your application URLs
3. **CORS Issues**: Check that your domain is added to Allowed Origins in Auth0
4. **Infinite Redirect Loop**: Verify that your callback URL is correctly configured

### Debug Mode

To enable Auth0 debug logging, add this to your environment:

```env
VITE_AUTH0_DEBUG=true
```

## Security Best Practices

1. Never commit `.env` files to version control
2. Use different Auth0 applications for development and production
3. Regularly rotate your Auth0 client secrets
4. Enable MFA for your Auth0 dashboard account
5. Monitor Auth0 logs for suspicious activity

## Additional Resources

- [Auth0 React SDK Documentation](https://auth0.com/docs/libraries/auth0-react)
- [Auth0 Dashboard](https://manage.auth0.com/)
- [Auth0 Community](https://community.auth0.com/)