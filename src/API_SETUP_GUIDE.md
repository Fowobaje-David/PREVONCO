# Prevonco API Setup Guide

This guide will help you configure the required API keys to enable all features of Prevonco.

## 🔑 Required API Keys

### 1. OpenWeather API Key (For Environmental Data)

**What it enables:**
- Real-time Air Quality Index (AQI)
- UV Index monitoring
- Location-based environmental risk assessment

**How to get it:**
1. Go to [OpenWeather API](https://openweathermap.org/api)
2. Click "Sign Up" and create a free account
3. Verify your email address
4. Go to your [API Keys page](https://home.openweathermap.org/api_keys)
5. Copy your default API key (or create a new one)

**Free tier includes:**
- 1,000 API calls per day
- Air Pollution API
- UV Index API
- Geocoding API

**Already configured:** ✅ You've already set up the OPENWEATHER_API_KEY environment variable.

---

### 2. OpenAI API Key (For AI Health Coach)

**What it enables:**
- Advanced conversational AI health coaching
- Context-aware, personalized health recommendations
- Medical research-backed responses

**How to get it:**
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Go to [API Keys](https://platform.openai.com/api-keys)
4. Click "Create new secret key"
5. Copy the key immediately (you won't see it again!)

**Pricing:**
- GPT-4: ~$0.03 per 1K input tokens, ~$0.06 per 1K output tokens
- Each chat message costs approximately $0.005-0.02
- Set billing limits in your OpenAI dashboard

**Recommendations:**
- Start with a $5-10 monthly limit
- Monitor usage in the OpenAI dashboard
- Average user might spend $1-3/month with regular use

**Already configured:** ✅ You've already set up the OPENAI_API_KEY environment variable.

---

## 🚀 How to Use the APIs

### Environmental Map
1. Navigate to the "Environmental" tab in Prevonco
2. Enter any city name (e.g., "New York", "London", "Tokyo")
3. Click "Search" to fetch real-time environmental data
4. View AQI, UV Index, and personalized recommendations

**Supported locations:** Any city worldwide recognized by OpenWeather's geocoding API

### AI Health Coach
1. Navigate to the "AI Coach" tab
2. Type your health-related question
3. The AI will provide personalized advice based on:
   - Your current risk profile
   - Latest medical research (NIH, WHO, ACS)
   - Your specific lifestyle factors

**Example questions:**
- "How can I reduce my cancer risk?"
- "Create a meal plan for me"
- "What exercises should I do?"
- "Help me quit smoking"
- "Explain my risk factors"

---

## 🔒 Security Best Practices

### API Key Safety
1. ✅ **Never share your API keys** - They're stored securely in Supabase environment variables
2. ✅ **Set usage limits** - Prevent unexpected charges
3. ✅ **Monitor usage** - Check OpenAI and OpenWeather dashboards regularly
4. ✅ **Rotate keys periodically** - Update keys every 3-6 months

### Data Privacy
- API calls are made from the Supabase backend (not client-side)
- Your API keys are never exposed to the frontend
- No personal health data is sent to third-party APIs
- Environmental data queries use location names only (no personal identifiers)

---

## 🧪 Testing the Integration

### Test Environmental API
```javascript
// The app will automatically fetch data when you search for a location
// Expected response includes:
// - Air Quality Index (1-5 scale)
// - UV Index (0-11+ scale)
// - Location coordinates
// - Pollutant components (PM2.5, NO2, O3, etc.)
```

### Test OpenAI Integration
```javascript
// Try asking the AI coach:
// "What are my top risk factors?"
// 
// Expected response:
// - Personalized answer based on your profile
// - Evidence-based recommendations
// - References to medical research
// - Empathetic, non-judgmental tone
```

---

## ⚠️ Troubleshooting

### Environmental Map Shows Error
**Problem:** "Environmental API not configured" or "Failed to fetch data"

**Solutions:**
1. Verify your OpenWeather API key is active (check email for verification)
2. Wait 10-15 minutes after creating a new API key (activation time)
3. Check your OpenWeather dashboard for usage limits
4. Try a different location name (use major cities for best results)

### AI Coach Not Responding
**Problem:** "AI service not configured" or timeout errors

**Solutions:**
1. Verify your OpenAI API key is valid
2. Check your OpenAI account has available credits
3. Ensure billing is set up in your OpenAI account
4. Check API usage limits in OpenAI dashboard
5. Try shorter messages (under 500 characters)

**Fallback behavior:** If OpenAI API fails, the app automatically uses local simulated responses

### Rate Limiting
**OpenWeather:**
- Free tier: 1,000 calls/day
- If exceeded: Wait 24 hours or upgrade plan

**OpenAI:**
- Depends on your billing tier
- New accounts may have lower limits
- Upgrade to higher tier for increased capacity

---

## 💰 Cost Estimation

### Monthly Cost Estimate (Typical User)

**OpenWeather API:**
- **Cost:** FREE (stays within 1,000 calls/day limit)
- **Usage:** ~10-30 searches per day = 300-900 calls/month

**OpenAI API:**
- **Cost:** $2-5/month (moderate usage)
- **Usage breakdown:**
  - 5 chat messages/day × 30 days = 150 messages/month
  - Average 200 tokens/message = 30,000 tokens/month
  - GPT-4 cost: ~$3/month

**Total estimated cost:** $2-5/month for active users

**Cost optimization tips:**
1. Use suggested questions in AI Coach (they're optimized)
2. Cache environmental data (refresh only when needed)
3. Set OpenAI usage alerts in your dashboard
4. Consider GPT-3.5-turbo for lower costs (edit server code to use "gpt-3.5-turbo" model)

---

## 🔄 Updating API Keys

If you need to change your API keys:

1. **OpenWeather:**
   - Generate new key in OpenWeather dashboard
   - Update OPENWEATHER_API_KEY in Supabase environment variables

2. **OpenAI:**
   - Generate new key in OpenAI platform
   - Update OPENAI_API_KEY in Supabase environment variables

3. **No code changes needed** - The app will automatically use the new keys

---

## 📊 Monitoring Usage

### OpenWeather Dashboard
- URL: https://home.openweathermap.org/
- View: Daily API call count, historical usage
- Alerts: Email notifications when approaching limits

### OpenAI Dashboard
- URL: https://platform.openai.com/usage
- View: Token usage, costs per day/month
- Alerts: Set up billing alerts in Settings

---

## 🎯 Feature Availability Matrix

| Feature | Without APIs | With OpenWeather | With OpenAI | Full Integration |
|---------|--------------|------------------|-------------|------------------|
| Risk Assessment | ✅ | ✅ | ✅ | ✅ |
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Progress Tracking | ✅ | ✅ | ✅ | ✅ |
| What-If Simulator | ✅ | ✅ | ✅ | ✅ |
| Environmental Map | ⚠️ Simulated | ✅ Real-time | ✅ Real-time | ✅ Real-time |
| AI Coach | ⚠️ Basic | ⚠️ Basic | ✅ Advanced | ✅ Advanced |
| Community Hub | ✅ | ✅ | ✅ | ✅ |

---

## 🆘 Getting Help

**API Issues:**
- OpenWeather: [Support](https://openweathermap.org/faq)
- OpenAI: [Help Center](https://help.openai.com/)

**Prevonco Issues:**
- Check console logs for error messages
- Verify API keys are correctly set
- Try the health check endpoint: `/make-server-a6c39d20/health`

---

## ✅ Quick Checklist

Before using Prevonco, ensure:

- [ ] ✅ OpenWeather API key is set and verified
- [ ] ✅ OpenAI API key is set with billing enabled
- [ ] ✅ Both API keys are stored in Supabase environment variables
- [ ] ✅ Usage limits are configured in respective dashboards
- [ ] ✅ Billing alerts are set up (for OpenAI)
- [ ] ✅ You've tested both integrations

---

**You're all set!** Enjoy using Prevonco with full AI and environmental data capabilities. 🩺💙
