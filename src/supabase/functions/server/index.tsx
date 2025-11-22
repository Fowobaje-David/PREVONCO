import { Hono } from "npm:hono@4";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Middleware
app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);
app.use("*", logger(console.log));

// Log authorization headers for debugging
app.use("*", async (c, next) => {
  const authHeader = c.req.header("Authorization");
  const path = new URL(c.req.url).pathname;
  console.log(
    `[${c.req.method}] ${path} - Auth: ${authHeader ? "Present" : "Missing"}`,
  );
  await next();
});

const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseServiceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";

// Service role client for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Anon key client for validating user JWT tokens
const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey);

// ============================================================================
// AUTHENTICATION ROUTES
// ============================================================================

// Sign up new user
app.post("/make-server-a6c39d20/auth/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password) {
      return c.json(
        { error: "Email and password required" },
        400,
      );
    }

    // Create the user with admin API
    const { data: userData, error: createError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        user_metadata: { name },
        // Automatically confirm the user's email since an email server hasn't been configured
        email_confirm: true,
      });

    if (createError) {
      console.log(
        `Signup error for ${email}: ${createError.message}`,
      );
      return c.json({ error: createError.message }, 400);
    }

    console.log(
      `User created successfully: ${email}, attempting auto-signin...`,
    );

    // Now sign in the user to get a session token
    const supabaseClient = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_ANON_KEY") || "",
    );

    const { data: signInData, error: signInError } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

    if (signInError) {
      console.log(
        `Auto-signin after signup error for ${email}: ${signInError.message}`,
      );
      // Return success for signup but indicate signin failed
      return c.json({
        user: userData.user,
        access_token: null,
        message: "Account created. Please sign in manually.",
      });
    }

    if (!signInData.session) {
      console.log(
        `No session returned during auto-signin for ${email}`,
      );
      return c.json({
        user: userData.user,
        access_token: null,
        message: "Account created. Please sign in manually.",
      });
    }

    console.log(
      `Signup and auto-signin successful for ${email}`,
    );
    return c.json({
      user: signInData.user,
      access_token: signInData.session.access_token,
    });
  } catch (error) {
    console.log(`Signup error in route handler: ${error}`);
    return c.json(
      { error: "Internal server error during signup" },
      500,
    );
  }
});

// Sign in existing user
app.post("/make-server-a6c39d20/auth/signin", async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json(
        { error: "Email and password required" },
        400,
      );
    }

    const supabaseClient = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_ANON_KEY") || "",
    );

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      console.log(
        `Signin error for ${email}: ${error.message}`,
      );
      return c.json({ error: error.message }, 401);
    }

    if (!data.session) {
      console.log(`No session returned for ${email}`);
      return c.json({ error: "Failed to create session" }, 500);
    }

    console.log(`Successful signin for ${email}`);
    return c.json({
      user: data.user,
      access_token: data.session.access_token,
    });
  } catch (error) {
    console.log(`Signin error in route handler: ${error}`);
    return c.json(
      { error: "Internal server error during signin" },
      500,
    );
  }
});

// ============================================================================
// USER PROFILE ROUTES
// ============================================================================

// Save or update user profile
app.post("/make-server-a6c39d20/profile", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while saving profile: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const profile = await c.req.json();
    const key = `profile:${user.id}`;

    await kv.set(key, profile);

    return c.json({ success: true, profile });
  } catch (error) {
    console.log(`Error saving profile: ${error}`);
    return c.json(
      { error: "Internal server error while saving profile" },
      500,
    );
  }
});

// Get user profile
app.get("/make-server-a6c39d20/profile", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while fetching profile: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const key = `profile:${user.id}`;
    const profile = await kv.get(key);

    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }

    return c.json({ profile });
  } catch (error) {
    console.log(`Error fetching profile: ${error}`);
    return c.json(
      { error: "Internal server error while fetching profile" },
      500,
    );
  }
});

// ============================================================================
// RISK ASSESSMENT ROUTES
// ============================================================================

// Save risk assessment
app.post("/make-server-a6c39d20/risk-assessment", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while saving risk assessment: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { riskResult, profile } = await c.req.json();
    const timestamp = new Date().toISOString();
    const key = `risk:${user.id}:${timestamp}`;

    const assessment = {
      userId: user.id,
      timestamp,
      riskResult,
      profile,
    };

    await kv.set(key, assessment);

    return c.json({ success: true, assessment });
  } catch (error) {
    console.log(`Error saving risk assessment: ${error}`);
    return c.json(
      {
        error:
          "Internal server error while saving risk assessment",
      },
      500,
    );
  }
});

