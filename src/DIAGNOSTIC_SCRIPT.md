# Prevonco Diagnostic Script

Copy and paste this script into your browser console (F12 → Console) to diagnose common issues.

## 🔍 Complete Diagnostic Check

```javascript
// Prevonco Diagnostic Script
// Run this in browser console (F12 → Console) to check system health

console.log('🔍 Running Prevonco Diagnostics...\n');

const PROJECT_ID = 'wnicqirkuabyzphqvdsx';
const BASE_URL = `https://${PROJECT_ID}.supabase.co/functions/v1/make-server-a6c39d20`;

// Test 1: Check if Supabase info is accessible
console.log('📋 Test 1: Checking Supabase configuration...');
import('./utils/supabase/info.tsx').then(info => {
  console.log('✅ Project ID:', info.projectId);
  console.log('✅ Anon Key:', info.publicAnonKey ? `Present (${info.publicAnonKey.length} chars)` : '❌ MISSING');
}).catch(err => {
  console.error('❌ Failed to load Supabase info:', err);
});

// Test 2: Health check
console.log('\n📋 Test 2: Checking backend health...');
fetch(`${BASE_URL}/health`)
  .then(response => {
    console.log(`✅ Backend reachable - Status: ${response.status}`);
    return response.json();
  })
  .then(data => {
    console.log('✅ Health check response:', data);
  })
  .catch(err => {
    console.error('❌ Backend unreachable:', err.message);
    console.log('💡 Check: Supabase Edge Functions deployed? Network issues?');
  });

// Test 3: Check localStorage
console.log('\n📋 Test 3: Checking local storage...');
const token = localStorage.getItem('prevonco_access_token');
const profile = localStorage.getItem('prevonco_user_profile');
console.log('Access Token:', token ? `✅ Present (${token.substring(0, 20)}...)` : '⚠️ Not logged in');
console.log('User Profile:', profile ? `✅ Present (${profile.length} chars)` : '⚠️ No profile saved');

// Test 4: Test auth with public key
console.log('\n📋 Test 4: Testing authorization header...');
import('./utils/supabase/info.tsx').then(info => {
  fetch(`${BASE_URL}/health`, {
    headers: {
      'Authorization': `Bearer ${info.publicAnonKey}`
    }
  })
  .then(response => {
    if (response.ok) {
      console.log('✅ Authorization header working correctly');
    } else {
      console.error('❌ Authorization header rejected:', response.status);
    }
    return response.json();
  })
  .then(data => console.log('Response:', data))
  .catch(err => console.error('❌ Request failed:', err));
});

// Test 5: Browser compatibility
console.log('\n📋 Test 5: Checking browser compatibility...');
const browser = navigator.userAgent;
const hasLocalStorage = typeof(Storage) !== 'undefined';
const hasFetch = typeof(fetch) !== 'undefined';

console.log('Browser:', browser.includes('Chrome') ? '✅ Chrome' : 
            browser.includes('Firefox') ? '✅ Firefox' : 
            browser.includes('Safari') ? '✅ Safari' : 
            browser.includes('Edge') ? '✅ Edge' : '⚠️ Unknown');
console.log('localStorage:', hasLocalStorage ? '✅ Supported' : '❌ Not supported');
console.log('fetch API:', hasFetch ? '✅ Supported' : '❌ Not supported');

// Test 6: CORS check
console.log('\n📋 Test 6: Testing CORS...');
fetch(`${BASE_URL}/health`, {
  method: 'GET',
  mode: 'cors',
  headers: {
    'Content-Type': 'application/json'
  }
})
.then(response => {
  const corsHeaders = response.headers.get('access-control-allow-origin');
  console.log('CORS Allow Origin:', corsHeaders || '⚠️ Not set');
  console.log(corsHeaders ? '✅ CORS configured' : '❌ CORS issue detected');
})
.catch(err => {
  console.error('❌ CORS test failed:', err.message);
});

// Summary
setTimeout(() => {
  console.log('\n' + '='.repeat(50));
  console.log('📊 DIAGNOSTIC SUMMARY');
  console.log('='.repeat(50));
  console.log('\n💡 Next Steps:');
  console.log('1. Check for any ❌ marks above');
  console.log('2. If backend unreachable → Check Supabase Edge Functions');
  console.log('3. If CORS issues → Hard refresh browser (Ctrl+Shift+R)');
  console.log('4. If auth issues → Check TROUBLESHOOTING.md');
  console.log('5. Still having issues? → Check FIX_SUMMARY.md');
  console.log('\n📚 Documentation: See README.md for all guides');
}, 3000);
```

## 🎯 Quick Tests

### Just Test Backend Health

```javascript
fetch('https://wnicqirkuabyzphqvdsx.supabase.co/functions/v1/make-server-a6c39d20/health')
  .then(r => r.json())
  .then(d => console.log('✅ Backend:', d))
  .catch(e => console.error('❌ Error:', e));
