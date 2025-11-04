# Detailed Problem Statement: JOMO Profile Creation Flow

## 📋 Executive Summary

Redesign and implement a comprehensive, user-friendly profile creation flow for JOMO that guides small business owners through creating their brand profile with AI-powered suggestions, zero design knowledge required, and seamless data persistence.

---

## 🎯 Project Objectives

### Primary Goals

1. Create an intuitive 12-step onboarding flow for profile creation
2. Implement AI-powered suggestions at each step
3. Build a responsive component architecture
4. Ensure seamless API integration with real-time data persistence
5. Support both light and dark mode themes
6. Enable profile viewing, editing, and creation workflows

### User Experience Goals

- Make profile creation effortless for non-technical users
- Provide smart defaults and suggestions
- Enable data persistence across page reloads
- Show live previews throughout the process
- Support mobile-first responsive design

---

## 🏗️ Component Architecture Breakdown

### 1. **ProfileFlowContainer** (Parent Component)

**Purpose:** Orchestrates the entire flow, manages state, handles API calls

**Responsibilities:**

- Manage global form state
- Handle step navigation
- Coordinate API calls
- Manage data persistence (localStorage/sessionStorage)
- Handle light/dark theme context

**State Management:**

```javascript
{
  currentStep: number,
  formData: ProfileFormData,
  isLoading: boolean,
  isSaving: boolean,
  isDirty: boolean,
  mode: 'create' | 'edit' | 'view',
  profileId: string | null
}
```

---

### 2. **Step Components** (Individual)

#### **Step0_Welcome**

- Welcome screen with feature highlights
- No form inputs
- Navigation to Step 1

#### **Step1_NicheSelection**

- Grid of industry categories with icons
- Single selection (radio behavior)
- Auto-advance on selection
- **API Call:** None (client-side only)

#### **Step2_BusinessName**

- Text input for business name
- AI suggestion chips (fetched from API based on niche)
- **API Call:** `POST /api/suggestions/business-names` with niche
- **Auto-save:** Debounced input to localStorage

#### **Step3_Tagline**

- Text input for tagline
- AI suggestion list (fetched from API based on niche + business name)
- **API Call:** `POST /api/suggestions/taglines`
- **Auto-save:** Debounced input

#### **Step4_Description**

- Textarea for description
- Character count indicator
- Tips/placeholder text
- **Auto-save:** Debounced input

#### **Step5_LogoChoice**

- Two options: Upload or AI Generate
- Branch decision point
- No API call yet

#### **Step6_LogoUploadOrGenerate**

- **If Upload:** File upload component with drag-drop
  - **API Call:** `POST /api/upload/logo` (multipart/form-data)
- **If Generate:** Style selection grid
  - **API Call:** `POST /api/generate/logo` with style + businessName

#### **Step7_ColorPaletteChoice**

- Two options: I have colors / Suggest colors
- Branch decision point

#### **Step8_ColorPalette**

- **If Custom:** Simplified color picker (3 colors)
  - Large color input buttons
  - Live preview cards
- **If Suggested:** Pre-made palette grid
  - **API Call:** `GET /api/suggestions/color-palettes?niche={niche}`
- **Auto-save:** Immediate on color change

#### **Step9_FontSelection**

- Font pair selection grid
- Live preview with business name + tagline
- **API Call:** `GET /api/suggestions/font-pairs` (cached)
- **Auto-save:** Immediate on selection

#### **Step10_ProductsServices**

- Chiplet input with add/remove
- AI suggestion chips based on niche
- Manual text input with Enter key
- **API Call:** `GET /api/suggestions/products?niche={niche}`
- **Auto-save:** On add/remove product

#### **Step11_Address**

- Multi-field form (street, city, state, pincode, country)
- State dropdown with Indian states
- Optional section (skip button)
- **Auto-save:** Debounced on each field

#### **Step12_Preview**

- Brand kit preview layout
- Sample social media post mockup
- Edit and Create Profile buttons
- **Final API Call:** `POST /api/profiles` or `PUT /api/profiles/{id}`

---

### 3. **Shared Components**

#### **StepLayout**

