# Prevonco Testing Guide

Complete guide to testing all features of the Prevonco platform.

## 🔍 Pre-Test Diagnostic Check

**Before running any tests, verify the backend is accessible:**

Open browser console (F12 → Console) and run:
```javascript
fetch('https://wnicqirkuabyzphqvdsx.supabase.co/functions/v1/make-server-a6c39d20/health')
  .then(r => r.json())
  .then(d => console.log('✅ Backend Status:', d))
  .catch(e => console.error('❌ Backend Error:', e));
```

**Expected output:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**If you see errors:**
- Check Supabase Edge Functions are deployed
- Verify no network/firewall issues
- Check status.supabase.com for service status
- See TROUBLESHOOTING.md for detailed help

---

## 🧪 Quick Start Testing

### 1. Authentication Flow

**Test Sign Up:**

```
1. Open the application
2. Click "Don't have an account? Sign up"
3. Enter:
   - Name: "Test User"
   - Email: "test@gmail.com"
   - Password: "test123456"
4. Click "Sign Up"
5. ✅ Should automatically sign you in and redirect to onboarding
```

**Test Sign In:**

```
1. After signing up, click "Logout" in the header
2. Enter the same credentials
3. Click "Sign In"
4. ✅ Should load your saved profile and risk data
```

---

### 2. Onboarding & Risk Assessment

**Complete the 4-step questionnaire:**

**Step 1 - Basic Information:**

- Age: 35
- Gender: Male/Female
- BMI: 24.5 (healthy range)
- Family History: ✓ Check if you have family history

**Step 2 - Lifestyle Habits:**

- Smoking: Never smoked (best option)
- Alcohol: Occasional
- Exercise: Moderate (3-5 days/week)

**Step 3 - Health & Wellness:**

- Diet: Good (balanced, mostly whole foods)
- Sleep: 7.5 hours
- Stress: Moderate

**Step 4 - Environmental:**

- Sun Exposure: Moderate
- Occupation: Office/Desk work

**Expected Result:**
✅ Risk Index: ~30-40% (Moderate risk)
✅ Redirects to Dashboard
✅ Shows personalized recommendations

---

### 3. Dashboard Features

**What to verify:**

- [ ] Cancer Risk Index displays as circular gauge
- [ ] Risk category badge (Low/Moderate/High/Very High)
- [ ] 3 stat cards (Protective Factors, Risk Factors, Recommendations)
- [ ] Key Risk Drivers with SHAP values and progress bars
- [ ] Personalized recommendations with priority badges
- [ ] All data matches your onboarding answers

**Test interaction:**

- Hover over charts to see tooltips
- Check that recommendations are specific to your profile

---

### 4. Risk Explainer (SHAP Analysis)

**Navigate to "Why This Risk?" tab**

**What to verify:**

- [ ] Waterfall chart showing all factors
- [ ] Red bars = risk-increasing factors
- [ ] Green bars = risk-decreasing factors
- [ ] Bar length matches impact percentage
- [ ] Two summary boxes (risk-increasing vs risk-reducing)
- [ ] Model information card with disclaimer

**Test understanding:**

- Identify your top 3 risk drivers
- Note which factors are helping vs hurting

---

### 5. AI Health Coach (OpenAI Integration)

**Navigate to "AI Coach" tab**

⚠️ **Requires OpenAI API key** - See API_SETUP_GUIDE.md

**Test conversations:**

**Test 1 - General Question:**

```
You: "What are my biggest risk factors?"

Expected:
- Personalized response mentioning YOUR specific factors
- References to your smoking/exercise/diet status
- Actionable advice
- Empathetic tone
```

**Test 2 - Specific Advice:**

```
You: "Create an exercise plan for me"

Expected:
- Week-by-week progression plan
- Tailored to your current fitness level
- Specific time/day recommendations
- Motivation and context
```

**Test 3 - Research Question:**

```
You: "How does sleep affect cancer risk?"

Expected:
- Scientific explanation
- References to NIH/WHO research
- Personal application to your sleep habits
- Improvement suggestions
```

**Test 4 - Follow-up:**

```
You: "How can I improve my diet?"
AI: [detailed response]
You: "What foods should I focus on?"

Expected:
- Maintains conversation context
- Builds on previous answer
- Specific food recommendations
```

**Fallback behavior:**
If OpenAI API is not configured or fails:
✅ App automatically uses local simulated responses
✅ No errors shown to user
✅ Reasonable quality answers maintained

---

### 6. What-If Simulator

**Navigate to "What-If Simulator" tab**

**Test Scenario 1 - Quick Scenarios:**

```
1. Click "Quit Smoking" scenario
2. ✅ Should show immediate risk reduction
3. ✅ Display shows difference percentage
4. ✅ Green badge indicates improvement
```

**Test Scenario 2 - Custom Modifications:**

