import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "689953f0491c2384f65e30c9", 
  requiresAuth: true // Ensure authentication is required for all operations
});
