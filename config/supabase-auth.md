# Supabase Authentication Setup

## Database Schema Update

Run the following SQL commands in your Supabase SQL Editor to set up the new authentication system:

```sql
-- Copy and paste the contents of database/schema.sql here
```

## Environment Variables

Make sure your `.env.local` file has the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Authentication Flow

1. **Registration**: Users register with email/password
2. **Password Hashing**: Passwords are hashed using bcryptjs
3. **Login**: Users login with email/password
4. **Session Management**: Sessions are stored in localStorage
5. **Logout**: Sessions are cleared from localStorage

## Key Features

- ✅ Email/Password Authentication
- ✅ Password Hashing with bcryptjs
- ✅ User Profiles
- ✅ Password Reset Tokens
- ✅ Email Verification Tokens
- ✅ Row Level Security (RLS)
- ❌ Social Login (Google/GitHub) - Removed
- ❌ Supabase Auth - Replaced with custom auth

## Database Tables

1. **users**: Main user table with authentication data
2. **user_profiles**: Additional user profile information
3. **password_reset_tokens**: Password reset functionality
4. **email_verification_tokens**: Email verification functionality

## Security Features

- Passwords are hashed with bcryptjs (12 salt rounds)
- Row Level Security enabled on all tables
- Users can only access their own data
- Tokens expire automatically
- Session management with expiration

## Installation

1. Install dependencies:
```bash
npm install bcryptjs
npm install --save-dev @types/bcryptjs
```

2. Run the database schema:
```sql
-- Execute database/schema.sql in Supabase
```

3. Update your authentication components to use the new system.

## Usage

The authentication system provides the following functions:

- `registerUser(email, password, name)` - Register a new user
- `loginUser(email, password)` - Login a user
- `logoutUser()` - Logout current user
- `getCurrentUser()` - Get current user session
- `isAuthenticated()` - Check if user is authenticated
- `generatePasswordResetToken(email)` - Generate password reset token
- `resetPasswordWithToken(token, newPassword)` - Reset password with token
