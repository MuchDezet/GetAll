# 🚀 Quick Auth Implementation Reference

Panduan cepat untuk developer tentang authentication flow dan usage.

## 📌 Overview

Aplikasi ini menggunakan **Supabase Authentication** dengan fitur:
- ✅ Email/Password Auth
- ✅ Google OAuth
- ✅ Email Verification
- ✅ Protected Routes
- ✅ Sign Out

---

## 👤 Menggunakan Auth di Component

### 1. **Check Auth Status**

```typescript
import { useAuth } from "@/app/lib/auth/useAuth";

export default function MyComponent() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <p>Loading...</p>;
  
  return (
    <div>
      {isAuthenticated ? (
        <p>Welcome {user?.email}!</p>
      ) : (
        <p>Please sign in</p>
      )}
    </div>
  );
}
```

### 2. **Sign Out User**

```typescript
const { signOut } = useAuth();

const handleLogout = async () => {
  try {
    await signOut();
  } catch (error) {
    console.error("Sign out failed:", error);
  }
};
```

### 3. **Get User Data**

```typescript
const { user } = useAuth();

console.log(user?.id);        // User ID
console.log(user?.email);     // Email
console.log(user?.user_metadata?.full_name); // Full name (jika via sign up)
console.log(user?.app_metadata?.provider);   // Provider (email, google, etc)
```

---

## 🔐 Auth Helper Functions

Di `app/lib/auth/auth.ts`:

### Sign In Email/Password
```typescript
import { signInWithEmail } from "@/app/lib/auth/auth";

const { data, error } = await signInWithEmail(email, password);
if (error) console.error(error);
else window.location.href = "/dashboard";
```

### Sign Up Email/Password
```typescript
import { signUpWithEmail } from "@/app/lib/auth/auth";

const { user, session } = await signUpWithEmail(email, password, fullName);
// User akan menerima email verification
```

### Sign In dengan Google
```typescript
import { signInWithGoogle } from "@/app/lib/auth/auth";

await signInWithGoogle("/dashboard"); // Redirect setelah login
```

### Sign Out
```typescript
import { signOutUser } from "@/app/lib/auth/auth";

await signOutUser();
// User akan redirect ke home page
```

### Reset Password
```typescript
import { resetPassword } from "@/app/lib/auth/auth";

await resetPassword(email);
// Email reset password akan dikirim
```

---

## 🛡️ Protected Routes

Routes yang require authentication:

```
/dashboard      - Main app dashboard
/settings       - User settings
/account        - Account management
```

**Behavior:**
- Jika user tidak authenticated → redirect ke home `/`
- Jika user authenticated → show protected page

**Add new protected route:**

Edit `middleware.ts`:
```typescript
const protectedPrefixes = [
  "/dashboard", 
  "/settings", 
  "/account",
  "/admin",      // Tambah baru
];
```

---

## 🎯 Page Components

### Sign In `app/components/Landingpage/page/SignIn.tsx`
```typescript
<SignIn
  onNavigateHome={() => router.push("/")}
  onNavigateSignUp={() => router.push("/signup")}
/>
```

Features:
- Email + Password login
- Google OAuth
- Forgot password
- Link ke sign up

### Sign Up `app/components/Landingpage/page/SignUp.tsx`
```typescript
<SignUp
  onNavigateHome={() => router.push("/")}
  onNavigateSignIn={() => router.push("/signin")}
/>
```

Features:
- Email + Password registration
- Google OAuth
- Email verification status
- Resend verification email
- Password strength indicator
- Terms & conditions

### Email Verification `app/verify-email/page.tsx`
Automatic page yang handle verification link dari email.

---

## 🔄 Authentication Flow

### Email/Password Sign Up Flow
```
1. User fill form → Click "Get Started"
2. Supabase create account + send verification email
3. Show EmailConfirmation component
4. User click link in email
5. auth/callback exchange code → create session
6. Redirect to /dashboard
7. User logged in!
```

### Google OAuth Flow
```
1. User click "Continue with Google"
2. Redirect ke Google consent screen
3. User authorize
4. Google redirect ke auth/callback dengan code
5. auth/callback exchange code → create session
6. Redirect to /dashboard
7. User logged in!
```

