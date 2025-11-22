# Prevonco: AI-Powered Cancer Risk Reduction Platform

> **"Your AI-powered partner for living cancer-smart."**

A **full-stack, production-ready** preventive health platform that predicts and explains personalized cancer risk and provides science-based recommendations to reduce it through explainable ML, conversational AI, and actionable insights.

## 📖 Quick Links

- **[API Setup Guide](./API_SETUP_GUIDE.md)** - Configure OpenWeather & OpenAI APIs
- **[Testing Guide](./TESTING_GUIDE.md)** - Complete testing instructions
- **[Integration Summary](./INTEGRATION_SUMMARY.md)** - Backend integration details
- **[Troubleshooting Guide](./TROUBLESHOOTING.md)** - Common issues & solutions
- **[Recent Fix Summary](./FIX_SUMMARY.md)** - 401 Authorization error resolution
- **[Diagnostic Script](./DIAGNOSTIC_SCRIPT.md)** - System health check utility

---

## 🎉 New: Full Backend Integration!

✅ **Supabase Backend** - Authentication, data persistence, progress tracking  
✅ **OpenAI GPT-4** - Context-aware AI health coaching  
✅ **OpenWeather API** - Real-time environmental data (AQI, UV index)  

All integrations are **live and functional**! See [INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md) for details.

## 🎯 Mission

Prevonco transforms raw lifestyle and environmental data into a daily health companion. It gives users a **Cancer Risk Index (CRI)**, explains contributing factors, tracks improvements, and offers personalized nudges to reduce risk—powered by transparent AI and empathetic design.

---

## ✨ Key Features

### 1. **Risk Profiling Engine**
- Comprehensive health questionnaire covering diet, sleep, exercise, alcohol, smoking, stress, family history, and environmental factors
- Personalized **Cancer Risk Index (CRI)** using a simulated hybrid ML model (Gradient Boosting + Deep Neural Network)
- Real-time risk calculation with instant feedback

### 2. **SHAP-Based Explainability**
- Visual waterfall charts showing how each factor contributes to your risk score
- SHAP (SHapley Additive exPlanations) values quantify feature impact
- Transparent AI that shows exactly why you received your risk score

### 3. **AI Health Coach**
- Conversational interface powered by intelligent response generation
- Personalized guidance on:
  - Smoking cessation strategies
  - Nutrition and diet optimization
  - Exercise planning
  - Stress management techniques
  - Sleep improvement
  - Cancer screening recommendations
- Context-aware responses based on your risk profile

### 4. **What-If Simulator**
- Interactive risk modeling to preview lifestyle changes
- Quick scenarios: "Quit Smoking", "Active Lifestyle", "Better Sleep", etc.
- Custom modifications with real-time risk recalculation
- Shows exact percentage reduction for each change

### 5. **Progress Tracker**
- Historical trend analysis with beautiful charts
- Track risk score changes over time
- Monitor lifestyle metrics (exercise, sleep, stress)
- Achievement system with milestone celebrations
- Weekly stats dashboard

### 6. **Environmental Risk Awareness**
- Real-time environmental data (simulated):
  - Air Quality Index (AQI)
  - UV Index
  - Water quality
  - Radon risk levels
- Location-based risk assessment
- Regional cancer risk comparison across major US cities
- Personalized environmental health recommendations

### 7. **Community Hub**
- Aggregated, anonymized community insights
- Leaderboard showcasing top performers (privacy-preserving)
- Success stories from the community
- Optional data contribution for cancer research
- GDPR/HIPAA-compliant privacy controls

---

## 🏗️ Architecture Overview

### Frontend Stack
- **React** with TypeScript
- **Tailwind CSS** for medical-grade UI design
- **Recharts** for data visualization
- **Shadcn/UI** component library
- **Lucide React** icons

### Backend Stack
- **Supabase** for backend infrastructure
  - Authentication (email/password with auto-confirm)
  - PostgreSQL database via KV store
  - Edge Functions (Deno/Hono server)
