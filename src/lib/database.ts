import { supabase, encryptMessage } from './supabase';
import { getUserId } from './auth';

// Message types
export type MessageType = 'star' | 'comet' | 'silent' | 'capsule' | 'hole';

// Star data interface
export interface StarData {
  star_id: string;
  name: string;
  position_x: number;
  position_y: number;
  position_z: number;
  color: string;
  pulse_speed: number;
}

// Message data interface
export interface MessageData {
  id: string;
  user_id: string | null;
  star_id: string;
  message_type: MessageType;
  content: string;
  sent_at: string;
  is_vault: boolean;
  distance: number;
  is_reply?: boolean;
}

// Save a message to the database
export const saveMessage = async (
  starId: string,
  messageType: MessageType,
  content: string,
  distance: number,
  isVault: boolean = false
): Promise<{ success: boolean; error?: string; messageId?: string }> => {
  try {
    const userId = getUserId();
    const encryptedContent = encryptMessage(content);
    
    const { data, error } = await supabase
      .from('messages')
      .insert({
        user_id: userId,
        star_id: starId,
        message_type: messageType,
        content: encryptedContent,
        distance: distance,
        is_vault: isVault,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error saving message:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data.id };
  } catch (error) {
    console.error('Unexpected error saving message:', error);
    return { success: false, error: 'Failed to save message' };
  }
};

// Get messages for a specific star
export const getStarMessages = async (starId: string): Promise<MessageData[]> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('star_id', starId)
      .order('sent_at', { ascending: false });

    if (error) {
      console.error('Error fetching star messages:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Unexpected error fetching star messages:', error);
    return [];
  }
};

// Get all messages for current user
export const getUserMessages = async (): Promise<MessageData[]> => {
  try {
    const userId = getUserId();
    
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('user_id', userId)
      .order('sent_at', { ascending: false });

    if (error) {
      console.error('Error fetching user messages:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Unexpected error fetching user messages:', error);
    return [];
  }
};

// Save star data to database
export const saveStar = async (starData: Omit<StarData, 'created_at'>): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase
      .from('stars')
      .upsert(starData, {
        onConflict: 'star_id'
      });

    if (error) {
      console.error('Error saving star:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Unexpected error saving star:', error);
    return { success: false, error: 'Failed to save star' };
  }
};

// Get all stars from database
export const getAllStars = async (): Promise<StarData[]> => {
  try {
    const { data, error } = await supabase
      .from('stars')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching stars:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Unexpected error fetching stars:', error);
    return [];
  }
};

// Delete all user data (for privacy)
export const deleteAllUserData = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    const userId = getUserId();
    
    // Delete all messages from this user
    const { error: messageError } = await supabase
      .from('messages')
      .delete()
      .eq('user_id', userId);

    if (messageError) {
      console.error('Error deleting user messages:', messageError);
      return { success: false, error: messageError.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Unexpected error deleting user data:', error);
    return { success: false, error: 'Failed to delete user data' };
  }
};

// Validate message content
export const validateMessage = (content: string): { isValid: boolean; error?: string } => {
  if (!content.trim()) {
    return { isValid: false, error: 'Message cannot be empty' };
  }
  
  if (content.length > 500) {
    return { isValid: false, error: 'Message is too long (max 500 characters)' };
  }
  
  // Basic content validation
  const forbiddenWords = ['password', 'credit card', 'ssn', 'social security'];
  const lowerContent = content.toLowerCase();
  
  for (const word of forbiddenWords) {
    if (lowerContent.includes(word)) {
      return { isValid: false, error: 'Message contains sensitive information' };
    }
  }
  
  return { isValid: true };
};