```

### Test Authorization Header

```javascript
import('./utils/supabase/info.tsx').then(info => {
  console.log('Public Anon Key:', info.publicAnonKey ? '✅ Present' : '❌ Missing');
  console.log('Project ID:', info.projectId);
});
```

### Check Current Session

```javascript
const token = localStorage.getItem('prevonco_access_token');
console.log('Logged in:', token ? '✅ Yes' : '❌ No');
if (token) {
  console.log('Token:', token.substring(0, 30) + '...');
}
```

### Test Signup Endpoint (Without Creating Account)

This tests if the endpoint is reachable but will fail with "Email and password required":

```javascript
fetch('https://wnicqirkuabyzphqvdsx.supabase.co/functions/v1/make-server-a6c39d20/auth/signup', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InduaWNxaXJrdWFieXpwaHF2ZHN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2MDU5NzAsImV4cCI6MjA3ODE4MTk3MH0.72CVB5hXHpjv7OJsrrzZHU5D_beyz6JRpNSm19zSXxI'
  },
  body: JSON.stringify({})
})
.then(r => r.json())
.then(d => {
  if (d.error === 'Email and password required') {
    console.log('✅ Signup endpoint working (needs credentials)');
  } else {
    console.log('Response:', d);
  }
})
.catch(e => console.error('❌ Signup endpoint error:', e));
```

Expected response: `{error: "Email and password required"}`  
This means the endpoint is working and accepting requests!

## 🚨 Common Issues & What to Look For

### Issue: Backend Unreachable

**Symptoms:**
```
❌ Backend unreachable: Failed to fetch
```

**Solutions:**
1. Check internet connection
2. Verify Supabase is online: https://status.supabase.com
3. Check if Edge Functions are deployed in Supabase dashboard
4. Disable VPN/proxy temporarily

### Issue: Missing Anon Key

**Symptoms:**
```
❌ Anon Key: MISSING
```

**Solutions:**
1. Hard refresh: Ctrl+Shift+R
2. Check `/utils/supabase/info.tsx` exists
3. File should contain `export const publicAnonKey = "eyJ..."`

### Issue: CORS Error

**Symptoms:**
```
❌ CORS test failed: CORS request did not succeed
```

**Solutions:**
1. Hard refresh browser
2. Clear cache
3. Try incognito mode
4. Check server CORS configuration in `/supabase/functions/server/index.tsx`

### Issue: 401 Unauthorized

**Symptoms:**
```
❌ Authorization header rejected: 401
```

**Solutions:**
1. See [FIX_SUMMARY.md](./FIX_SUMMARY.md)
2. Ensure all requests include Authorization header
3. Verify SUPABASE_ANON_KEY environment variable is set

## 📊 Expected Output (All Green)

When everything is working correctly, you should see:

```
🔍 Running Prevonco Diagnostics...

📋 Test 1: Checking Supabase configuration...
✅ Project ID: wnicqirkuabyzphqvdsx
✅ Anon Key: Present (183 chars)

📋 Test 2: Checking backend health...
✅ Backend reachable - Status: 200
✅ Health check response: {status: "ok", timestamp: "..."}

📋 Test 3: Checking local storage...
Access Token: ✅ Present (eyJhbGciOiJIUzI1NiI...)
User Profile: ✅ Present (234 chars)

📋 Test 4: Testing authorization header...
✅ Authorization header working correctly
Response: {status: "ok", timestamp: "..."}

📋 Test 5: Checking browser compatibility...
Browser: ✅ Chrome
localStorage: ✅ Supported
fetch API: ✅ Supported

📋 Test 6: Testing CORS...
CORS Allow Origin: *
✅ CORS configured

==================================================
📊 DIAGNOSTIC SUMMARY
==================================================

💡 Next Steps:
1. Check for any ❌ marks above
2. If backend unreachable → Check Supabase Edge Functions
3. If CORS issues → Hard refresh browser (Ctrl+Shift+R)
4. If auth issues → Check TROUBLESHOOTING.md
5. Still having issues? → Check FIX_SUMMARY.md

📚 Documentation: See README.md for all guides
```

## 🎓 How to Use This Script

1. **Open Developer Tools**
   - Windows/Linux: Press `F12` or `Ctrl+Shift+I`
   - Mac: Press `Cmd+Option+I`

2. **Go to Console Tab**
   - Click on "Console" in the developer tools

3. **Copy the Full Diagnostic Script**
   - Copy the large script from the top of this file

4. **Paste into Console**
   - Paste the script and press Enter

5. **Wait 3-5 Seconds**
   - Script runs multiple async tests
   - Results appear as they complete

6. **Review Results**
   - Look for ✅ (success) or ❌ (failure)
   - Follow suggested next steps

## 💡 Pro Tips

- Run diagnostics in **Incognito/Private mode** to rule out extension interference
- Run diagnostics **after clearing cache** to ensure latest code is loaded
- Take a **screenshot** of results when reporting issues
- Compare results **before and after** making changes

## 📞 Reporting Issues

When reporting a bug, include:

1. Screenshot of diagnostic results
2. Browser and OS version
3. Steps to reproduce the issue
4. What you expected vs what happened

This helps identify the root cause quickly!

---

**Last Updated:** 2024-01-15  
**Purpose:** System health check and debugging  
**Run Time:** 3-5 seconds  
**Internet Required:** Yes (tests backend connectivity)
