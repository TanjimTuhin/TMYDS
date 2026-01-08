# Database Setup Guide for TMYDS

This guide explains how to set up the Supabase database for TMYDS.

## Prerequisites

- A Supabase account (free tier is sufficient)
- Node.js and npm installed

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" 
3. Sign up/login to your account
4. Create a new organization (if needed)
5. Create a new project:
   - **Project Name**: `tmyds` (or your preferred name)
   - **Database Password**: Generate a strong password and save it
   - **Region**: Choose the closest region to your users
6. Wait for the project to be created (2-3 minutes)

## Step 2: Set Up Database Schema

1. In your Supabase project, go to the **SQL Editor**
2. Click **"New query"**
3. Copy the contents of `database-schema.sql` from this repository
4. Paste it into the SQL editor
5. Click **"Run"** to execute the schema

This will create:
- `stars` table - stores star information
- `messages` table - stores user messages
- Proper indexes and RLS policies

## Step 3: Get Your Credentials

1. In Supabase, go to **Project Settings** → **API**
2. Copy the **Project URL** and **anon public** key
3. Create a file called `.env.local` in your project root
4. Add your credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 4: Test the Connection

1. Restart your development server:
   ```bash
   npm run dev
   ```
2. Open the app and try sending a message
3. Check the browser console for any database errors
4. In Supabase, go to **Table Editor** → **messages** to see saved messages

## Database Schema Overview

### Stars Table
- `star_id`: Unique identifier for each star
- `name`: Poetic generated name (e.g., "Andara-7", "The Weeping Star")
- `position_x/y/z`: 3D coordinates in the galaxy
- `color`: Star color (hex code)
- `pulse_speed`: Animation speed for heartbeat effect

### Messages Table
- `id`: Unique message identifier
- `user_id`: Optional user ID (anonymous users can be null)
- `star_id`: Which star the message was sent to
- `message_type`: Type of message (star, comet, silent, capsule, hole)
- `content`: Encrypted message content
- `sent_at`: When the message was sent
- `is_vault`: Whether this is a vault message
- `distance`: Distance to star in light-years

## Security Features

### Row Level Security (RLS)
- Anyone can read star data
- Anyone can insert messages (anonymous friendly)
- Users can only read their own messages
- Service role has full access for admin functions

### Message Encryption
- Messages are encrypted client-side before storage
- Uses XOR cipher with obfuscation (NOT for production secrets)
- Production should use proper encryption libraries

### Privacy Features
- Anonymous users can send messages without accounts
- Users can delete all their data
- No tracking or analytics built-in

## Development Without Supabase

The app will work with placeholder credentials:
- Messages will be logged to console instead of saved
- All UI features remain functional
- Perfect for development and testing

## Production Considerations

1. **Upgrade Encryption**: Replace the simple XOR cipher with proper encryption
2. **Add Rate Limiting**: Prevent spam messages
3. **Monitor Usage**: Track database usage and costs
4. **Backup Strategy**: Regular database backups
5. **Content Moderation**: Consider adding content filters

## Troubleshooting

### "Invalid API key" Error
- Check your `.env.local` file has correct credentials
- Ensure the URL includes `https://`
- Verify the anon key is copied correctly

### "Permission denied" Error
- Run the database schema setup again
- Check RLS policies in Supabase
- Ensure tables exist in the Table Editor

### Messages not saving
- Check browser console for errors
- Verify network connection
- Check Supabase logs in the Dashboard

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Database Schema Reference](./database-schema.sql)
- [GitHub Issues](https://github.com/your-repo/issues)
