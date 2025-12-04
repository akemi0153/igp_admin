# ASCOT Admin Authentication Setup Guide

## Overview
This guide walks you through setting up the admin authentication system for the ASCOT Admin Dashboard.

## Prerequisites
- Supabase project set up
- Next.js project initialized
- Environment variables configured

## Setup Steps

### 1. Install Required Packages

```bash
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
```

### 2. Database Schema Setup

Run the SQL schema file in your Supabase SQL editor:

```bash
# Copy and paste the contents of database/admin-auth-schema.sql into:
# Supabase Dashboard → SQL Editor → Create New Query
```

This creates:
- `admin_users` table - stores admin user information
- `admin_sessions` table - tracks admin login sessions (optional)
- `admin_audit_logs` table - audit trail for admin actions (optional)
- Associated indexes, triggers, and RLS policies

### 3. Environment Variables

Update your `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Update Supabase Client

The `supabase.ts` configuration is already set up in `src/lib/supabase.ts`

### 5. Routes Setup

The following routes are now available:

- **`/auth/login`** - Admin login page
- **`/auth/signup`** - Admin registration page
- **`/`** - Protected admin dashboard (requires authentication)

### 6. Middleware Configuration

Middleware is configured in `middleware.ts` to:
- Redirect unauthenticated users from dashboard to login page
- Redirect authenticated users away from auth pages to dashboard

## File Structure

```
src/
├── app/
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── signup/
│   │       └── page.tsx
│   └── page.tsx (dashboard)
├── lib/
│   └── supabase.ts
└── components/
    └── ui/
        └── button.tsx

database/
└── admin-auth-schema.sql

middleware.ts
```

## Features

### Login Page Features
- Email and password authentication
- Password visibility toggle
- Form validation
- Error handling with toast notifications
- Redirect to dashboard on successful login
- Admin role verification

### Signup Page Features
- First and last name fields
- Email validation
- Password strength requirements (min 6 characters)
- Password confirmation
- Automatic admin user record creation
- Redirect to login after successful signup

### Security Features
- Supabase authentication (JWT-based)
- Row Level Security (RLS) policies
- Password hashing (Supabase built-in)
- Session management
- Admin role verification
- Middleware protection

## Database Tables

### admin_users
```sql
- id (BIGSERIAL PRIMARY KEY)
- user_id (UUID, FOREIGN KEY)
- email (VARCHAR UNIQUE)
- first_name (VARCHAR)
- last_name (VARCHAR)
- role (VARCHAR, default: 'admin')
- status (VARCHAR, default: 'active')
- last_login (TIMESTAMP)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP, auto-updated)
```

### admin_sessions (Optional)
Tracks login sessions for security auditing.

### admin_audit_logs (Optional)
Tracks all admin actions for compliance.

## API Endpoints Used

### Sign Up
```typescript
supabase.auth.signUp({
  email: string,
  password: string
})
```

### Sign In
```typescript
supabase.auth.signInWithPassword({
  email: string,
  password: string
})
```

### Sign Out
```typescript
supabase.auth.signOut()
```

### Create Admin Record
```typescript
supabase
  .from('admin_users')
  .insert([{ /* admin data */ }])
```

### Verify Admin Status
```typescript
supabase
  .from('admin_users')
  .select('*')
  .eq('user_id', user_id)
```

## Testing

### Test Admin Account Creation
1. Navigate to `/auth/signup`
2. Fill in the form with test data
3. Click "Create Account"
4. Check if admin record appears in Supabase Dashboard

### Test Admin Login
1. Navigate to `/auth/login`
2. Enter the test admin email and password
3. Click "Sign In"
4. Verify redirect to dashboard

### Test Logout
1. Click the "Logout" button in sidebar
2. Confirm the logout dialog
3. Verify redirect to login page

## Troubleshooting

### Issue: "You do not have admin privileges"
- **Solution**: Verify that an admin record exists in the `admin_users` table for the user
- Check that the `user_id` matches the authenticated user's ID

### Issue: Signup fails with "Email already exists"
- **Solution**: The email is already registered in Supabase Auth
- Use a different email or delete the user from Supabase Dashboard first

### Issue: Middleware not working
- **Solution**: Ensure `middleware.ts` is in the root of your project (same level as `src/`)
- Restart the development server

### Issue: Cannot access dashboard after login
- **Solution**: Check browser console for errors
- Verify the admin record was created in `admin_users` table
- Check RLS policies are correctly configured

## User Roles (Expandable)

Currently, all admins have the `admin` role. To add role-based access control:

1. Modify the `role` field in `admin_users` table
2. Add RLS policies based on role
3. Update route protection based on role

Example roles:
- `super_admin` - Full access
- `admin` - Standard admin access
- `moderator` - Limited access

## Next Steps

1. **Email Verification** - Add email verification flow
2. **Password Reset** - Implement forgot password functionality
3. **Two-Factor Authentication** - Add 2FA for enhanced security
4. **Role-Based Access Control** - Implement granular permissions
5. **Activity Logging** - Use `admin_audit_logs` table for tracking

## References

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Auth Helpers for Next.js](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)
