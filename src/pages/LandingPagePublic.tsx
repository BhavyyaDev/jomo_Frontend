/**
 * LandingPagePublic - Page wrapper for the public landing page
 * 
 * This component serves as the page-level wrapper for the landing page,
 * integrating with React Router and providing SEO meta tags.
 * 
 * Route: "/" (root URL for non-authenticated users)
 */

import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import LandingPage from '../components/landing/LandingPage';
import { initPerformanceMonitoring } from '../utils/performanceMonitor';

export const LandingPagePublic: React.FC = () => {
  // Scroll to top on mount and initialize performance monitoring
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Initialize performance monitoring for landing page
    if (import.meta.env.DEV) {
      initPerformanceMonitoring();
    }
  }, []);

  return (
    <>
      {/* SEO Meta Tags */}
      <Helmet>
        {/* Primary Meta Tags */}
        <title>Jomobit - Create Festival Posters with AI in Seconds</title>
        <meta 
          name="title" 
          content="Jomobit - Create Festival Posters with AI in Seconds" 
        />
        <meta 
          name="description" 
          content="Create professional festival posters for your business in seconds with AI. 500+ templates, automatic branding, instant downloads. Perfect for social media marketing." 
        />
        <meta 
          name="keywords" 
          content="festival posters, AI poster generator, social media graphics, business marketing, brand design, Diwali posters, Christmas posters, festival marketing" 
        />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://jomobit.com/" />
        <meta 
          property="og:title" 
          content="Jomobit - Create Festival Posters with AI" 
        />
        <meta 
          property="og:description" 
          content="Create professional festival posters in seconds with AI. Perfect for businesses and social media." 
        />
        <meta 
          property="og:image" 
          content="https://jomobit.com/og-image.png" 
        />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://jomobit.com/" />
        <meta 
          property="twitter:title" 
          content="Jomobit - Create Festival Posters with AI" 
        />
        <meta 
          property="twitter:description" 
          content="Create professional festival posters in seconds with AI." 
        />
        <meta 
          property="twitter:image" 
          content="https://jomobit.com/twitter-card.png" 
        />

        {/* Canonical URL */}
        <link rel="canonical" href="https://jomobit.com/" />

        {/* Additional SEO */}
        <meta name="robots" content="index, follow" />
        <meta name="language" content="English" />
        <meta name="author" content="Jomobit" />
      </Helmet>

      {/* Render Landing Page Container */}
      <LandingPage />
      
      {/* Structured Data for SEO - placed at end of body */}
      <script type="application/ld+json">
        {JSON.stringify({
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
        })}
      </script>
    </>
  );
};

export default LandingPagePublic;