```
1. Change multiple factors:
   - Smoking: Never smoked
   - Exercise: Active
   - Diet: Excellent
   - Sleep: 8 hours
   - Stress: Low
2. Click "Simulate Changes"
3. ✅ Should show combined impact
4. ✅ Displays new risk score
5. ✅ Shows percentage reduction
```

**Test Scenario 3 - Negative Changes:**

```
1. Click "Reset"
2. Change to worse habits:
   - Smoking: Heavy
   - Exercise: Sedentary
   - Alcohol: Heavy
3. ✅ Should show INCREASED risk
4. ✅ Red badge indicates worsening
```

**Expected insights:**

- Small changes can have measurable impact
- Combined lifestyle improvements are powerful
- Simulator helps visualize long-term decisions

---

### 7. Progress Tracker

**Navigate to "Progress" tab**

**What to verify:**

- [ ] Weekly stats cards (4 metrics)
- [ ] Risk trend chart (area chart)
- [ ] Lifestyle metrics chart (3 lines: exercise, sleep, stress)
- [ ] Achievement badges (4 displayed)
- [ ] Historical data spans 8 weeks

**Test with real data:**
After using the app for several days:

- ✅ Risk history loads from backend
- ✅ Charts update with your actual data
- ✅ Trends reflect your changes

**First-time users:**

- ✅ Shows simulated progress data
- ✅ Demonstrates what tracking looks like

---

### 8. Environmental Map (OpenWeather Integration)

**Navigate to "Environmental" tab**

⚠️ **Requires OpenWeather API key** - See API_SETUP_GUIDE.md

**Test Location Search:**

```
Test 1 - Major US City:
Search: "New York"
✅ Shows real AQI data
✅ Displays UV index
✅ Shows location coordinates
✅ Updates "Updated X min ago" badge

Test 2 - International City:
Search: "London"
✅ Works for global locations
✅ Shows country name
✅ Accurate environmental data

Test 3 - Invalid Location:
Search: "XYZ123"
✅ Shows error message
✅ Doesn't crash app
✅ Suggests valid input
```

**Verify data cards:**

- [ ] Air Quality (AQI with color coding)
- [ ] UV Index (with risk level)
- [ ] Water Quality (static - "Excellent")
- [ ] Radon Risk (static - "Low")

**Check recommendations:**

- [ ] UV protection advice if UV is high
- [ ] Air quality guidance based on AQI
- [ ] Context-specific tips

**Test regional comparison:**

- [ ] 8 cities listed
- [ ] Current location highlighted
- [ ] Risk bars show relative scores
- [ ] Color coding (green/yellow/red)

**Without API:**
✅ Shows error: "Environmental API not configured"
✅ Falls back to simulated data
✅ All UI elements still functional

---

### 9. Community Hub

**Navigate to "Community" tab**

**Verify stats cards:**

- [ ] Total Users (127K+)
- [ ] Average Risk Reduction (15.3%)
- [ ] Top Habit Change (Exercise)
- [ ] Active This Week (89K+)

**Test habit changes:**

- [ ] 5 habits listed with progress bars
- [ ] Percentage improvements shown
- [ ] User counts displayed

**Check leaderboard:**

- [ ] Top 5 users ranked
- [ ] Anonymized usernames
- [ ] Streak counts
- [ ] Improvement percentages
- [ ] Top 3 have special styling (gold/silver/bronze)

**Test data sharing toggle:**

```
1. Click the switch to enable data sharing
2. ✅ Icon changes from Lock to Globe
3. ✅ Text updates to show sharing is active
4. Click again to disable
5. ✅ Reverts to private mode
```

**Read success stories:**

- [ ] 3 testimonials displayed
- [ ] Anonymized user IDs
- [ ] Specific metrics (35% reduction, etc.)
- [ ] Inspirational but realistic

---

### 10. Backend Persistence

**Test data persistence across sessions:**

```
Session 1:
1. Complete onboarding with specific profile
2. Note your risk score (e.g., 45%)
3. Chat with AI coach (ask 2-3 questions)
4. Search environmental data for "Paris"
5. Click "Logout"

Session 2:
1. Sign in with same credentials
2. ✅ Profile loads automatically
3. ✅ Risk score matches previous session
4. ✅ No need to re-onboard
5. Go to "Progress" tab
6. ✅ Previous risk assessment saved in history
```

**What gets saved:**
✅ User profile (all onboarding answers)
✅ Risk assessments (with timestamps)
✅ Chat conversations (message history)
✅ Daily logs (simulations, metrics)

**What's ephemeral:**

- Environmental searches (re-fetch on demand)
- UI state (current tab, sidebar open/closed)

---

## 🔍 Advanced Testing

### Performance Testing

**Load time benchmarks:**

- Initial load: < 3 seconds
- Tab switching: < 200ms
- Chart rendering: < 500ms
- API calls: < 2 seconds

**Test with slow connection:**

```
1. Open browser DevTools
2. Network tab → Throttling → Slow 3G
3. Refresh app
4. ✅ Loading spinner appears
5. ✅ Graceful degradation
6. ✅ Error messages are clear
```

