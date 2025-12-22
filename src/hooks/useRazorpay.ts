import { useEffect, useState } from 'react';

interface UseRazorpayReturn {
  loaded: boolean;
  Razorpay: any | null;
}

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
const RAZORPAY_SCRIPT_ID = 'razorpay-checkout-js';

/**
 * Custom hook to dynamically load and manage Razorpay SDK
 * @returns {UseRazorpayReturn} Object containing loaded state and Razorpay reference
 */
export function useRazorpay(): UseRazorpayReturn {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [Razorpay, setRazorpay] = useState<any | null>(null);

  useEffect(() => {
    // Check if Razorpay key is configured
    const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!razorpayKeyId || razorpayKeyId === 'rzp_test_xxxxxxxxxx') {
      console.warn(
        'Razorpay Key ID not configured. Razorpay SDK will not be loaded.'
      );
      setLoaded(false);
      setRazorpay(null);
      return;
    }

    // Check if Razorpay is already loaded on the window object
    if (window.Razorpay) {
      setLoaded(true);
      setRazorpay(() => window.Razorpay);
      return;
    }

    // Check if script tag already exists in the document
    const existingScript = document.getElementById(RAZORPAY_SCRIPT_ID);
    if (existingScript) {
      // Script is being loaded, wait for it
      const handleScriptLoad = () => {
        if (window.Razorpay) {
          setLoaded(true);
          setRazorpay(() => window.Razorpay);
        }
      };

      existingScript.addEventListener('load', handleScriptLoad);
      return () => {
        existingScript.removeEventListener('load', handleScriptLoad);
      };
    }

    // Create and append script tag
    const script = document.createElement('script');
    script.id = RAZORPAY_SCRIPT_ID;
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;

    // Handle script load success
    const handleLoad = () => {
      if (window.Razorpay) {
        setLoaded(true);
        setRazorpay(() => window.Razorpay);
      } else {
        console.error(
          'Razorpay SDK loaded but Razorpay object not found on window'
        );
        setLoaded(false);
      }
    };

    // Handle script load error
    const handleError = (error: Event) => {
      console.error('Failed to load Razorpay SDK:', error);
      setLoaded(false);
      setRazorpay(null);
    };

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);

    // Append script to document body
    document.body.appendChild(script);

    // Cleanup function to remove event listeners and script on unmount
    return () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);

      // Remove script from DOM if it exists
      const scriptElement = document.getElementById(RAZORPAY_SCRIPT_ID);
      if (scriptElement && scriptElement.parentNode) {
        scriptElement.parentNode.removeChild(scriptElement);
      }
    };
  }, []);

  return { loaded, Razorpay };
}

// Extend Window interface to include Razorpay
declare global {
  interface Window {
    Razorpay: any;
  }
}
