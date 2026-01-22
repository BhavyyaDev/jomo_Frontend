# React Native Conversion Guide - Jomobit Frontend

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Summary](#architecture-summary)
3. [Third-Party Integrations](#third-party-integrations)
4. [API Endpoints](#api-endpoints)
5. [State Management](#state-management)
6. [Navigation Structure](#navigation-structure)
7. [Component Mapping](#component-mapping)
8. [Platform-Specific Considerations](#platform-specific-considerations)

---

## Project Overview

**Application Name:** Jomobit - AI-Powered Poster Generation Platform

**Tech Stack (Web):**

- React 18.3.1
- TypeScript 5.8.3
- Vite 7.0.4
- Recoil (State Management)
- React Router DOM 7.7.1
- Tailwind CSS 3.4.17
- Auth0 React SDK
- Razorpay Payment Gateway
- Supabase (Lead Capture)
- ImageKit (Image Management)

**Core Functionality:**

- AI-powered poster generation for festivals and businesses
- Brand/Business profile management
- Template browsing and selection
- Subscription management (Razorpay)
- Credit-based generation system
- Gallery for generated posters
- Trial mode for guest users

---

## Architecture Summary

### Application Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (Button, Card, Modal, etc.)
│   ├── layout/         # Layout components (Sidebar, Header, etc.)
│   ├── brands/         # Brand creation flow components
│   ├── dashboard/      # Dashboard widgets
│   ├── landing/        # Landing page components
│   ├── modals/         # Modal components
│   └── trial/          # Trial mode components
├── pages/              # Page-level components
├── services/           # API service layer
├── hooks/              # Custom React hooks
├── state/              # Recoil state management
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── contexts/           # React contexts
```

### Key Design Patterns

1. **Service Layer Pattern**: All API calls abstracted in service files
2. **Custom Hooks**: Business logic encapsulated in hooks
3. **Atomic State Management**: Recoil atoms and selectors
4. **Component Composition**: Highly modular component structure
5. **Type Safety**: Comprehensive TypeScript types

---

## Third-Party Integrations

### 1. Auth0 Authentication

**Purpose:** User authentication and authorization

**Configuration:**

```typescript
// Environment Variables
VITE_AUTH0_DOMAIN=your-auth0-domain.auth0.com
VITE_AUTH0_CLIENT_ID=your-auth0-client-id
VITE_AUTH0_AUDIENCE=https://your-api-audience.example.com
VITE_AUTH0_REDIRECT_URI=http://localhost:4040/callback
```

**Implementation:**

- Provider: `Auth0ProviderWithNavigate` (src/auth0-provider-with-navigate.tsx)
- Hook: `useAuth0()` from `@auth0/auth0-react`
- Features:
  - Login with redirect
  - Token management (cached)
  - Guest user job syncing
  - Role-based access control

**React Native Migration:**

- Use `react-native-auth0` package
- Implement deep linking for callback
- Handle token storage with AsyncStorage
- Implement biometric authentication (optional)

### 2. Razorpay Payment Gateway

**Purpose:** Subscription payments

**Configuration:**

```typescript
VITE_RAZORPAY_KEY_ID = rzp_test_xxxxxxxxxx;
```

**Implementation:**

- Hook: `useRazorpay` (src/hooks/useRazorpay.ts)
- Service: `subscriptionService` (src/services/subscriptionService.ts)
- Features:
  - Subscription creation
  - Payment verification
  - Plan upgrades/downgrades
  - Cancellation

**React Native Migration:**

- Use `react-native-razorpay` package
- Implement native payment UI
- Handle payment callbacks
- Test with Razorpay test cards

### 3. Supabase

**Purpose:** Lead capture (email/phone collection)

**Configuration:**

```typescript
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your-supabase-anon-key
```

**Implementation:**

- Client: `supabase` (src/lib/supabase.ts)
- Function: `saveLead()`
- Table: `leads`

**React Native Migration:**

- Use `@supabase/supabase-js` (same package)
- No changes needed for API calls
- Consider offline support with AsyncStorage

### 4. ImageKit

**Purpose:** Image upload and optimization

**Implementation:**

- Utility: `handleImageKitUpload` (src/utils/imageKit.ts)
- Used for logo uploads in brand creation

**React Native Migration:**

- Use `react-native-image-picker` for image selection
- Implement multipart/form-data upload
- Handle image compression before upload
- Use `react-native-fast-image` for optimized image display

---

## API Endpoints

### Base URL

```typescript
VITE_API_BASE_URL=http://localhost:3000
```

### Authentication Endpoints

```
POST   /api/auth/profile              # Get user profile with credits
POST   /api/auth/sync-guest-job       # Sync guest user jobs after signup
```

### Brand/Profile Endpoints

```
GET    /api/profiles                  # Get all profiles (paginated)
GET    /api/profiles/search           # Search profiles
POST   /api/profiles                  # Create profile
PUT    /api/profiles/:id              # Update profile
DELETE /api/profiles/:id              # Delete profile
```

### Template Endpoints

```
GET    /api/templates                 # Get templates (with filters)
GET    /api/templates/tags/typeahead  # Tag suggestions
GET    /api/trial/templates           # Get trial templates
```

### Generation Endpoints

```
POST   /api/posters/generate          # Generate poster
POST   /api/posters/enhance           # Enhance image
GET    /api/posters/:id               # Get job status
GET    /api/posters/history           # Get generation history
POST   /api/jobs/:id/retry            # Retry failed job
POST   /api/jobs/:id/cancel           # Cancel job
GET    /api/jobs/:id/download         # Download poster
```

### Subscription Endpoints

```
GET    /api/plans                     # Get available plans
GET    /api/subscriptions/current     # Get current subscription
POST   /api/subscriptions/create      # Create subscription
POST   /api/subscriptions/verify      # Verify payment
POST   /api/subscriptions/upgrade     # Upgrade/downgrade
POST   /api/subscriptions/cancel      # Cancel subscription
GET    /api/subscriptions/billing-history  # Get billing history
```

### Suggestion Endpoints (AI-powered)

```
POST   /api/suggestions/business-names     # Get business name suggestions
POST   /api/suggestions/taglines           # Get tagline suggestions
POST   /api/suggestions/color-palettes     # Get color palette suggestions
POST   /api/suggestions/font-pairs         # Get font pair suggestions
POST   /api/suggestions/products           # Get product suggestions
POST   /api/suggestions/generate/logo      # Generate logo
```

### Trial Endpoints (Guest Users)

```
GET    /api/trial/templates           # Get trial templates
POST   /api/trial/generate            # Generate trial poster
GET    /api/trial/jobs/:id            # Get trial job status
```

---

## State Management

### Recoil Atoms (Global State)

#### User & Auth State

```typescript
// src/state/atoms.ts

authState: {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
}

userProfileDataState: {
  user: { id, email, roles, permissions, ... }
  credits: { availableCredits, totalCredits, ... }
  brands: { count }
  plan: { name, brands_limit, tier }
}

creditBalanceState: number
```

#### Brand/Profile State

```typescript
businessProfilesState: BusinessProfile[]
activeProfileIdState: { id: string, name: string } | null
selectedProfileState: BusinessProfile | null
brandFormState: BrandFormData
brandCurrentStepState: number
```

#### Template State

```typescript
templatesState: Template[]
templateFiltersState: TemplateFilters
templateLoadingState: boolean
selectedTemplateState: Template | null
```

#### Gallery State

```typescript
galleryItemsState: GalleryItem[]
galleryFiltersState: GalleryFilters
galleryLoadingState: boolean
selectedGalleryItemState: GalleryItem | null
galleryStatusCountsState: { pending, processing, completed, failed, total }
```

#### Generation State

```typescript
generationJobsState: GenerationJob[]
```

#### Subscription State

```typescript
subscriptionState: Subscription | null;
```

#### Theme State

```typescript
themeState: 'light' | 'dark';
```

### Recoil Selectors (Derived State)

```typescript
availableCreditsSelector       # Credits minus reserved
userPlanSelector              # Current plan
profileCountSelector          # Number of profiles
canCreateProfileSelector      # Can create more profiles
activeGenerationJobsSelector  # Active jobs
completedGenerationJobsSelector  # Completed jobs
isAuthenticatedSelector       # Auth status
isAdminSelector              # Admin check
```

---

## Navigation Structure

### Route Hierarchy

```
/ (Landing)
├── /login
├── /callback (Auth0 redirect)
├── /trial (Guest user trial)
├── /auth-redirect (Post-auth routing)
│
├── /home (Authenticated Home)
├── /dashboard
├── /templates
├── /generate
├── /gallery
├── /subscription
│
├── /brands
│   ├── /brands/new
│   ├── /brands/new/:step
│   ├── /brands/:id
│   ├── /brands/:id/edit
│   └── /brands/:id/edit/:step
│
└── /admin (Admin only)
```

### Protected Routes

- All routes except `/`, `/login`, `/trial`, `/callback` require authentication
- `/admin` requires admin role
- Post-authentication, users are redirected to `/auth-redirect` which determines the next route based on profile status

---

## Component Mapping

See separate file: `COMPONENT_MAPPING.md`

---

## Platform-Specific Considerations

### 1. Navigation

**Web:** React Router DOM
**React Native:** React Navigation

- Stack Navigator for main flow
- Tab Navigator for bottom navigation
- Drawer Navigator for sidebar (optional)

### 2. Styling

**Web:** Tailwind CSS
**React Native:** StyleSheet or styled-components

- Create design system with consistent spacing, colors, typography
- Use React Native Paper or NativeBase for UI components
- Implement responsive design with Dimensions API

### 3. Image Handling

**Web:** `<img>` tags, lazy loading
**React Native:** `<Image>` component, `react-native-fast-image`

- Implement image caching
- Handle different screen densities (@2x, @3x)
- Optimize image sizes for mobile

### 4. Forms

**Web:** HTML forms, react-hook-form
**React Native:** TextInput, react-hook-form (compatible)

- Implement keyboard avoiding view
- Handle input focus management
- Add input validation UI

### 5. Modals

**Web:** Portal-based modals
**React Native:** Modal component

- Use React Native Modal
- Implement gesture handlers for dismissal
- Handle safe area insets

### 6. File Upload

**Web:** File input, drag-and-drop
**React Native:** react-native-image-picker, react-native-document-picker

- Request camera/gallery permissions
- Implement image cropping
- Handle file size limits

### 7. Payments

**Web:** Razorpay web checkout
**React Native:** react-native-razorpay

- Implement native payment UI
- Handle payment callbacks
- Test thoroughly with test cards

### 8. Authentication

**Web:** Auth0 React SDK
**React Native:** react-native-auth0

- Implement deep linking
- Handle token refresh
- Implement biometric authentication

### 9. Offline Support

**Web:** Limited
**React Native:** Essential

- Implement AsyncStorage for caching
- Queue API requests when offline
- Sync when connection restored

### 10. Push Notifications

**Web:** Not implemented
**React Native:** react-native-firebase or OneSignal

- Notify when generation complete
- Notify on subscription changes
- Handle notification permissions

---

## Next Steps

1. Review `COMPONENT_MAPPING.md` for detailed component conversion
2. Review `API_INTEGRATION.md` for API implementation details
3. Review `STATE_MANAGEMENT_RN.md` for Recoil in React Native
4. Set up React Native project with TypeScript
5. Install required dependencies
6. Implement authentication flow
7. Build core navigation structure
8. Convert UI components
9. Implement API services
10. Test on iOS and Android devices

---

**Document Version:** 1.0
**Last Updated:** January 2026
**Author:** AI Assistant