```jsx
<StepLayout
  icon={<IconComponent />}
  title='Step Title'
  description='Step description'
  currentStep={number}
  totalSteps={12}
  onBack={handleBack}
  onNext={handleNext}
  canProceed={boolean}
  showSkip={boolean}
>
  {children}
</StepLayout>
```

#### **ProgressIndicator**

- Dots showing progress (1-12)
- Current step highlighted
- Previous steps filled

#### **SuggestionChip**

```jsx
<SuggestionChip
  label='Suggestion text'
  onClick={handleClick}
  selected={boolean}
  icon={<Icon />}
/>
```

#### **ColorPreviewCard**

```jsx
<ColorPreviewCard
  color='#hexcode'
  label='Primary Color'
  previewText='Sample text'
/>
```

#### **ProductChiplet**

```jsx
<ProductChiplet
  label='Product name'
  onRemove={handleRemove}
  suggested={boolean}
/>
```

#### **FormInput** (Wrapper)

- Standardized input styling for both themes
- Label, error state, helper text
- Dark/light mode support

---

## 🎨 Theme Implementation

### Theme Variables to Study

```javascript
// Analyze current application's:
{
  light: {
    background: string,
    surface: string,
    text: string,
    textSecondary: string,
    border: string,
    primary: string,
    primaryHover: string,
    // ... etc
  },
  dark: {
    // Same structure
  }
}
```

### Requirements

1. **Study:** Analyze existing theme configuration in the app
2. **Extract:** Color values, spacing, typography from current design system
3. **Apply:** Use theme tokens consistently across all profile flow components
4. **Test:** Both light and dark modes on all steps

---

## 📱 Responsive Design Requirements

### Breakpoints

- **Mobile:** < 640px (sm)
- **Tablet:** 640px - 1024px (md/lg)
- **Desktop:** > 1024px (xl)

### Mobile Optimizations

- Stack layouts vertically
- Larger touch targets (min 44px)
- Single column grids become full width
- Bottom sheet navigation for long forms
- Sticky next/back buttons at bottom
- Reduce padding/spacing appropriately
- Font size adjustments

### Testing Required

- iPhone SE (375px width)
- iPhone 12/13 (390px)
- Android standard (360px)
- iPad (768px)
- Desktop (1920px)

---

## 🔌 API Integration Specification

### API Endpoints Required

#### 1. **Suggestions Endpoints**

```
POST /api/suggestions/business-names
Body: { niche: string }
Response: { suggestions: string[] }

POST /api/suggestions/taglines
Body: { niche: string, businessName: string }
Response: { suggestions: string[] }

GET /api/suggestions/color-palettes?niche={niche}
Response: { palettes: ColorPalette[] }

GET /api/suggestions/font-pairs
Response: { fontPairs: FontPair[] }

GET /api/suggestions/products?niche={niche}
Response: { products: string[] }
```

#### 2. **Upload Endpoints**

```
POST /api/upload/logo
Content-Type: multipart/form-data
Body: FormData with file
Response: { url: string, id: string }
```

#### 3. **Profile Endpoints**

```
POST /api/profiles
Body: ProfileFormData
Response: { profile: Profile, id: string }

PUT /api/profiles/{id}
Body: Partial<ProfileFormData>
Response: { profile: Profile }

GET /api/profiles/{id}
Response: { profile: Profile }

GET /api/profiles
Response: { profiles: Profile[] }
```

### API Integration Pattern

```javascript
// Auto-save pattern (debounced)
useEffect(() => {
  const timer = setTimeout(() => {
    if (formData.isDirty) {
      saveToLocalStorage(formData);
      // Optionally: saveToAPI(formData, 'draft');
    }
  }, 1000);
  return () => clearTimeout(timer);
}, [formData]);

// Step completion API call
const handleStepComplete = async () => {
  setIsSaving(true);
  try {
    await api.post('/api/profiles/draft', {
      step: currentStep,
      data: formData,
    });
    nextStep();
  } catch (error) {
    // Handle error
  } finally {
    setIsSaving(false);
  }
};
```

---

## 💾 Data Persistence Strategy

### Local Storage Schema

```javascript
const STORAGE_KEY = 'jomo_profile_draft';

interface StoredProfileDraft {
  formData: ProfileFormData,
  currentStep: number,
  timestamp: number,
  mode: 'create' | 'edit',
  profileId?: string
}
```

