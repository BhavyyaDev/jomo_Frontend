# API Integration - Phase 1

## ✅ Completed

### **RENDER Button API Integration**

The RENDER button in CreativeStudioModal now makes real API calls to generate posters.

---

## 🔌 Implementation Details

### **1. Added Imports**

```tsx
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import { useGenerationService } from '../../hooks/useGenerationService';
import { userProfileDataState, activeProfileIdState } from '../../state/atoms';
import { toast } from 'sonner';
```

### **2. Type Mapping**

Frontend displays user-friendly names, backend receives lowercase values:

```tsx
const mapPosterTypeToBackend = (
  type: PosterType
): 'wish' | 'awareness' | 'cta' => {
  const mapping: Record<PosterType, 'wish' | 'awareness' | 'cta'> = {
    Wishing: 'wish',
    Awareness: 'awareness',
    CTA: 'cta',
  };
  return mapping[type];
};
```

### **3. API Call Flow**

**Pre-flight Checks:**

1. ✅ Check if user has selected an active brand
   - If not → Show error toast + redirect to `/brands`
2. ✅ Check if user has at least 1 credit
   - If not → Show error toast + redirect to `/subscription?tab=plans`

**API Request:**

```tsx
const response = await generatePoster(
  activeProfileId,
  props.template.id,
  backendPosterType, // 'wish' | 'awareness' | 'cta'
  aspectRatio, // '1:1' | '9:16' | '16:9' | '4:3'
  quality, // 0.5 | 1 | 2
  'normal', // priority
  1 // count
);
```

**Success Response:**

- Shows `alert()` with job ID
- Shows success toast with job ID
- Logs job ID to console
- Resets `isSubmitting` state

**Error Response:**

- Shows error toast
- Resets `isSubmitting` state

---

## 🎯 User Experience

### **Desktop:**

1. User configures poster (type, aspect ratio, quality)
2. Clicks "RENDER" button
3. Button shows "CREATING MAGIC..." animation
4. If no brand selected → Error toast + redirect to brands page
5. If no credits → Error toast + redirect to subscription page
6. If all checks pass → API call made
7. On success → Alert popup with job ID + success toast
8. Button returns to normal state

### **Mobile:**

1. User opens template
2. Clicks "Customize Your Poster" button
3. Bottom drawer opens with config panel
4. User configures poster
5. Clicks "RENDER" button
6. Same flow as desktop

---

## 📊 API Parameters Sent

```json
{
  "brandId": "active-brand-id",
  "templateId": "template-id",
  "posterType": "wish" | "awareness" | "cta",
  "aspectRatio": "1:1" | "9:16" | "16:9" | "4:3",
  "quality": 0.5 | 1 | 2,
  "priority": "normal",
  "count": 1
}
```

---

## 🔔 Toast Notifications

### **Error Cases:**

1. **No Active Brand:**

   ```
   Error: "Please select an active brand first"
   ```

2. **No Credits:**

   ```
   Error: "You need at least 1 credit. Please upgrade your plan."
   ```

3. **API Failure:**
   ```
   Title: "Generation Failed"
   Description: "Unable to submit your request. Please try again."
   Duration: 5 seconds
   ```

### **Success Case:**

```
Title: "Poster generation started!"
Description: "Job ID: {jobId}"
Duration: 5 seconds
```

---

## 🚀 What's Next (Phase 2)

### **Not Yet Implemented:**

- ❌ Polling for job status
- ❌ Showing processing animation
- ❌ Displaying base images (4 variations)
- ❌ Enhancement workflow
- ❌ Final result display
- ❌ Download functionality

### **Phase 2 Will Add:**

1. Start polling after job creation
2. Show processing view with animated gradient
3. Display 4 base image variations when ready
4. Allow user to select one for enhancement
5. Show final enhanced image
6. Provide download button

---

## 🧪 Testing

### **Test Cases:**

**1. No Active Brand:**

- Don't select a brand
- Open modal and click RENDER
- Expected: Error toast + redirect to brands page ✅

**2. No Credits:**

- Select a brand with 0 credits
- Open modal and click RENDER
- Expected: Error toast + redirect to subscription page ✅

**3. Successful Generation:**

- Select a brand with credits
- Configure poster settings
- Click RENDER
- Expected: Alert with job ID + success toast ✅

**4. API Error:**

- Simulate API failure
- Expected: Error toast ✅

---

## 📝 Code Changes

### **Files Modified:**

1. `src/components/modals/CreativeStudioModal.tsx`
   - Added API hooks
   - Added type mapping function
   - Replaced mock `handleGenerateRequest` with real API call
   - Added pre-flight checks
   - Added error handling
   - Added success handling

### **No Breaking Changes:**

- UI remains exactly the same
- Button animations work as before
- Mobile and desktop views unchanged
- Only the backend integration is added

---

## ✨ Result

The RENDER button now makes real API calls to generate posters, with proper error handling and user feedback!