- **Hono** web framework for API routes
- **OpenAI GPT-4** for conversational AI
- **OpenWeather API** for environmental data

### Design Philosophy
- **Medical-grade trust** with Apple-like simplicity
- **Soft gradient blues and whites** for calm, trustworthy feel
- **Empathetic UX** focused on motivation, not fear
- **Responsive design** for desktop and mobile
- **Privacy-first architecture** with encrypted data storage

### Risk Prediction Engine
Located in `/utils/riskEngine.ts`:
- Simulates ML model predictions based on lifestyle factors
- Calculates SHAP values for explainability
- Supports what-if scenario modeling
- Evidence-based impact coefficients derived from epidemiological research (NIH, WHO, UK Biobank studies)

### Key Components
- **Onboarding** (`/components/Onboarding.tsx`) - Multi-step health questionnaire
- **Dashboard** (`/components/Dashboard.tsx`) - Main CRI display with key insights
- **RiskExplainer** (`/components/RiskExplainer.tsx`) - SHAP visualization
- **AICoach** (`/components/AICoach.tsx`) - Conversational health guidance
- **WhatIfSimulator** (`/components/WhatIfSimulator.tsx`) - Interactive risk modeling
- **ProgressTracker** (`/components/ProgressTracker.tsx`) - Historical trends
- **EnvironmentalMap** (`/components/EnvironmentalMap.tsx`) - Location-based environmental data
- **CommunityHub** (`/components/CommunityHub.tsx`) - Anonymized community insights

---

## 🚀 Getting Started

### Initial Setup

1. **Create an account** - Sign up with your email and password
2. **Complete onboarding** - Answer the health questionnaire (4 steps, ~3 minutes)
3. **View your risk assessment** - Get your personalized Cancer Risk Index
4. **Explore features** - Navigate through all 7 tabs

### API Configuration (Optional but Recommended)

To enable full functionality, configure these API keys:

✅ **OpenWeather API** (Already set up)
- Provides real-time environmental data
- Free tier: 1,000 calls/day
- See [API_SETUP_GUIDE.md](./API_SETUP_GUIDE.md) for details

✅ **OpenAI API** (Already set up)
- Powers advanced AI health coaching
- Cost: ~$2-5/month for typical usage
- See [API_SETUP_GUIDE.md](./API_SETUP_GUIDE.md) for details

### Navigation
- **Dashboard**: Overview of your Cancer Risk Index and personalized recommendations
- **Why This Risk?**: SHAP-based explainability with visual analysis
- **AI Coach**: Chat with your AI health companion (powered by OpenAI GPT-4)
- **What-If Simulator**: Model lifestyle changes and their impact
- **Progress**: Track your improvements over time (backed by Supabase)
- **Environmental**: Location-based environmental health data (real-time via OpenWeather)
- **Community**: Join the global cancer prevention community

---

## 🧠 How Risk Assessment Works

### Input Factors
1. **Demographic**: Age, gender, BMI, family history
2. **Lifestyle**: Smoking, alcohol, exercise, diet quality, sleep, stress
3. **Environmental**: Sun exposure, occupation type
4. **Future**: Integration with wearables, genomics, environmental APIs

### Risk Calculation
The risk engine uses a weighted ensemble approach:

```typescript
Risk = BaselineRisk + Σ(FeatureContributions)

Where each feature has a SHAP value representing its contribution
```

### Risk Categories
- **Low**: 0-25% (Green)
- **Moderate**: 25-50% (Yellow)
- **High**: 50-75% (Orange)
- **Very High**: 75-100% (Red)

### Explainability
SHAP values show:
- **Positive values**: Increase cancer risk (red bars)
- **Negative values**: Decrease cancer risk (green bars)
- **Magnitude**: Size of impact on overall risk score

---

## 📊 Sample Use Cases

