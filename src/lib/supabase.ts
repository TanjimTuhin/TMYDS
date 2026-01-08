import { createClient } from '@supabase/supabase-js';

// These environment variables would be set in production
// For development, we'll use placeholder values
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      messages: {
        Row: {
          id: string;
          user_id: string | null;
          star_id: string;
          message_type: 'star' | 'comet' | 'silent' | 'capsule' | 'hole';
          content: string;
          sent_at: string;
          is_vault: boolean;
          distance: number;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          star_id: string;
          message_type: 'star' | 'comet' | 'silent' | 'capsule' | 'hole';
          content: string;
          sent_at?: string;
          is_vault?: boolean;
          distance: number;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          star_id?: string;
          message_type?: 'star' | 'comet' | 'silent' | 'capsule' | 'hole';
          content?: string;
          sent_at?: string;
          is_vault?: boolean;
          distance?: number;
        };
      };
      stars: {
        Row: {
          star_id: string;
          name: string;
          position_x: number;
          position_y: number;
          position_z: number;
          color: string;
          pulse_speed: number;
          created_at: string;
        };
        Insert: {
          star_id: string;
          name: string;
          position_x: number;
          position_y: number;
          position_z: number;
          color: string;
          pulse_speed: number;
          created_at?: string;
        };
        Update: {
          star_id?: string;
          name?: string;
          position_x?: number;
          position_y?: number;
          position_z?: number;
          color?: string;
          pulse_speed?: number;
          created_at?: string;
        };
      };
    };
  };
}

// Simple encryption for message content (basic obfuscation)
export const encryptMessage = (content: string): string => {
  // Simple XOR cipher with a fixed key - NOT for production use
  const key = 'tmyds-encryption-key-2024';
  let encrypted = '';
  for (let i = 0; i < content.length; i++) {
    encrypted += String.fromCharCode(
      content.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  return btoa(encrypted); // Base64 encode
};

export const decryptMessage = (encryptedContent: string): string => {
  try {
    const key = 'tmyds-encryption-key-2024';
    const decoded = atob(encryptedContent); // Base64 decode
    let decrypted = '';
    for (let i = 0; i < decoded.length; i++) {
      decrypted += String.fromCharCode(
        decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      );
    }
    return decrypted;
  } catch (error) {
    console.error('Failed to decrypt message:', error);
    return '[Encrypted message]';
  }
};
