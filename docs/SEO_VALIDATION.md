# SEO Meta Tags and Structured Data Validation

## Overview

This document provides instructions for validating the SEO implementation on the Jomobit landing page.

## Meta Tags Implemented

### Primary Meta Tags
- ✅ Title: "Jomobit - Create Festival Posters with AI in Seconds"
- ✅ Description: Professional festival posters with AI, 500+ templates
- ✅ Keywords: festival posters, AI poster generator, social media graphics, etc.

### Open Graph Tags (Facebook)
- ✅ og:type: website
- ✅ og:url: https://jomobit.com/
- ✅ og:title: Jomobit - Create Festival Posters with AI
- ✅ og:description: Create professional festival posters in seconds
- ✅ og:image: https://jomobit.com/og-image.png

### Twitter Card Tags
- ✅ twitter:card: summary_large_image
- ✅ twitter:url: https://jomobit.com/
- ✅ twitter:title: Jomobit - Create Festival Posters with AI
- ✅ twitter:description: Create professional festival posters in seconds
- ✅ twitter:image: https://jomobit.com/twitter-card.png

### Additional SEO Tags
- ✅ Canonical URL: https://jomobit.com/
- ✅ Robots: index, follow
- ✅ Language: English
- ✅ Author: Jomobit

## Structured Data (Schema.org)

### SoftwareApplication Schema
```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Jomobit",
  "applicationCategory": "DesignApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "INR",
    "availability": "https://schema.org/InStock"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "ratingCount": "500",
    "bestRating": "5",
    "worstRating": "1"
  },
  "description": "AI-powered festival poster generator for businesses. Create professional posters in seconds with 500+ templates.",
  "url": "https://jomobit.com",
  "image": "https://jomobit.com/og-image.png",
  "author": {
    "@type": "Organization",
    "name": "Jomobit"
  },
  "featureList": [
    "500+ Festival Templates",
    "AI-Powered Generation",
    "Brand Consistency",
    "Multiple Brand Profiles",
    "Instant Downloads"
  ]
}
```

## Validation Instructions

### 1. Google Rich Results Test

**URL**: https://search.google.com/test/rich-results

**Steps**:
1. Visit the Google Rich Results Test tool
2. Enter the Jomobit landing page URL: `https://jomobit.com`
3. Click "Test URL"
4. Verify that the SoftwareApplication schema is detected
5. Check for any errors or warnings
6. Confirm that all properties are correctly parsed

**Expected Results**:
- ✅ Valid SoftwareApplication schema detected
- ✅ No errors
- ✅ All properties (name, offers, rating, description) visible
- ✅ Preview shows correct information

### 2. Schema Markup Validator

**URL**: https://validator.schema.org/

**Steps**:
1. Visit the Schema.org validator
2. Paste the structured data JSON (from above)
3. Click "Validate"
4. Verify no errors or warnings

**Expected Results**:
- ✅ Valid Schema.org markup
- ✅ No errors
- ✅ All required properties present

### 3. Facebook Sharing Debugger

**URL**: https://developers.facebook.com/tools/debug/

**Steps**:
1. Visit the Facebook Sharing Debugger
2. Enter the URL: `https://jomobit.com`
3. Click "Debug"
4. Verify Open Graph tags are correctly parsed
5. Check image preview

**Expected Results**:
- ✅ og:title displayed correctly
- ✅ og:description displayed correctly
- ✅ og:image loads and displays
- ✅ No warnings or errors

### 4. Twitter Card Validator

**URL**: https://cards-dev.twitter.com/validator

**Steps**:
1. Visit the Twitter Card Validator
2. Enter the URL: `https://jomobit.com`
3. Click "Preview card"
4. Verify card displays correctly

**Expected Results**:
- ✅ Summary card with large image
- ✅ Title and description visible
- ✅ Image loads correctly

### 5. Local Testing

**View Page Source**:
```bash
# Start the development server
npm run dev

# Open browser to http://localhost:5173
# Right-click > View Page Source
# Search for "application/ld+json" to find structured data
# Verify all meta tags are present in <head>
```

**Browser DevTools**:
1. Open DevTools (F12)
2. Go to Elements tab
3. Inspect `<head>` section
4. Verify all meta tags are present
5. Check for structured data script at end of body

## Checklist

### Meta Tags
- [x] Title tag present and descriptive
- [x] Meta description present (150-160 characters)
- [x] Meta keywords present
- [x] Open Graph tags complete
- [x] Twitter Card tags complete
- [x] Canonical URL set
- [x] Robots meta tag set

### Structured Data
- [x] Schema.org context defined
- [x] SoftwareApplication type used
- [x] Name property set
- [x] Application category set
- [x] Offers object with price
- [x] Aggregate rating with value and count
- [x] Description present
- [x] URL property set
- [x] Image property set
- [x] Author/Organization set
- [x] Feature list included

### Validation
- [ ] Google Rich Results Test passed
- [ ] Schema.org validator passed
- [ ] Facebook debugger shows correct preview
- [ ] Twitter card validator shows correct preview
- [ ] Local testing confirms all tags present

## Notes

- The structured data is placed at the end of the component (after LandingPage) to ensure it's rendered in the body
- All meta tags use react-helmet-async for proper SSR support
- Images (og-image.png, twitter-card.png) should be placed in the public folder
- Canonical URL should match the production domain
- Rating values (4.8/5 with 500 reviews) should be updated with real data when available

## Troubleshooting

### Issue: Structured data not detected
**Solution**: Ensure the script tag is in the body, not the head. Check that JSON is valid.

### Issue: Open Graph image not loading
**Solution**: Verify image exists at /og-image.png in public folder. Check image dimensions (1200x630px recommended).

### Issue: Meta tags not updating
**Solution**: Clear browser cache. Verify react-helmet-async is properly configured in main.tsx.

### Issue: Twitter card not showing
**Solution**: Ensure twitter:card is set to "summary_large_image". Verify image URL is absolute.

## References

- [Google Rich Results Test](https://search.google.com/test/rich-results)
- [Schema.org SoftwareApplication](https://schema.org/SoftwareApplication)
- [Open Graph Protocol](https://ogp.me/)
- [Twitter Cards Documentation](https://developer.twitter.com/en/docs/twitter-for-websites/cards/overview/abouts-cards)
- [React Helmet Async](https://github.com/staylor/react-helmet-async)