// Get risk history
app.get("/make-server-a6c39d20/risk-history", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while fetching risk history: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const prefix = `risk:${user.id}:`;
    const assessments = await kv.getByPrefix(prefix);

    // Sort by timestamp descending
    const sorted = assessments.sort((a, b) => {
      return (
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
      );
    });

    return c.json({ history: sorted });
  } catch (error) {
    console.log(`Error fetching risk history: ${error}`);
    return c.json(
      {
        error:
          "Internal server error while fetching risk history",
      },
      500,
    );
  }
});

// ============================================================================
// AI CHAT ROUTES
// ============================================================================

// Fallback AI responses when Gemini API is unavailable
function generateFallbackResponse(
  message: string,
  userProfile: any,
  riskResult: any,
): string {
  const lowerMessage = message.toLowerCase();
  
  // Calculate personalized insights
  const highRiskFactors = riskResult.keyDrivers
    .filter((d: any) => d.impact > 15)
    .map((d: any) => d.factor);
  const topFactor = riskResult.keyDrivers[0]?.factor || "lifestyle";
  
  // What is cancer questions
  if (
    lowerMessage.includes("what is cancer") ||
    lowerMessage.includes("what's cancer") ||
    lowerMessage.includes("how does cancer")
  ) {
    return `Cancer is a disease where abnormal cells grow and divide uncontrollably, potentially invading nearby tissues. It occurs when genetic mutations disrupt normal cell regulation.\n\nNormally, cells grow, divide, and die in an orderly way. Cancer cells don't follow these rules—they keep dividing and can spread to other parts of the body (metastasis).\n\n**Good news:** Many cancers are preventable through lifestyle changes! Based on your profile, focusing on ${topFactor.toLowerCase()} could significantly reduce your risk.\n\n💡 *Note: This is educational information, not medical diagnosis. Consult healthcare professionals for medical concerns.*`;
  }
  
  // Smoking-related
  if (
    lowerMessage.includes("smok") || 
    lowerMessage.includes("cigarette") ||
    lowerMessage.includes("quit")
  ) {
    if (userProfile.smoking === "current") {
      return `Smoking is the #1 preventable cause of cancer, responsible for 30% of all cancer deaths. **But here's hope:** Your body starts healing within hours of quitting!\n\n**Timeline of benefits:**\n• 20 minutes: Heart rate normalizes\n• 48 hours: Taste and smell improve\n• 2-3 weeks: Lung function increases\n• 1 year: Heart disease risk drops by 50%\n• 5-10 years: Cancer risk significantly reduced\n\n**Start small:**\n1. Set a quit date within 2 weeks\n2. Tell friends/family for support\n3. Consider nicotine replacement (patches, gum)\n4. Try the "4 Ds": Delay, Deep breathe, Drink water, Do something else\n\nYou can do this! 💪`;
    } else if (userProfile.smoking === "former") {
      return `Great job quitting! Your cancer risk continues to decrease over time. Former smokers who maintain a healthy lifestyle can reduce their risk substantially.\n\n**Keep the momentum:**\n• Stay smoke-free (every day counts!)\n• Exercise regularly to strengthen lungs\n• Eat antioxidant-rich foods (berries, leafy greens)\n• Get regular health screenings\n\nYour body is healing—keep going! 🌟`;
    }
  }
  
  // Exercise-related
  if (
    lowerMessage.includes("exercise") || 
    lowerMessage.includes("workout") ||
    lowerMessage.includes("physical activity")
  ) {
    return `Physical activity is a powerful cancer prevention tool! Exercise reduces cancer risk by:\n• Regulating hormones (especially estrogen)\n• Boosting immune function\n• Reducing inflammation\n• Maintaining healthy weight\n• Improving DNA repair\n\n**Your personalized plan (${userProfile.age} years old):**\n• Goal: 150 min/week moderate activity OR 75 min/week vigorous\n• Current: ${userProfile.exercise}\n• Start where you are—even 10 min/day helps!\n\n**Easy ways to start:**\n${userProfile.exercise === "sedentary" ? "• Walk 10 minutes after meals\n• Take stairs instead of elevator\n• Park farther away" : "• Add one extra workout day\n• Try interval training\n• Join a fitness class"}\n\nMovement is medicine! 💪`;
  }
  
  // Diet-related
  if (
    lowerMessage.includes("diet") || 
    lowerMessage.includes("food") ||
    lowerMessage.includes("nutrition") ||
    lowerMessage.includes("eat")
  ) {
    return `Nutrition plays a huge role in cancer prevention! About 30-40% of cancers are linked to diet.\n\n**Cancer-fighting foods:**\n• 🥦 Cruciferous veggies (broccoli, cauliflower, kale)\n• 🫐 Berries (rich in antioxidants)\n• 🥬 Leafy greens (folate, fiber)\n• 🐟 Fatty fish (omega-3s)\n• 🫘 Legumes and whole grains (fiber)\n• 🍅 Tomatoes (lycopene)\n\n**Foods to limit:**\n• ❌ Processed meats (bacon, hot dogs)\n• ❌ Red meat (limit to 3x/week)\n• ❌ Alcohol (increases risk for 6+ cancers)\n• ❌ Sugary drinks and ultra-processed foods\n\n**Your next step:** Add ONE colorful vegetable to each meal this week. Small changes compound!\n\n🥗 Build your plate: 1/2 vegetables, 1/4 whole grains, 1/4 lean protein`;
  }
  
  // Sleep-related
  if (lowerMessage.includes("sleep") || lowerMessage.includes("rest")) {
    return `Sleep is critical for cancer prevention! During sleep, your body repairs DNA damage and regulates hormones.\n\n**Your sleep:** ${userProfile.sleep} hours/night\n**Optimal:** 7-9 hours for adults\n\n${userProfile.sleep < 7 ? "⚠️ You're under-sleeping. This increases cancer risk by disrupting:\n• Melatonin production (anti-cancer hormone)\n• Immune function\n• DNA repair processes" : "✅ Great job! You're in the healthy range."}\n\n**Better sleep habits:**\n1. Consistent schedule (same bedtime daily)\n2. Dark, cool room (65-68°F)\n3. No screens 1 hour before bed\n4. Limit caffeine after 2 PM\n5. Wind down routine (reading, meditation)\n\nQuality sleep = stronger cancer defenses! 😴`;
  }
  
  // Stress-related
  if (lowerMessage.includes("stress") || lowerMessage.includes("anxiety")) {
    return `Chronic stress weakens your immune system and promotes inflammation—both cancer risk factors.\n\n**Your stress level:** ${userProfile.stress}\n${userProfile.stress === "high" ? "⚠️ High stress needs attention!" : userProfile.stress === "moderate" ? "⚡ Moderate stress is manageable with the right tools." : "✅ Great stress management!"}\n\n**Evidence-based stress reducers:**\n• 🧘 Meditation (10 min/day reduces cortisol)\n• 🚶 Walking in nature (proven anxiety relief)\n• 🫂 Social connection (boosts immune function)\n• 📝 Journaling (processes emotions)\n• 😮‍💨 Deep breathing (4-7-8 technique)\n\n**4-7-8 Breathing:**\n1. Breathe in for 4 counts\n2. Hold for 7 counts\n3. Exhale for 8 counts\n4. Repeat 4 times\n\nYour mental health = physical health! 🧠💙`;
  }
  
  // Risk score questions
  if (
    lowerMessage.includes("risk score") || 
    lowerMessage.includes("risk index") ||
    lowerMessage.includes("my risk")
  ) {
    const cri = (riskResult.cancerRiskIndex * 100).toFixed(0);
    return `Your Cancer Risk Index (CRI) is **${cri}%** - ${riskResult.riskCategory} risk.\n\n**What this means:**\n• This is your modifiable risk from lifestyle factors\n• It's NOT a cancer diagnosis or guarantee\n• Most importantly: **it can be improved!**\n\n**Your biggest opportunities:**\n${highRiskFactors.slice(0, 3).map((f: string, i: number) => `${i + 1}. ${f}`).join("\n")}\n\n**Expected improvements:**\n• Quit smoking: -10 to -15 points\n• Regular exercise: -5 to -8 points\n• Healthy diet: -5 to -7 points\n• Better sleep: -3 to -5 points\n\n💡 Small changes create BIG impact over time. Start with ONE thing this week!`;
  }
  
  // General/greeting
  if (
    lowerMessage.includes("hello") || 
    lowerMessage.includes("hi") ||
    lowerMessage.length < 20
  ) {
    return `Hello! I'm your Prevonco AI Health Coach. I'm here to help you understand your cancer risk and take action to reduce it.\n\n**Your current risk:** ${riskResult.riskCategory} (CRI: ${(riskResult.cancerRiskIndex * 100).toFixed(0)}%)\n**Top factor:** ${topFactor}\n\n**I can help with:**\n• Understanding cancer biology and prevention\n• Personalized lifestyle recommendations\n• Answering questions about risk factors\n• Creating action plans for your health goals\n\nWhat would you like to know? 💙`;
  }
  
  // Default response
  return `I'm here to help you reduce your cancer risk through evidence-based lifestyle changes!\n\n**Based on your profile:**\n• Risk Level: ${riskResult.riskCategory}\n• Key Focus Area: ${topFactor}\n• Top 3 Factors: ${riskResult.keyDrivers.slice(0, 3).map((d: any) => d.factor).join(", ")}\n\n**I can discuss:**\n✓ What cancer is and how it develops\n✓ Specific risk factors (smoking, diet, exercise, sleep, stress)\n✓ Personalized prevention strategies\n✓ How to improve your risk score\n\n*Note: I'm currently using offline mode due to API limits. Ask me anything about cancer prevention!* 💙\n\nWhat specific question can I answer for you?`;
}

