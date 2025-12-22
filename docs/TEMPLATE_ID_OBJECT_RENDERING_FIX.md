# Template ID Object Rendering Fix

## Error

```
Uncaught Error: Objects are not valid as a React child (found: object with keys {images, aspectRatio, _id, name}).
If you meant to render a collection of children, use an array instead.
```

## Problem

The `templateId` field in `currentJob` was being populated as an object (with template details) instead of just a string ID. When this object was passed directly to modal components as `templateName`, React tried to render the entire object, causing the error.

## Root Cause

In the GalleryPage, when rendering modals, the code was doing:

```typescript
templateName={currentJob.templateId as string}
```

However, `currentJob.templateId` could be either:

- A string (just the ID)
- An object (populated template with `{images, aspectRatio, _id, name}`)

When it was an object, React couldn't render it as a child element.

## Solution

Added proper type checking and extraction of the template name:

### Before (Incorrect):

```typescript
<QueuedModal
  jobId={currentJobId}
  templateName={currentJob.templateId as string}
  // ...
/>

<ProcessingModal
  jobId={currentJobId}
  templateName={currentJob.templateId as string}
  // ...
/>
```

### After (Correct):

```typescript
<QueuedModal
  jobId={currentJobId}
  templateName={
    typeof currentJob.templateId === 'string'
      ? currentJob.templateId
      : (currentJob.templateId as { name?: string })?.name || 'Template'
  }
  // ...
/>

<ProcessingModal
  jobId={currentJobId}
  templateName={
    typeof currentJob.templateId === 'string'
      ? currentJob.templateId
      : (currentJob.templateId as { name?: string })?.name || 'Template'
  }
  // ...
/>
```

## Changes Made

**File**: `src/pages/GalleryPage.tsx`

**Lines Updated**:

- QueuedModal templateName prop (around line 960)
- ProcessingModal templateName prop (around line 995)

**Logic**:

1. Check if `templateId` is a string → use it directly
2. If it's an object → extract the `name` property
3. Fallback to `'Template'` if neither works

## Why This Happens

The backend API sometimes populates the `templateId` field with the full template object (using Mongoose populate) instead of just returning the ID string. This is common in MongoDB/Mongoose when relationships are populated.

## Testing

- ✅ Build successful
- ✅ ESLint passing
- ✅ TypeScript compilation successful
- ✅ No more React rendering errors

## Prevention

To prevent similar issues in the future:

1. Always check if a field that could be populated is a string or object
2. Use type guards before rendering
3. Provide fallback values for safety
4. Consider creating a utility function for extracting IDs from potentially populated fields

## Related Files

- `src/pages/GalleryPage.tsx` - Fixed
- `src/components/modals/QueuedModal.tsx` - Receives templateName as string
- `src/components/modals/ProcessingModal.tsx` - Receives templateName as string
