# Prevonco Troubleshooting Guide

## 🔧 Common Issues & Solutions

### Authentication Issues

#### Problem: "Missing authorization header" (401 error)

**What this means:**
The API request is missing the required authorization header.

**Fixed in latest update:**
- All API requests now automatically include an authorization header
- Uses user's access token if logged in
- Uses public anon key for signup/signin routes

**If you still see this error:**
1. **Hard refresh** the page: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. **Clear browser cache** completely
3. **Verify environment variable** `SUPABASE_ANON_KEY` is set in Supabase Edge Functions settings
4. Check browser console for the full request details

#### Problem: "Request failed with status 401" during signup

**What this means:**
The signup is creating the account, but the automatic sign-in afterward is failing.

**Solutions:**

1. **Check the browser console** for detailed error logs:
   - Open Developer Tools (F12)
   - Go to Console tab
   - Look for error messages starting with "API Error"

2. **Check server logs** in Supabase:
   - Go to your Supabase dashboard
   - Navigate to Edge Functions → Logs
   - Look for messages about signup/signin

3. **Try manual signin**:
   - If you see "Account created. Please sign in manually" message
   - Click "Already have an account? Sign in"
   - Enter the same credentials you just used for signup
   - This should work successfully

4. **Common causes**:
   - **Email already exists**: Try a different email address
   - **Weak password**: Ensure password is at least 6 characters
   - **Environment variables**: Verify SUPABASE_ANON_KEY is set correctly

#### Problem: "Email already registered"

**Solution:**
Either:
- Use a different email address, OR
- Sign in with the existing account credentials

#### Problem: Session expires / "Unauthorized" errors after some time

**Solution:**
- Click "Logout" and sign in again
- JWT tokens expire after a period of time (default: 1 hour)
- This will be improved in future versions with automatic token refresh

---

### Environmental Map Issues

#### Problem: "Environmental API not configured"

**Cause:** OpenWeather API key is missing or invalid

**Solution:**
1. Check that OPENWEATHER_API_KEY environment variable is set in Supabase
2. Verify the API key is active in your OpenWeather dashboard
3. Wait 10-15 minutes after creating a new key (activation time)
4. Ensure you're on the free tier (supports 1,000 calls/day)

#### Problem: "Location not found"

**Solution:**
- Use major city names (e.g., "New York", "London", "Tokyo")
- Try without country codes or special characters
- Use English names for cities
- Avoid typos

#### Problem: Data shows as "0" or "N/A"

**Cause:** Some pollutant data may not be available for all locations

**Solution:**
- This is normal for certain regions
- Try a different major city
- The overall AQI should still be available

---

### AI Coach Issues

#### Problem: "AI service not configured"

**Cause:** OpenAI API key is missing or invalid

**Solution:**
1. Check that OPENAI_API_KEY environment variable is set in Supabase
2. Verify your OpenAI account has billing enabled
3. Check that you have available credits in OpenAI dashboard
4. Ensure API key has correct permissions

#### Problem: AI responses are slow (3-5 seconds)

**This is normal:**
- GPT-4 processing takes 2-3 seconds on average
- Longer questions take longer to process
- Network latency adds 0.5-1 second

**Ways to improve:**
- Use shorter, more focused questions
- Consider switching to GPT-3.5-turbo (faster, cheaper)
  - Edit `/supabase/functions/server/index.tsx`
  - Change `model: "gpt-4"` to `model: "gpt-3.5-turbo"`

#### Problem: AI gives generic responses / doesn't use my profile

**Solution:**
- Ensure you've completed onboarding
- Check that your profile was saved (view Dashboard)
- The AI automatically receives your risk profile with each message
- Try asking specific questions about YOUR risk factors

#### Problem: "Rate limit exceeded"

**Cause:** You've exceeded your OpenAI API rate limit

**Solution:**
1. Wait a few minutes and try again
2. Check your OpenAI dashboard for rate limits
3. Consider upgrading your OpenAI tier
4. The app will automatically fall back to local responses

---

### Progress Tracker Issues

#### Problem: Shows simulated data instead of my real data

**Cause:** No historical risk assessments saved yet

**Solution:**
- Complete the onboarding process
- Wait a few days and log in again
- Each time you sign in, a new risk assessment is saved
- After multiple sessions, you'll see real historical data

#### Problem: Charts not rendering

**Solutions:**
1. Refresh the page
2. Try a different browser (Chrome recommended)
3. Check browser console for errors
4. Ensure JavaScript is enabled

---

### Data Persistence Issues

#### Problem: Profile lost after logout

**Possible causes:**
1. **Not signed in**: Make sure to create an account
2. **Different email**: Verify you're using the correct email
3. **Browser cleared data**: LocalStorage was cleared

**Solution:**
- Sign in with your original credentials
- Data is stored in the backend, not locally
- As long as you sign in with the same account, data persists

#### Problem: Risk score changed unexpectedly

**This is normal if:**
- You updated your onboarding answers
- The risk model was updated
- You used the What-If Simulator (changes are temporary)

**To verify:**
- Go to "Why This Risk?" tab
- Review the SHAP breakdown
- Check your profile in Dashboard

---

### General Performance Issues

#### Problem: App is slow to load

**Solutions:**
1. **Check internet connection**
   - Slow connection affects API calls
   - 3G or slower will cause delays