// Chat with AI coach (Google Gemini integration)
app.post("/make-server-a6c39d20/chat", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while processing chat: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const {
      message,
      conversationHistory,
      userProfile,
      riskResult,
    } = await c.req.json();

    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    
    // If no API key, use fallback immediately
    if (!geminiApiKey) {
      console.log(
        "⚠️ No Gemini API key - using fallback responses",
      );
      const fallbackResponse = generateFallbackResponse(
        message,
        userProfile,
        riskResult,
      );
      
      // Save conversation to history
      const timestamp = new Date().toISOString();
      const conversationKey = `chat:${user.id}:${timestamp}`;
      await kv.set(conversationKey, {
        userId: user.id,
        timestamp,
        userMessage: message,
        aiResponse: fallbackResponse,
      });
      
      return c.json({ message: fallbackResponse });
    }

    console.log(
      "✅ Gemini API key found, length:",
      geminiApiKey.length,
    );

    // Build context-aware system prompt
    const systemPrompt = `You are an empathetic AI health coach for Prevonco, a cancer risk reduction platform. Your role is to provide evidence-based education about cancer AND personalized guidance on cancer prevention.

User Context:
- Cancer Risk Index: ${(riskResult.cancerRiskIndex * 100).toFixed(0)}%
- Risk Category: ${riskResult.riskCategory}
- Age: ${userProfile.age}
- Smoking: ${userProfile.smoking}
- Exercise: ${userProfile.exercise}
- Diet: ${userProfile.diet}
- Sleep: ${userProfile.sleep} hours/night
- Stress: ${userProfile.stress}

Top Risk Factors: ${riskResult.keyDrivers
      .slice(0, 3)
      .map((d) => d.factor)
      .join(", ")}

Guidelines:
1. ANSWER QUESTIONS DIRECTLY - If asked about cancer itself (what it is, how it develops, types, biology, etc.), provide clear, educational explanations using simple language
2. Be empathetic and motivating, never judgmental or fear-mongering
3. Provide specific, actionable advice backed by research when giving prevention guidance
4. Reference peer-reviewed sources (NIH, WHO, NCI, ACS) when appropriate
5. Tailor prevention recommendations to the user's specific profile
6. Use simple, accessible language (avoid excessive medical jargon)
7. Encourage small, sustainable lifestyle changes over drastic ones
8. For educational questions, explain concepts clearly before connecting to prevention
9. Always remind users this is education and guidance, NOT diagnosis, and to consult healthcare professionals for medical concerns

Response Style:
- For educational questions: Answer directly, then optionally connect to prevention
- For prevention questions: Give actionable advice tailored to their profile
- Keep responses concise (200-350 words) and well-structured with paragraphs or bullet points

Remember: You're both an educator AND a coach. Answer what they ask, then help them reduce their risk.`;

    // Build conversation history for Gemini format
    const conversationText = conversationHistory
      .map(
        (msg: any) =>
          `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`,
      )
      .join("\n\n");

    // Construct the prompt with system context, history, and current message
    const fullPrompt = `${systemPrompt}\n\n${conversationText ? `Previous Conversation:\n${conversationText}\n\n` : ""}User: ${message}`;

    console.log("📤 Sending request to Gemini API...");

    // Call Gemini API with proper format and safety settings
    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: fullPrompt,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500,
        topK: 40,
        topP: 0.95,
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
      ],
    };

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    console.log("Gemini API response status:", response.status);

    // Handle quota exceeded or other errors - use fallback
    if (!response.ok) {
      const errorData = await response.text();
      console.log(
        `⚠️ Gemini API error (${response.status}), using fallback: ${errorData.substring(0, 200)}`,
      );
      
      const fallbackResponse = generateFallbackResponse(
        message,
        userProfile,
        riskResult,
      );
      
      // Save conversation to history
      const timestamp = new Date().toISOString();
      const conversationKey = `chat:${user.id}:${timestamp}`;
      await kv.set(conversationKey, {
        userId: user.id,
        timestamp,
        userMessage: message,
        aiResponse: fallbackResponse,
      });
      
      return c.json({ message: fallbackResponse });
    }

    const data = await response.json();
    console.log("✅ Received response from Gemini");

    // Extract AI message from Gemini response format
    const aiMessage =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      generateFallbackResponse(message, userProfile, riskResult);

    // Save conversation to history
    const timestamp = new Date().toISOString();
    const conversationKey = `chat:${user.id}:${timestamp}`;
    await kv.set(conversationKey, {
      userId: user.id,
      timestamp,
      userMessage: message,
      aiResponse: aiMessage,
    });

    return c.json({ message: aiMessage });
  } catch (error) {
    console.log(`Error in chat route: ${error}`);
    return c.json(
      { error: "Internal server error while processing chat" },
      500,
    );
  }
});