### Persistence Rules

1. **On Input Change:** Debounce (1 second) → Save to localStorage
2. **On Step Navigation:** Immediate save to localStorage
3. **On Page Load:**
   - Check localStorage for draft
   - If found and < 24 hours old: Restore state
   - If found and > 24 hours old: Prompt user to resume or start fresh
4. **On Form Submit:**
   - Submit to API
   - On success: Clear localStorage
   - Redirect to profile view
5. **On Explicit Cancel:** Clear localStorage and redirect

### Implementation

```javascript
// Save draft
const saveDraft = data => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      formData: data,
      currentStep: step,
      timestamp: Date.now(),
      mode: 'create',
    })
  );
};

// Load draft
const loadDraft = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  const draft = JSON.parse(stored);
  const age = Date.now() - draft.timestamp;
  const is24HoursOld = age > 24 * 60 * 60 * 1000;

  if (is24HoursOld) {
    // Prompt user
    return { draft, expired: true };
  }
  return { draft, expired: false };
};

// Clear draft
const clearDraft = () => {
  localStorage.removeItem(STORAGE_KEY);
};
```

---

## 🛣️ Route Structure

### New Routes Required

```javascript
// Profile Flow Routes
/profiles/new              // Create new profile (Step 0)
/profiles/new/:step        // Specific step in creation
/profiles/:id/edit         // Edit existing profile
/profiles/:id/edit/:step   // Specific step in editing
/profiles/:id              // View profile (read-only)
/profiles                  // List all profiles
```

### Route Configuration

```javascript
{
  path: '/profiles',
  element: <ProfilesLayout />,
  children: [
    {
      index: true,
      element: <ProfilesList />
    },
    {
      path: 'new',
      element: <ProfileFlowContainer mode="create" />,
      children: [
        { path: ':step', element: <ProfileFlowContainer /> }
      ]
    },
    {
      path: ':id',
      element: <ProfileView />
    },
    {
      path: ':id/edit',
      element: <ProfileFlowContainer mode="edit" />,
      children: [
        { path: ':step', element: <ProfileFlowContainer /> }
      ]
    }
  ]
}
```

### Navigation Logic

```javascript
// Navigate to specific step
navigate(`/profiles/new/${stepNumber}`);

// Navigate with state
navigate('/profiles/new', {
  state: { resumeDraft: true },
});

// Navigate to preview after edit
navigate(`/profiles/${profileId}`, {
  state: { showSuccessMessage: true },
});
```

---

## 🔄 Edit Flow Implementation

### Requirements

1. **Load Existing Data:** Fetch profile data on mount
2. **Pre-fill Forms:** Populate all fields with existing values
3. **Allow Navigation:** Jump to any step directly
4. **Track Changes:** Mark dirty fields for API updates
5. **Preview Changes:** Show before/after comparison
6. **Save Options:** Save draft or publish changes

### Edit Mode Differences

- Show "Save Changes" instead of "Create Profile"
- Allow direct step navigation (not sequential)
- Show "Cancel" button that reverts changes
- Display last updated timestamp
- Highlight changed fields

### Implementation Pattern

```javascript
const ProfileFlowContainer = ({ mode }) => {
  const { id } = useParams();

  useEffect(() => {
    if (mode === 'edit' && id) {
      // Load existing profile
      fetchProfile(id).then(data => {
        setFormData(data);
        setOriginalData(data); // For dirty checking
      });
    } else if (mode === 'create') {
      // Check for draft
      const draft = loadDraft();
      if (draft && !draft.expired) {
        // Prompt to resume
        showResumeDialog(draft);
      }
    }
  }, [mode, id]);

  // ... rest of logic
};
```

---

## 📊 Data Flow Diagram

```
User Input → Component State → Debounce → localStorage
                ↓
         Validation Check
                ↓
       Step Complete Event
                ↓
         API Call (Draft Save)
                ↓
         Navigation to Next Step
                ↓
    [Repeat for all steps]
                ↓
         Final Submit (Step 12)
                ↓
    POST /api/profiles (Create)
    or PUT /api/profiles/:id (Edit)
                ↓
         Clear localStorage
                ↓
    Navigate to Profile View
```

---

## ✅ Implementation Checklist

### Phase 1: Setup & Architecture