### Sign Out Flow
```
1. User click "Sign Out" button di TopNavbar
2. Show confirmation dialog
3. User confirm
4. Call signOut()
5. Redirect to home "/"
6. Session cleared
```

---

## 📊 User Metadata

Setiap user di Supabase memiliki metadata yang bisa diakses:

```typescript
// User properties
user?.id                    // UUID
user?.email                 // Email address
user?.phone                 // Phone (jika via SMS auth)
user?.created_at            // Account creation date
user?.last_sign_in_at       // Last login
user?.email_confirmed_at    // Email verification date

// Custom metadata (set saat sign up)
user?.user_metadata?.full_name     // Full name
user?.user_metadata?.avatar_url    // Profile picture
user?.user_metadata?.custom_field  // Any custom field

// App metadata (managed by Supabase)
user?.app_metadata?.provider       // "email", "google", etc
user?.app_metadata?.providers      // Array of all providers
```

---

## 🗄️ Database Integration

Buat user profile table (optional):

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to access their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
```

**Create profile saat sign up:**

```typescript
// Di SignUp component, after successful sign up
const { user } = response;
if (user) {
  await supabase.from("profiles").insert({
    id: user.id,
    email: user.email,
    full_name: fullName,
  });
}
```

---

## 🧪 Testing Checklist

### Email/Password Auth
- [ ] Sign up dengan email valid
- [ ] Receive verification email
- [ ] Click link dan verify email
- [ ] Redirect ke dashboard
- [ ] Can sign in dengan created account
- [ ] Sign out works
- [ ] Protected routes redirect ke home jika not signed in

### Google OAuth
- [ ] Click "Continue with Google"
- [ ] Google consent screen muncul
- [ ] After authorization, redirect ke dashboard
- [ ] User terlogin otomatis
- [ ] Can sign out

### Edge Cases
- [ ] Sign up dengan email already registered → error
- [ ] Sign up skip email verification → can't login
- [ ] Forgot password → reset link works
- [ ] Try access protected route tanpa login → redirect home
- [ ] Stop server mid-auth → graceful error handling

---

## 🐛 Common Issues & Solutions

### "User does not exist"
**Penyebab:** Email belum verified  
**Solusi:** Verify email dulu, atau manual verify di Supabase Dashboard

### "Invalid JWT"
**Penyebab:** Session expired atau corrupt  
**Solusi:** Sign out dan sign in ulang

### "CORS error" saat Google auth
**Penyebab:** Origin tidak authorized  
**Solusi:** Add localhost:3000 ke Google Cloud + Supabase config

### "Email already exists"
**Penyebab:** Akun sudah terdaftar  
**Solusi:** User harus sign in atau reset password

### Redirect ke wrong page setelah auth
**Penyebab:** `next` parameter di auth/callback tidak correct  
**Solusi:** Check URL query string `?next=/correct-path`

---

## 🔧 Configuration Files

| File | Purpose |
|------|---------|
| `.env.local` | Supabase API keys |
| `middleware.ts` | Protected route logic |
| `app/auth/callback/route.ts` | OAuth callback handler |
| `app/lib/auth/useAuth.ts` | Auth state hook |
| `app/lib/auth/auth.ts` | Helper functions |

---

## 📚 Related Files

```
app/
├── auth/callback/route.ts           # OAuth callback
├── dashboard/page.tsx               # Protected dashboard
├── verify-email/page.tsx            # Email verification page
├── lib/auth/
│   ├── useAuth.ts                   # Auth hook
│   └── auth.ts                      # Helper functions
├── components/
│   ├── Auth/
│   │   ├── SignOutButton.tsx        # Sign out button
│   │   └── EmailConfirmation.tsx    # Email confirmation
│   └── Landingpage/page/
│       ├── SignIn.tsx               # Sign in form
│       └── SignUp.tsx               # Sign up form
└── middleware.ts                    # Protected routes
```

---

## 🚀 Next Features

- [ ] Two-factor authentication (2FA)
- [ ] Social login (GitHub, Discord)
- [ ] Email change verification
- [ ] Account deletion
- [ ] Session management & security
- [ ] Rate limiting pada login attempts
- [ ] Biometric authentication

---

**Updated:** April 2026