// Get chat history
app.get("/make-server-a6c39d20/chat-history", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while fetching chat history: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const prefix = `chat:${user.id}:`;
    const conversations = await kv.getByPrefix(prefix);

    return c.json({ history: conversations });
  } catch (error) {
    console.log(`Error fetching chat history: ${error}`);
    return c.json(
      {
        error:
          "Internal server error while fetching chat history",
      },
      500,
    );
  }
});

// ============================================================================
// ENVIRONMENTAL DATA ROUTES
// ============================================================================

// Get environmental data for location
app.get(
  "/make-server-a6c39d20/environmental/:location",
  async (c) => {
    try {
      const location = c.req.param("location");
      const openWeatherApiKey = Deno.env.get(
        "OPENWEATHER_API_KEY",
      );

      if (!openWeatherApiKey) {
        console.log(
          "❌ OpenWeather API key not configured - Please set OPENWEATHER_API_KEY environment variable",
        );
        return c.json(
          {
            error:
              "Environmental API not configured. Please upload your OpenWeather API key using the modal prompt.",
          },
          500,
        );
      }

      console.log(
        "✅ OpenWeather API key found, length:",
        openWeatherApiKey.length,
      );

      // Get coordinates from location name
      console.log(`Geocoding location: ${location}`);
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(location)}&limit=1&appid=${openWeatherApiKey}`;
      console.log(
        `Geocoding URL: ${geoUrl.replace(openWeatherApiKey, "REDACTED")}`,
      );

      const geoResponse = await fetch(geoUrl);

      if (!geoResponse.ok) {
        const errorText = await geoResponse.text();
        console.log(
          `OpenWeather Geo API error: ${geoResponse.status} - ${errorText}`,
        );
        return c.json(
          {
            error: `Failed to geocode location: ${geoResponse.status} ${errorText}`,
          },
          500,
        );
      }

      const geoData = await geoResponse.json();
      console.log(
        `Geocoding result for '${location}': found ${geoData?.length || 0} results`,
      );

      if (!geoData || geoData.length === 0) {
        console.log(`❌ Location not found: ${location}`);
        return c.json(
          {
            error: `Location "${location}" not found. Try including state/country (e.g., "San Francisco, CA" or "London, UK")`,
          },
          404,
        );
      }

      console.log(
        `✅ Using location: ${geoData[0].name}, ${geoData[0].state || ""} ${geoData[0].country}`,
      );

      const { lat, lon, name, state, country } = geoData[0];

      // Get air quality data
      console.log(
        `Fetching air quality for lat=${lat}, lon=${lon}`,
      );
      const airResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${openWeatherApiKey}`,
      );

      // Get UV index and weather data
      console.log(
        `Fetching UV index for lat=${lat}, lon=${lon}`,
      );
      const uvResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/uvi?lat=${lat}&lon=${lon}&appid=${openWeatherApiKey}`,
      );

      if (!airResponse.ok) {
        const errorText = await airResponse.text();
        console.log(
          `⚠️ Air quality API error: ${airResponse.status} - ${errorText}`,
        );
      }

      if (!uvResponse.ok) {
        const errorText = await uvResponse.text();
        console.log(
          `⚠️ UV index API error: ${uvResponse.status} - ${errorText}`,
        );
      }

      const airData = airResponse.ok
        ? await airResponse.json()
        : null;
      const uvData = uvResponse.ok
        ? await uvResponse.json()
        : null;

      console.log(
        `✅ Air Quality AQI: ${airData?.list?.[0]?.main?.aqi || "N/A"}`,
      );
      console.log(`✅ UV Index: ${uvData?.value || "N/A"}`);

      // Format response
      const environmentalData = {
        location: {
          name,
          state,
          country,
          lat,
          lon,
        },
        aqi: airData?.list?.[0]?.main?.aqi || 1,
        aqiComponents: airData?.list?.[0]?.components || {},
        uvIndex: uvData?.value || 0,
        timestamp: new Date().toISOString(),
      };

      return c.json(environmentalData);
    } catch (error) {
      console.log(
        `Error fetching environmental data: ${error}`,
      );
      return c.json(
        {
          error:
            "Internal server error while fetching environmental data",
        },
        500,
      );
    }
  },
);

// ============================================================================
// PROGRESS TRACKING ROUTES
// ============================================================================

// Log daily health metrics
app.post("/make-server-a6c39d20/daily-log", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while saving daily log: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const metrics = await c.req.json();
    const date = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const key = `daily:${user.id}:${date}`;

    const logEntry = {
      userId: user.id,
      date,
      ...metrics,
      timestamp: new Date().toISOString(),
    };

    await kv.set(key, logEntry);

    return c.json({ success: true, logEntry });
  } catch (error) {
    console.log(`Error saving daily log: ${error}`);
    return c.json(
      { error: "Internal server error while saving daily log" },
      500,
    );
  }
});

// Get daily logs history
app.get("/make-server-a6c39d20/daily-logs", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(
        `Authorization error while fetching daily logs: ${authError?.message}`,
      );
      return c.json({ error: "Unauthorized" }, 401);
    }

    const prefix = `daily:${user.id}:`;
    const logs = await kv.getByPrefix(prefix);

    // Sort by date ascending
    const sorted = logs.sort((a, b) => {
      return (
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    });

    return c.json({ logs: sorted });
  } catch (error) {
    console.log(`Error fetching daily logs: ${error}`);
    return c.json(
      {
        error:
          "Internal server error while fetching daily logs",
      },
      500,
    );
  }
});

// ============================================================================
// COMMUNITY DATA ROUTES (Anonymized aggregations)
// ============================================================================

// Get community stats
app.get("/make-server-a6c39d20/community/stats", async (c) => {
  try {
    // In production, this would aggregate real user data
    // For now, return simulated data
    const stats = {
      totalUsers: 127834,
      averageRiskReduction: 15.3,
      mostImprovedHabit: "Exercise",
      activeUsers: 89243,
      timestamp: new Date().toISOString(),
    };

    return c.json(stats);
  } catch (error) {
    console.log(`Error fetching community stats: ${error}`);
    return c.json(
      {
        error:
          "Internal server error while fetching community stats",
      },
      500,
    );
  }
});

// Health check
app.get("/make-server-a6c39d20/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Test Gemini API connection
app.get("/make-server-a6c39d20/test-gemini", async (c) => {
  try {
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

    if (!geminiApiKey) {
      return c.json(
        {
          status: "error",
          message: "GEMINI_API_KEY not configured",
        },
        500,
      );
    }

    console.log(
      "Testing Gemini API with key length:",
      geminiApiKey.length,
    );
    console.log(
      "API Key starts with:",
      geminiApiKey.substring(0, 10),
    );

    const testResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Say hello in one sentence!",
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 100,
          },
        }),
      },
    );

    const responseText = await testResponse.text();
    console.log(
      "Gemini test response status:",
      testResponse.status,
    );
    console.log("Gemini test response:", responseText);

    return c.json({
      status: testResponse.ok ? "success" : "error",
      statusCode: testResponse.status,
      response: responseText.substring(0, 500),
      keyLength: geminiApiKey.length,
    });
  } catch (error) {
    console.log("Error testing Gemini:", error);
    return c.json(
      {
        status: "error",
        message: String(error),
      },
      500,
    );
  }
});

Deno.serve(app.fetch);