- [ ] Create component file structure
- [ ] Set up route configuration
- [ ] Create shared component library
- [ ] Implement theme integration
- [ ] Set up state management (Context/Redux)

### Phase 2: Core Components

- [ ] Build StepLayout wrapper
- [ ] Build ProgressIndicator
- [ ] Build FormInput components
- [ ] Build SuggestionChip component
- [ ] Build all 13 step components

### Phase 3: Data & API

- [ ] Implement localStorage persistence
- [ ] Create API service layer
- [ ] Implement auto-save debouncing
- [ ] Handle API error states
- [ ] Implement draft resume logic

### Phase 4: Responsive Design

- [ ] Mobile layouts for all steps
- [ ] Tablet optimizations
- [ ] Touch target sizing
- [ ] Test on real devices

### Phase 5: Edit Flow

- [ ] Load existing profile data
- [ ] Pre-fill form fields
- [ ] Dirty state tracking
- [ ] Cancel/Revert functionality

### Phase 6: Testing & Polish

- [ ] Light/dark mode testing
- [ ] API integration testing
- [ ] Data persistence testing
- [ ] Mobile responsiveness testing
- [ ] Accessibility audit
- [ ] Performance optimization

---

## 🚧 Before Implementation - Questions & Discussion

### 1. **API Integration Questions**

- [ ] Do we have existing API endpoints or need to create them?
- [ ] Should auto-save be to API (drafts) or localStorage only?
- [ ] What's the error handling strategy for failed API calls?
- [ ] Rate limiting considerations for AI suggestions?
- [ ] Should we implement optimistic updates?

### 2. **State Management Questions**

- [ ] Use Context API, Redux, or Zustand for global state?
- [ ] Should form state be in URL params for shareability?
- [ ] How to handle concurrent editing (if applicable)?

### 3. **UX/UI Questions**

- [ ] Should we show a "Resume Draft" modal on page load?
- [ ] Confirmation dialog before clearing draft?
- [ ] Loading states design (skeleton screens or spinners)?
- [ ] Toast notifications for auto-save success?
- [ ] Should users be able to skip steps and come back?

### 4. **Technical Questions**

- [ ] Existing layout component to wrap profile flow?
- [ ] File upload size limits and validation?
- [ ] Image optimization (compression, format conversion)?
- [ ] Logo generation: client-side or server-side?
- [ ] Browser support requirements (IE11?)?

### 5. **Deployment Questions**

- [ ] Staging environment for testing?
- [ ] Feature flag for gradual rollout?
- [ ] Analytics tracking requirements?
- [ ] A/B testing different flows?

---

## 📝 Proposed Implementation Approach

### **Approach A: Incremental (Recommended)**

1. **Week 1:** Component architecture + Step 0-4
2. **Week 2:** Steps 5-8 + Theme integration
3. **Week 3:** Steps 9-12 + Preview
4. **Week 4:** API integration + Data persistence
5. **Week 5:** Edit flow + Route structure
6. **Week 6:** Responsive design + Testing
7. **Week 7:** Bug fixes + Polish

### **Approach B: Vertical Slice**

1. Build complete flow for one happy path first
2. Add error handling and edge cases
3. Add edit flow
4. Add responsive design
5. Polish and optimize

---

## 🎯 Success Criteria

1. ✅ Users can complete profile creation in < 5 minutes
2. ✅ No data loss on page refresh
3. ✅ Works on mobile devices (375px width)
4. ✅ All API calls handled with proper loading/error states
5. ✅ Both light and dark modes supported
6. ✅ Edit flow allows modification of existing profiles
7. ✅ Preview shows accurate brand representation
8. ✅ Accessible (WCAG 2.1 AA compliance)

---

## 🤔 **YOUR INPUT NEEDED**

Please review and answer:

1. **Which state management solution should we use?**
2. **Should auto-save go to API or localStorage only?**
3. **Do you prefer Approach A (Incremental) or B (Vertical Slice)?**
4. **Are there existing API endpoints or do we mock them initially?**
5. **Any specific design system/component library preferences?**
6. **Timeline expectations?**
7. **Any additional features or modifications to the flow?**

Once you approve the approach and answer these questions, I'll proceed with detailed implementation! 🚀
