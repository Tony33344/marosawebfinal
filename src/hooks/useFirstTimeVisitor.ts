import { useState, useEffect } from 'react';

/**
 * Hook to manage welcome discount popup
 * @param delayMs Delay in milliseconds before showing the popup
 * @returns Object containing showPopup state and setShowPopup function
 */
export function useFirstTimeVisitor(delayMs: number = 5000) {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Paths where the popup must never interrupt the user
    const SUPPRESSED_PATH_SEGMENTS = [
      'confirm-subscription',
      'checkout',
      'cart',
      'payment',
      'order-confirmation',
      'order-success'
    ];

    const isSuppressedPath = () =>
      SUPPRESSED_PATH_SEGMENTS.some(segment => window.location.pathname.includes(segment));

    // Function to check if popup should be shown
    const checkPopupConditions = () => {
      // Never interrupt checkout/payment/order flows or the confirmation page
      if (isSuppressedPath()) {
        console.log('On suppressed page, not showing welcome popup');
        return false;
      }

      // Check if the user has already subscribed
      const hasSubscribed = localStorage.getItem('welcome_discount_shown') === 'true';
      if (hasSubscribed) {
        console.log('User already subscribed, not showing welcome popup');
        return false;
      }

      // Check if the popup is temporarily hidden
      const tempHidden = localStorage.getItem('welcome_discount_temp_hidden') === 'true';
      const tempHiddenUntil = localStorage.getItem('welcome_discount_temp_hidden_until');
      if (tempHidden && tempHiddenUntil) {
        const hiddenUntilDate = new Date(tempHiddenUntil);
        const now = new Date();

        if (now < hiddenUntilDate) {
          console.log('Welcome popup temporarily hidden until', tempHiddenUntil);
          return false;
        } else {
          // If the hiding period has expired, remove the temporary hiding flags
          localStorage.removeItem('welcome_discount_temp_hidden');
          localStorage.removeItem('welcome_discount_temp_hidden_until');
        }
      }

      // All conditions passed, show the popup
      return true;
    };

    // Check if popup should be shown
    if (checkPopupConditions()) {
      console.log('Showing welcome popup after delay...');
      const timer = setTimeout(() => {
        // Re-check at fire time: the user may have navigated into checkout since mount
        if (!isSuppressedPath()) {
          setShowPopup(true);
        }
      }, delayMs);

      return () => clearTimeout(timer);
    }
  }, [delayMs]);

  // Function to close the popup and remember the user's choice
  const closePopup = () => {
    setShowPopup(false);

    // If user closes without subscribing, remember for 7 days
    if (localStorage.getItem('welcome_discount_shown') !== 'true') {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 7);

      localStorage.setItem('welcome_discount_temp_hidden', 'true');
      localStorage.setItem('welcome_discount_temp_hidden_until', expiryDate.toISOString());
    }
  };

  // Function to force show the popup (for testing)
  const forceShowPopup = () => {
    localStorage.removeItem('welcome_discount_shown');
    localStorage.removeItem('welcome_discount_temp_hidden');
    localStorage.removeItem('welcome_discount_temp_hidden_until');
    setShowPopup(true);
  };

  // Function to clear all flags (for testing)
  const clearAllFlags = () => {
    localStorage.removeItem('welcome_discount_shown');
    localStorage.removeItem('welcome_discount_temp_hidden');
    localStorage.removeItem('welcome_discount_temp_hidden_until');
    console.log('All popup flags cleared');
    // Reload the page to apply changes
    window.location.reload();
  };

  return { showPopup, closePopup, forceShowPopup, clearAllFlags };
}
