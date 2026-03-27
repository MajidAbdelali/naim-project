/* ===========================
   VERCEL WEB ANALYTICS
   =========================== */

// Import and inject Vercel Analytics
import { inject } from '@vercel/analytics';

// Initialize analytics
inject({
  mode: 'auto', // Automatically detect environment
  debug: false // Enable in development if needed
});
