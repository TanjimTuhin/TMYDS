// Anonymous authentication system for TMYDS

const USER_ID_KEY = 'tmyds_user_id';

// Generate or retrieve anonymous user ID
export const getUserId = (): string => {
  let userId = localStorage.getItem(USER_ID_KEY);
  
  if (!userId) {
    // Generate new UUID for anonymous user
    userId = crypto.randomUUID();
    localStorage.setItem(USER_ID_KEY, userId);
  }
  
  return userId;
};

// Initialize anonymous session
export const initializeAnonymousSession = async (): Promise<string> => {
  const userId = getUserId();
  
  try {
    // For now, we'll use the UUID as a simple identifier
    // In production, you might want to use Supabase auth with anonymous providers
    return userId;
  } catch (error) {
    console.error('Failed to initialize anonymous session:', error);
    return userId; // Fallback to local UUID
  }
};

// Clear user data (for privacy)
export const clearUserData = async (): Promise<void> => {
  try {
    localStorage.removeItem(USER_ID_KEY);
    // Clear any other user-related data
    localStorage.removeItem('tmyds_draft');
    
    // In production, you might also want to sign out from Supabase
    // await supabase.auth.signOut();
  } catch (error) {
    console.error('Failed to clear user data:', error);
  }
};

// Check if user exists (has visited before)
export const isReturningUser = (): boolean => {
  return localStorage.getItem(USER_ID_KEY) !== null;
};
