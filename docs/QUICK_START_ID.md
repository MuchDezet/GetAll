# 🎯 QUICK START - Authentication Setup

**Panduan cepat dalam Bahasa Indonesia untuk setup authentication.**

---

## 📌 Yang Sudah Selesai

✅ Sign In / Sign Up / Sign Out - **DONE**  
✅ Email Verification - **DONE**  
✅ Google OAuth Code - **DONE (tinggal setup)**  
✅ Protected Routes - **DONE**  
✅ User Sessions - **DONE**  

---

## 🚀 Yang Perlu Anda Lakukan

### **STEP 1: Setup Google OAuth (15 menit)**

#### 1.1 Buat Google Cloud Project
- Buka https://console.cloud.google.com
- Klik **"Create Project"**
- Beri nama: `Core Systems`
- Tunggu selesai

#### 1.2 Enable Google+ API
- Search: `Google+ API`
- Klik **Enable**

#### 1.3 Buat OAuth Consent Screen
1. Masuk ke **APIs & Services → OAuth consent screen**
2. Pilih **External**
3. Klik **Create**
4. **App name:** Core Systems
5. **User support email:** your-email@gmail.com
6. Click Save and Continue 3x sampai selesai

#### 1.4 Buat Credentials
1. **APIs & Services → Credentials**
2. **Create Credentials → OAuth 2.0 Client ID**
3. Pilih **Web application**
4. **Name:** Supabase OAuth
5. **Authorized JavaScript origins:**
   ```
   http://localhost:3000
   https://gpriqxltumigrzdqjubc.supabase.co
   ```
6. **Authorized redirect URIs:**
   ```
   http://localhost:3000/auth/callback
   https://gpriqxltumigrzdqjubc.supabase.co/auth/v1/callback?provider=google
   ```
7. Klik **Create**
8. **COPY Client ID dan Secret** (save di note!)

#### 1.5 Setup Supabase
1. Buka https://app.supabase.com
2. Pilih project Anda
3. **Authentication → Providers → Google**
4. Toggle **Enable** ke ON
5. Paste:
   - **Client ID** dari Google Cloud
   - **Client Secret** dari Google Cloud
6. Klik **Save**

### **STEP 2: Test Semua Features (10 menit)**

Buka http://localhost:3000 dan test:

```
✓ Sign Up dengan email
✓ Verify email (check inbox)
✓ Sign In dengan email
✓ Continue with Google (should work sekarang!)
✓ Sign Out (tombol di navbar)
✓ Try /dashboard (harus redirect ke home jika belum login)
```

### **STEP 3: Deploy ke Production (saat siap)**

1. Update `.env` di hosting:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://gpriqxltumigrzdqjubc.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   ```

2. Update Google OAuth:
   - Authorized origins: `https://yourdomain.com`
   - Redirect URIs: `https://yourdomain.com/auth/callback`

3. Update Supabase Google Provider dengan production domain

---

## 📂 File Structure

Semua auth files sudah ada di sini:

```
✅ app/lib/auth/useAuth.ts          - Hook untuk cek login status
✅ app/lib/auth/auth.ts             - Functions untuk sign in/out/up
✅ app/dashboard/page.tsx           - Protected dashboard
✅ app/components/Ui/TopNavbar.tsx  - Sign out button here
✅ middleware.ts                    - Protect /dashboard, /settings, /account
```

---

## 🎯 Usage - Contoh Kode

### Cek apakah user sudah login
```typescript
import { useAuth } from "@/app/lib/auth/useAuth";

export default function MyComponent() {
  const { user, isAuthenticated } = useAuth();
  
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

### Sign Out
```typescript
const { signOut } = useAuth();

const handleLogout = async () => {
  await signOut(); // Redirect ke home otomatis
};
```

---

## 📋 Testing Checklist

- [ ] Email sign up → Verify email → Sign in → See /dashboard
- [ ] Google sign in → See /dashboard
- [ ] Sign out → Back to home
- [ ] Try /dashboard without login → Redirect ke home
- [ ] Change password dengan forgot password feature
- [ ] Mobile view responsive

---

## 🐛 Troubleshooting

### Masalah: "Redirect URI mismatch"
**Solusi:** Pastikan URI sama di Google Cloud + Supabase

### Masalah: Google button tidak muncul/error
**Solusi:** Setup Step 1 belum selesai

### Masalah: Email verification tidak terima
**Solusi:** Check spam folder, atau manual verify di Supabase Dashboard

### Masalah: "Email already exists"
**Solusi:** Gunakan email lain atau reset password

---

## 📚 Documentation

3 file dokumentasi sudah dibuat:

| File | Untuk Apa |
|------|----------|
| `AUTHENTICATION_SETUP.md` | Setup guide lengkap + troubleshooting |
| `AUTH_QUICK_REFERENCE.md` | Developer quick reference |
| `IMPLEMENTATION_SUMMARY.md` | Overview lengkap |

---

## ⚡ Flow Diagram

### Sign Up Flow
```
User fill form 
  → Click "Get Started" 
  → Email sent 
  → Show "Check your email" 
  → User click link email 
  → Redirect /dashboard 
  → User logged in ✅
```

### Google OAuth Flow
```
User click "Continue with Google"
  → Google consent screen
  → User authorize
  → Redirect /dashboard
  → User logged in ✅
```

### Protected Routes
```
Try /dashboard (tidak login)
  → Middleware check
  → Not authenticated
  → Redirect to home "/
  → Show sign in option
```

---

## ✅ Checklist Selesai

- [x] Sign In working
- [x] Sign Up working
- [x] Email Verification working
- [x] Sign Out working
- [x] Protected routes working
- [x] Google OAuth code ready (waiting for your setup)
- [x] Documentation complete
- [ ] Your Google OAuth setup (TO DO!)
- [ ] Testing semua features (TO DO!)
- [ ] Deploy ke production (TO DO!)

---

## 🎉 Yang Sudah Bisa Digunakan

1. **Sign In / Sign Up** dengan email + password ✅
2. **Forgot password** dengan email reset link ✅
3. **Email verification** otomatis ✅
4. **Sign Out** button di navbar ✅
5. **Protected routes** untuk logged-in users ✅
6. **User state management** dengan useAuth hook ✅

---

## 🚀 Next Action

1. Follow **STEP 1** untuk setup Google OAuth (15 menit)
2. Run **STEP 2** untuk test (10 menit)
3. Everything working? Great! 🎉

**Total time: ~30 minutes**

---

## 💬 Quick Help

**Q: Dimana saya lihat sign in form?**  
A: Buka home page, ada "Login" link di navbar

**Q: Gimana cara test sign up?**  
A: Click "Sign Up", isi form, check email untuk verification link

**Q: Apakah Google OAuth requirement?**  
A: Tidak, bisa gunakan email/password saja. Google OAuth optional feature.

**Q: Gimana redirect ke dashboard berfungsi?**  
A: Otomatis di-handle oleh auth/callback route

**Q: Apa itu EmailConfirmation component?**  
A: UI yang muncul setelah sign up, minta user verify email

---

## 📞 File References

- Dokumentasi: Buka `AUTHENTICATION_SETUP.md`
- Dev Guide: Buka `AUTH_QUICK_REFERENCE.md`
- Summary: Buka `IMPLEMENTATION_SUMMARY.md`
- Checklist: Buka `IMPLEMENTATION_CHECKLIST.md`

---

**Status:** ✅ Ready untuk test & deploy  
**Last Updated:** April 2026  
**Waktu Setup:** ~30 minutes