### Error Handling

**Test API failures:**

```
1. Disable internet connection
2. Try to search environmental data
3. ✅ Shows "Failed to fetch data" error
4. ✅ Doesn't crash
5. ✅ Previous data still visible

6. Try to chat with AI
7. ✅ Falls back to local responses
8. ✅ Shows console log (but user sees response)
```

**Test invalid inputs:**

```
Onboarding:
- BMI: Enter "abc" → Should require number
- Sleep: Enter "20" → Should accept but may show warning

What-If:
- Extreme combinations → Should handle gracefully
```

### Cross-Browser Testing

**Test on multiple browsers:**

- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari
- [ ] Mobile browsers

**Check compatibility:**

- [ ] Charts render correctly
- [ ] Gradients display properly
- [ ] Animations are smooth
- [ ] No console errors

### Responsive Design

**Test different screen sizes:**

**Desktop (1920x1080):**

- [ ] Sidebar always visible
- [ ] Charts use full width
- [ ] All text readable

**Tablet (768x1024):**

- [ ] Sidebar collapses to menu
- [ ] Charts adjust to smaller width
- [ ] Touch targets appropriate size

**Mobile (375x667):**

- [ ] Hamburger menu works
- [ ] Overlay closes sidebar
- [ ] Charts are scrollable
- [ ] Forms are thumb-friendly

---

## 🐛 Known Limitations & Expected Behavior

### API Rate Limits

**OpenWeather:**

- Free tier: 1,000 calls/day
- If exceeded: Shows cached data or error
- Resolution: Wait 24 hours or upgrade

**OpenAI:**

- Depends on billing tier
- If exceeded: Falls back to local responses
- Resolution: Check OpenAI dashboard

### Data Accuracy

**Risk Model:**

- Simulated ML model (not clinically validated)
- For demonstration purposes only
- Not a medical device

**Environmental Data:**

- Real-time from OpenWeather
- AQI is European scale (1-5), converted to US scale
- Some pollutants may not be available in all regions

**Community Stats:**

- Currently simulated/aggregated
- In production: Would reflect real user data

### Privacy Notes

- All data encrypted at rest and in transit
- API keys never exposed to frontend
- Health data never sent to third parties
- Users can delete account and all data anytime

---

## ✅ Testing Checklist

Before considering the app fully tested:

**Authentication:**

- [ ] Sign up works
- [ ] Sign in works
- [ ] Logout works
- [ ] Session persists across refreshes
- [ ] Invalid credentials show error

**Core Features:**

- [ ] Onboarding completes successfully
- [ ] Dashboard displays correctly
- [ ] Risk explainer shows SHAP chart
- [ ] AI coach responds (or falls back gracefully)
- [ ] What-If simulator calculates correctly
- [ ] Progress tracker shows data
- [ ] Environmental map fetches real data
- [ ] Community hub displays stats

**Data Persistence:**

- [ ] Profile saves to backend
- [ ] Risk history accumulates
- [ ] Chat history persists
- [ ] Daily logs are stored

**Error Handling:**

- [ ] Network errors handled gracefully
- [ ] Invalid inputs validated
- [ ] API failures don't crash app
- [ ] Clear error messages shown

**UX/UI:**

- [ ] Responsive on all screen sizes
- [ ] Loading states display
- [ ] Animations are smooth
- [ ] Colors/gradients render correctly
- [ ] No console errors

---

## 🎯 Expected User Journey

**New User (First Session):**

```
1. Arrives at app → Sees auth screen
2. Signs up → Email confirmed automatically
3. Completes onboarding → 4 steps, ~3 min
4. Views dashboard → Sees risk score
5. Explores "Why This Risk?" → Understands SHAP
6. Tries What-If → Models quitting smoking
7. Chats with AI → Asks about diet
8. Checks Environmental → Searches home city
9. Joins Community → Reads success stories
10. Logs out → Data saved
```

**Returning User:**

```
1. Signs in → Profile loads instantly
2. Checks Dashboard → Sees updated risk
3. Reviews Progress → 2 weeks of data
4. Uses AI Coach → Asks follow-up question
5. Updates Profile → Recalculates risk
6. Simulates Changes → Plans next steps
```

---

## 🆘 Troubleshooting

**Problem: "Unauthorized" error**

- Solution: Sign out and sign back in
- Cause: Expired JWT token

**Problem: Environmental data not loading**

- Check: OpenWeather API key is configured
- Check: Internet connection active
- Check: Location name is valid (try major city)

**Problem: AI coach not responding**

- Check: OpenAI API key configured
- Check: OpenAI account has credits
- Fallback: Local responses still work

**Problem: Charts not rendering**

- Refresh the page
- Try different browser
- Check console for errors

**Problem: Risk score seems wrong**

- Review onboarding answers
- Check SHAP explainer for breakdown
- Remember: It's a demonstration model

---

**Ready to test!** Follow this guide systematically to verify all features work as expected. 🧪✅