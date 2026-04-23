# 🔐 Authentication Setup Guide

Dokumentasi lengkap untuk setup authentication dengan Supabase, email verification, dan Google OAuth.

## 📋 Daftar Isi
1. [Konfigurasi Supabase](#konfigurasi-supabase)
2. [Setup Email Verification](#setup-email-verification)
3. [Setup Google OAuth](#setup-google-oauth)
4. [Testing](#testing)
5. [Troubleshooting](#troubleshooting)

---

## 🔧 Konfigurasi Supabase

### 1. **Variabel Environment**

Pastikan `.env.local` memiliki:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

**Cara mendapatkan:**
1. Buka [Supabase Dashboard](https://app.supabase.com)
2. Pilih project Anda
3. Masuk ke **Settings → API**
4. Copy `Project URL` dan `anon public key`

### 2. **Enable Authentication Methods**

Di Supabase Dashboard:
1. Masuk ke **Authentication → Providers**
2. Pastikan **Email** sudah enabled (default)
3. Pastikan **Google** sudah enabled

---

## ✉️ Setup Email Verification

### 1. **Configure Email Settings**

Di Supabase Dashboard:
1. Masuk ke **Authentication → Email Templates**
2. Edit template `Confirm signup` dengan content berikut:

```html
<h2>Confirm your email</h2>
<p>Click the link below to confirm your email address and activate your account.</p>
<a href=\"{{ .ConfirmationURL }}\">Confirm Email</a>
<p>Link valid for 24 hours.</p>
```

### 2. **Workflow Verification Email**

```
User Sign Up → Supabase sends email → User clicks confirmation link → 
auth/callback exchanges code → User redirected to /dashboard
```

### 3. **Testing Email Verification Locally**

Gunakan database Supabase yang real, bukan emulator. Supabase akan mengirim email nyata.

**Untuk development:**
1. Buka Supabase Dashboard → **Auth → Users**
2. Verify user secara manual dengan klik tombol ✓
3. Atau gunakan real email untuk testing

---

## 🔐 Setup Google OAuth

### 1. **Prerequisite: Google Cloud Setup**

#### Langkah 1: Buat Google Cloud Project
1. Buka [Google Cloud Console](https://console.cloud.google.com)
2. Klik **Create Project**
3. Beri nama: `Core Systems` (atau nama app Anda)
4. Klik **Create**

#### Langkah 2: Enable Google+ API
1. Search untuk `Google+ API`
2. Klik **Enable**

#### Langkah 3: Buat OAuth Consent Screen
1. Masuk ke **APIs & Services → OAuth consent screen**
2. Pilih **External** (untuk development)
3. Isi form:
   - **App name:** Core Systems
   - **User support email:** your-email@gmail.com
   - **Developer contact:** your-email@gmail.com
4. Klik **Save and Continue**
5. Di **Scopes**, tidak perlu tambah scope custom (Google akan attach otomatis)
6. Klik **Save and Continue**

#### Langkah 4: Buat OAuth Credentials
1. Masuk ke **APIs & Services → Credentials**
2. Klik **Create Credentials → OAuth 2.0 Client ID**
3. Pilih **Web application**
4. Isi:
   - **Name:** Supabase OAuth
   - **Authorized JavaScript origins:**
     ```
     http://localhost:3000
     https://gpriqxltumigrzdqjubc.supabase.co
     https://yourdomain.com (production domain)
     ```
   - **Authorized redirect URIs:**
     ```
     http://localhost:3000/auth/callback
     https://gpriqxltumigrzdqjubc.supabase.co/auth/v1/callback?provider=google
     https://yourdomain.com/auth/callback (production)
     ```
5. Klik **Create**
6. Copy `Client ID` dan `Client Secret`

### 2. **Setup Supabase Google Provider**

1. Buka [Supabase Dashboard](https://app.supabase.com) → Project
2. Masuk ke **Authentication → Providers → Google**
3. Isi:
   - **Enabled:** Toggle ON
   - **Client ID:** Paste dari Google Cloud
   - **Client Secret:** Paste dari Google Cloud
4. Copy **Redirect URI** yang ditampilkan (gunakan ini di Google Cloud jika belum)
5. Klik **Save**

### 3. **Supabase Callback Handler**

File: `app/auth/callback/route.ts`

Sudah dikonfigurasi untuk:
- ✅ Exchange code untuk session
- ✅ Handle email verification
- ✅ Handle Google OAuth
- ✅ Redirect ke `/dashboard` setelah verify

```typescript
// Tidak perlu diubah - sudah ready
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  // ... kode sudah complete
}
```

---

## ✅ Features Implemented

### 1. **Sign In** (`/components/Landingpage/page/SignIn.tsx`)
- ✅ Email + Password login
- ✅ Google OAuth login
- ✅ Forgot password dengan email reset link
- ✅ Redirect ke `/dashboard` setelah berhasil
- ✅ Error handling

### 2. **Sign Up** (`/components/Landingpage/page/SignUp.tsx`)
- ✅ Email + Password registration
- ✅ Google OAuth signup
- ✅ Email verification confirmation screen
- ✅ Resend verification email
- ✅ Password strength indicator
- ✅ Terms & conditions checkbox
- ✅ Redirect ke dashboard setelah email verified

### 3. **Sign Out**
- ✅ Button di TopNavbar (`components/Ui/TopNavbar.tsx`)
- ✅ Logout semua user kemudian redirect ke home
- ✅ Confirmation dialog

### 4. **Protected Routes** (`middleware.ts`)
- ✅ `/dashboard` → require login
- ✅ `/settings` → require login
- ✅ `/account` → require login
- Bisa ditambah route lain di `protectedPrefixes` array

### 5. **Auth Utilities** (`app/lib/auth/`)
- ✅ `useAuth` Hook - manage auth state client-side
- ✅ `auth.ts` - helper functions untuk sign in/up/out
- ✅ Email verification utilities
- ✅ Password reset functionality

---

## 🧪 Testing

### Test Email/Password Flow

```bash
1. Go to http://localhost:3000
2. Click "Sign Up"
3. Fill form dan click "Get Started"
4. Check console untuk verification email (development)
5. Click verification link di email
6. Should redirect ke /dashboard
```

### Test Google OAuth

```bash
1. Go to http://localhost:3000
2. Click "Continue with Google" di Sign In atau Sign Up
3. Select Google account
4. Grant permissions
5. Should redirect ke /dashboard automatically
```

### Test Protected Routes

```bash
1. Buka http://localhost:3000/dashboard (tidak login)
2. Should redirect ke home
3. Login dulu, baru bisa access /dashboard
```

### Test Sign Out

```bash
1. Login
2. TopNavbar show username + "Sign Out" button
3. Click "Sign Out"
4. Confirm logout
5. Redirect ke home dan TopNavbar back to normal
```

---

## 🔍 Troubleshooting

### ❌ "Email not confirmed" error pada login

**Penyebab:** User belum klik link verification email

**Solusi:**
1. Cek Supabase Dashboard → Auth → Users
2. Klik user tersebut
3. Klik tombol ✓ untuk manual verify
4. Atau kirim ulang email verification

### ❌ Google OAuth redirect error

**Penyebab:** URI tidak match di Google Cloud + Supabase

**Solusi:**
1. Verify di Google Cloud Console:
   - `https://gpriqxltumigrzdqjubc.supabase.co` di **Authorized JavaScript origins**
   - `https://gpriqxltumigrzdqjubc.supabase.co/auth/v1/callback?provider=google` di **Authorized redirect URIs**
2. Verify di Supabase Dashboard:
   - Google Provider enabled
   - Client ID dan Secret correct

### ❌ CORS error saat Google sign in

**Penyebab:** Origin tidak authorized

**Solusi:**
1. Tambah origin ke Google Cloud:
   - Development: `http://localhost:3000`
   - Production: `https://yourdomain.com`
2. Refresh dan clear browser cache

### ❌ "Callback URL mismatch" error

**Penyebab:** Redirect URI di SignIn/SignUp tidak match dengan config

**Solusi:**
- Ganti di `handleGoogleSignIn()` dan `handleGoogleSignUp()`:
  ```typescript
  redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`
  ```

### ❌ Email verification link expired

**Penyebab:** Link lama > 24 jam

**Solusi:**
1. Click "Resend Email" di signup confirmation screen
2. Atau kirim baru dari Supabase Dashboard

### ❌ "Unable to retrieve user info from external provider"

**Penyebab:** Google client ID invalid atau expired

**Solusi:**
1. Check di Google Cloud Console → Credentials
2. Verify Client ID dan Secret masih valid
3. Update di Supabase Dashboard

---

## 🚀 Production Deployment

### 1. **Update Environment Variables**

Di platform deployment (Vercel/Railway/etc):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 2. **Update URLs di Supabase**

Di Supabase Dashboard → Authentication → Providers → Google:
- Authorized JavaScript origins: `https://yourdomain.com`
- Authorized redirect URIs: `https://yourdomain.com/auth/callback`

### 3. **Update URLs di Google Cloud**

Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID:
- Authorized JavaScript origins: `https://yourdomain.com`
- Authorized redirect URIs: `https://yourdomain.com/auth/callback`

### 4. **Update Callback Handler** (optional)

Jika menggunakan custom domain, pastikan `auth/callback/route.ts` sudah benar.

---

## 📁 File Structure

```
saas/
├── app/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts           # Supabase callback handler
│   ├── lib/
│   │   └── auth/
│   │       ├── useAuth.ts         # Auth state hook
│   │       └── auth.ts            # Auth helper functions
│   ├── verify-email/
│   │   └── page.tsx               # Email verification page
│   └── components/
│       ├── Auth/
│       │   ├── SignOutButton.tsx   # Sign out button
│       │   └── EmailConfirmation.tsx # Email confirmation message
│       ├── Landingpage/page/
│       │   ├── SignIn.tsx          # Sign in component
│       │   ├── SignUp.tsx          # Sign up component
│       │   └── AuthGateModal.tsx   # Auth gate modal
│       └── Ui/
│           └── TopNavbar.tsx       # Top navbar with sign out
├── middleware.ts                   # Protected route middleware
├── .env.local                      # Environment variables
└── package.json
```

---

## 🎯 Next Steps

1. ✅ **Setup Supabase** - Done
2. ✅ **Implement Sign In/Up/Out** - Done
3. ✅ **Email verification** - Done
4. ✅ **Google OAuth** - Follow setup guide above
5. 📝 **Create user profile table** - Uncomment di Supabase SQL
6. 🔒 **Add role-based access control** - Use Supabase RLS policies
7. 🎨 **Customize email templates** - Do in Supabase Dashboard
8. 📊 **Add analytics** - Track sign ups, logins, etc

---

## 📞 Support

For issues:
1. Check Supabase logs: Dashboard → Logs
2. Check browser console untuk JavaScript errors
3. Verify semua environment variables correct
4. Check Supabase status: https://status.supabase.com

---

**Last Updated:** April 2026