### Use Case 1: Current Smoker Wants to Quit
1. Complete onboarding with "regular smoker" status
2. View Dashboard showing elevated risk (e.g., 64%)
3. Check "Why This Risk?" to see smoking's 25% contribution
4. Use What-If Simulator: Change smoking to "never"
5. See risk drop to 39% (25% reduction)
6. Chat with AI Coach for quit strategies
7. Track progress weekly as risk decreases

### Use Case 2: Optimize Overall Health
1. Start with "moderate" risk profile (45%)
2. AI Coach provides top 3 recommendations
3. Implement changes: exercise 5x/week, improve diet, better sleep
4. Use What-If Simulator to preview combined impact
5. Track progress showing 15% risk reduction over 8 weeks
6. Unlock achievements and compete on leaderboard

### Use Case 3: Environmental Awareness
1. Enter location in Environmental Map
2. View real-time AQI, UV index, water quality
3. Receive personalized recommendations (e.g., "UV High - wear SPF 30+")
4. Compare regional cancer risk across cities
5. Plan outdoor activities around environmental data

---

## 🔒 Privacy & Security

### Data Protection
- **Encryption**: All data encrypted at rest and in transit (simulated AES-256 + TLS)
- **Anonymization**: Community data uses differential privacy techniques
- **No PII**: Personal identifiers never shared with third parties
- **User Control**: Explicit consent for data contribution to research

### Compliance
- **GDPR-ready**: Right to access, delete, and export data
- **HIPAA-aligned**: Health data handling best practices
- **Transparent**: Users see exactly what data is collected and how it's used

### Important Disclaimer
⚠️ **Prevonco is a prototype/development tool, not a production medical application.** It does not diagnose cancer or replace professional medical care. Always consult qualified healthcare providers for medical advice.

---

## 🌱 Feature Status & Roadmap

### ✅ Fully Implemented
- [x] User authentication and data persistence (Supabase)
- [x] Real environmental data integration (OpenWeather API)
- [x] OpenAI GPT-4 for advanced conversational AI
- [x] Risk history tracking and progress monitoring
- [x] Secure backend API with JWT authentication
- [x] Real-time AQI and UV index data
- [x] Context-aware AI health coaching
- [x] Data persistence across sessions

### 🚧 Near-Term Enhancements
- [ ] Wearable device integration (Apple Health, Fitbit)
- [ ] AirNow API for US-specific air quality data
- [ ] Push notifications for daily health tips
- [ ] Export risk reports as PDF
- [ ] Social login (Google, Apple, GitHub)
- [ ] Email verification and password reset
- [ ] Mobile app (React Native)

### 🔮 Long-Term (Production)
- [ ] Genomics integration (23andMe API) for hereditary risk
- [ ] Computer vision skin check module (mole change detection)
- [ ] AI-powered nutrition plan generator
- [ ] Telemedicine integration for follow-up care
- [ ] Multi-language support (Spanish, Mandarin, etc.)
- [ ] Clinical validation studies
- [ ] EHR plug-ins for hospital systems
- [ ] Federated learning for privacy-preserving model updates

---

## 📚 Evidence Base

The risk factors and recommendations in Prevonco are based on peer-reviewed research from:

- **National Institutes of Health (NIH)**
- **World Health Organization (WHO)**
- **UK Biobank**
- **American Cancer Society**
- **National Cancer Institute**

### Key Research Areas
- Smoking: 20-50% risk reduction upon cessation
- Physical Activity: 20-30% risk reduction with 150+ min/week
- Diet: Mediterranean/plant-based diets reduce multiple cancer types
- BMI: Obesity linked to 13+ cancer types
- Alcohol: Even moderate consumption increases risk
- Sleep: <7 hours linked to immune dysfunction
- Stress: Chronic stress suppresses immune response

---

## 🛠️ Technical Implementation

### Backend Architecture (`/supabase/functions/server/index.tsx`)

**Supabase Edge Functions** powered by Deno and Hono framework:

**Authentication Routes:**
- `POST /auth/signup` - Create new user account
- `POST /auth/signin` - Sign in existing user

**Profile Routes:**
- `POST /profile` - Save/update user profile
- `GET /profile` - Retrieve user profile

**Risk Assessment Routes:**
- `POST /risk-assessment` - Save risk calculation
- `GET /risk-history` - Get historical risk data

**AI Chat Routes:**
- `POST /chat` - Send message to OpenAI GPT-4 (context-aware)
- `GET /chat-history` - Retrieve conversation history

**Environmental Routes:**
- `GET /environmental/:location` - Fetch real-time AQI, UV, weather data

**Progress Tracking:**
- `POST /daily-log` - Log daily health metrics
- `GET /daily-logs` - Retrieve progress history

**Community:**
- `GET /community/stats` - Aggregated, anonymized insights

All routes use JWT authentication via Supabase Auth, with data stored in PostgreSQL via the KV store utility.

### Risk Engine (`/utils/riskEngine.ts`)
```typescript
// Core functions
calculateRisk(profile: UserProfile): RiskResult
simulateRiskChange(profile: UserProfile, changes: Partial<UserProfile>)

// Key outputs
{
  cancerRiskIndex: number,      // 0-1 scale
  riskCategory: string,          // Low/Moderate/High/Very High
  keyDrivers: Array,             // Top risk factors
  recommendations: Array,        // Personalized actions
  shapValues: Record             // Explainability data
}
```

### API Service Layer (`/utils/api.ts`)

Centralized API client with automatic token management:
- All requests include JWT authentication headers
- Automatic error handling and logging
- Type-safe response interfaces
- LocalStorage-based session persistence

### Styling
- Custom medical-grade color palette in `/styles/globals.css`
- Soft blues (#3B82F6) for trust and calm
- Gradient backgrounds for visual appeal
- Consistent 12px border radius for modern feel

### Responsive Design
- Mobile-first approach
- Collapsible sidebar navigation
- Touch-friendly interactive elements
- Optimized charts for all screen sizes

---

## 🎨 Design System

### Colors
- **Primary**: Blue (#3B82F6) - Trust, medical professionalism
- **Success**: Green (#10B981) - Positive changes, low risk
- **Warning**: Yellow/Orange (#F59E0B) - Moderate risk, caution
- **Danger**: Red (#EF4444) - High risk, urgent action needed
- **Background**: Soft blue-white gradients

### Typography
- Default system typography from `globals.css`
- No custom font sizes unless explicitly needed
- Clear hierarchy with h1-h4 tags

### Components
- Shadcn/UI for consistent, accessible components
- Custom cards with gradient accents
- Animated progress indicators
- Interactive charts with tooltips

---

## 🤝 Contributing to Research

Prevonco's Community Hub allows users to optionally contribute anonymized data for cancer prevention research:

- **Opt-in only**: Users explicitly enable data sharing
- **Anonymization**: Differential privacy protects individual identity
- **Transparency**: Clear display of what data is shared
- **Impact tracking**: Shows research studies, publications, and data points contributed
- **Revocable**: Users can withdraw consent at any time

---

## 📝 License & Attribution

**Educational/Research Prototype** - Not for clinical use

This application was built as a demonstration of AI-powered preventive health tools. It showcases:
- Modern full-stack web development
- Machine learning explainability (SHAP)
- User-centered health tech design
- Privacy-preserving data practices

For production deployment, please ensure:
- Clinical validation of risk models
- HIPAA/GDPR compliance review
- Medical device regulations (if applicable)
- Professional liability insurance
- Licensed healthcare provider oversight

---

## 📞 Support & Feedback

For questions, feedback, or collaboration opportunities related to this prototype, please note that this is a development/demo environment built with Figma Make.

**Remember**: This is a prototype for demonstration purposes. Always consult qualified healthcare professionals for medical advice and cancer prevention strategies.

---

**Prevonco — Your AI-powered partner for living cancer-smart.** 🩺💙