2. **Clear browser cache**
   - Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

3. **Disable browser extensions**
   - Ad blockers might interfere
   - Try in Incognito/Private mode

4. **Check Supabase status**
   - Visit status.supabase.com
   - Verify no ongoing incidents

#### Problem: Charts render incorrectly

**Solutions:**
1. Update to latest browser version
2. Try Chrome/Edge (best compatibility)
3. Check console for errors
4. Disable hardware acceleration if needed

---

## 🔍 Debugging Tips

### Browser Console Logs

Open Developer Tools (F12) and check Console tab. You should see:

**Successful signup:**
```
API Request: POST https://[project].supabase.co/functions/v1/make-server-a6c39d20/auth/signup
API Response: 200 OK
API Success: {user: {...}, access_token: "eyJ..."}
```

**Failed signin:**
```
API Request: POST https://[project].supabase.co/functions/v1/make-server-a6c39d20/auth/signin
API Response: 401 Unauthorized
API Error (401): {error: "Invalid login credentials"}
```

### Network Tab

Go to Network tab in Developer Tools:

1. Filter by "Fetch/XHR"
2. Click on failed requests
3. Check:
   - **Headers**: Verify Authorization header is present
   - **Payload**: Check request body is correct
   - **Response**: See exact error message from server

### Supabase Logs

1. Go to Supabase Dashboard
2. Navigate to: Edge Functions → server → Logs
3. Look for your requests with timestamps
4. Server logs will show detailed error messages

---

## 🚨 Emergency Fixes

### Nuclear Option: Clear Everything

If nothing works:

1. **Sign out** (if logged in)
2. **Clear browser data**:
   - Chrome: Settings → Privacy → Clear browsing data
   - Select: Cookies and site data, Cached images
   - Time range: All time
3. **Hard refresh**: Ctrl+Shift+R
4. **Create new account** with different email
5. **Complete onboarding** again

### Verify Environment Variables

In Supabase Dashboard:
1. Go to Settings → Edge Functions
2. Verify these are set:
   - ✅ SUPABASE_URL
   - ✅ SUPABASE_ANON_KEY
   - ✅ SUPABASE_SERVICE_ROLE_KEY
   - ✅ OPENWEATHER_API_KEY (optional)
   - ✅ OPENAI_API_KEY (optional)

---

## 📞 Getting Help

### Information to Provide

When reporting an issue, include:

1. **Error message** (exact text)
2. **Browser console logs** (screenshot)
3. **Network tab** (failed request details)
4. **Steps to reproduce**:
   - What you did
   - What you expected
   - What actually happened
5. **Browser & OS**: e.g., "Chrome 120 on Windows 11"
6. **Timestamp**: When the error occurred

### Quick Health Check

Run this in browser console:
```javascript
// Check if backend is reachable
fetch('https://[YOUR_PROJECT_ID].supabase.co/functions/v1/make-server-a6c39d20/health')
  .then(r => r.json())
  .then(d => console.log('Backend health:', d))
  .catch(e => console.error('Backend unreachable:', e));
```

Replace `[YOUR_PROJECT_ID]` with your actual Supabase project ID.

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## ✅ Verification Checklist

Before reporting a bug, verify:

- [ ] I'm using a supported browser (Chrome, Firefox, Safari, Edge)
- [ ] JavaScript is enabled
- [ ] I have a stable internet connection
- [ ] I've checked the browser console for errors
- [ ] I've tried refreshing the page
- [ ] I've tried logging out and back in
- [ ] I've checked Supabase status page
- [ ] Environment variables are configured
- [ ] I'm not using an ad blocker that might interfere
- [ ] I've tried in Incognito/Private mode

---

## 📈 Known Limitations

### Not Actually Bugs

These are expected behaviors:

1. **Risk scores are estimates**: The ML model is simulated for demo purposes
2. **Environmental data may be delayed**: OpenWeather updates every 10 minutes
3. **AI responses vary**: GPT-4 is non-deterministic (different answers each time)
4. **Community stats are simulated**: Real user aggregation not yet implemented
5. **First signin may be slow**: Database cold start can take 1-2 seconds
6. **Email verification is disabled**: Auto-confirmed on signup

### API Limitations

**OpenWeather (Free Tier):**
- 1,000 calls/day
- Some pollutant data unavailable in certain regions
- AQI is European scale (1-5), converted to US scale

**OpenAI (GPT-4):**
- Rate limits depend on billing tier
- Responses take 2-3 seconds
- Costs ~$0.01 per conversation message

---

## 🎯 Expected Behavior Summary

**Signup:**
1. Enter email, password, name
2. Click "Sign Up"
3. Account created + auto-signin
4. Redirected to onboarding
5. Total time: 1-2 seconds

**Signin:**
1. Enter email, password
2. Click "Sign In"
3. Profile loaded from backend
4. Redirected to dashboard
5. Total time: 0.5-1 second

**Environmental Search:**
1. Enter city name
2. Click "Search"
3. API call to OpenWeather
4. Data displayed
5. Total time: 1-2 seconds

**AI Chat:**
1. Type message
2. Send
3. Context sent to GPT-4
4. Response generated
5. Total time: 2-4 seconds

---

**Still having issues?** Check the server logs in Supabase Dashboard for detailed error messages. Most issues can be diagnosed from the logs.
