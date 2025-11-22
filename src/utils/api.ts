import { projectId, publicAnonKey } from "./supabase/info";
import type { UserProfile, RiskResult } from "./riskEngine";

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a6c39d20`;

// Helper to get stored access token
export function getAccessToken(): string | null {
  return localStorage.getItem("prevonco_access_token");
}

// Helper to set access token
export function setAccessToken(token: string) {
  localStorage.setItem("prevonco_access_token", token);
}

// Helper to clear access token
export function clearAccessToken() {
  localStorage.removeItem("prevonco_access_token");
}

// Generic request helper
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Always set an authorization header:
  // - Use user's access token if logged in
  // - Otherwise use public anon key for auth/signup and auth/signin
  if (!headers.Authorization) {
    headers.Authorization = `Bearer ${token || publicAnonKey}`;
  }

  const url = `${BASE_URL}${endpoint}`;
  console.log(`API Request: ${options.method || 'GET'} ${url}`);
  console.log(`Authorization header:`, headers.Authorization ? 'Present' : 'Missing');

  const response = await fetch(url, {
    ...options,
    headers,
  });

  console.log(`API Response: ${response.status} ${response.statusText}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    console.error(`API Error (${response.status}):`, error);
    throw new Error(error.error || `Request failed with status ${response.status}`);
  }

  const data = await response.json();
  console.log(`API Success:`, data);
  return data;
}

// ============================================================================
// AUTH API
// ============================================================================

export async function signUp(email: string, password: string, name: string) {
  const response = await apiRequest<{ user: any; access_token?: string; message?: string }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
  
  // If signup returned an access token, store it
  if (response.access_token) {
    setAccessToken(response.access_token);
  }
  
  return response;
}

export async function signIn(email: string, password: string) {
  const response = await apiRequest<{ user: any; access_token: string }>(
    "/auth/signin",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );
  
  if (response.access_token) {
    setAccessToken(response.access_token);
  }
  
  return response;
}

// ============================================================================
// PROFILE API
// ============================================================================

export async function saveProfile(profile: UserProfile) {
  return apiRequest<{ success: boolean; profile: UserProfile }>("/profile", {
    method: "POST",
    body: JSON.stringify(profile),
  });
}

export async function getProfile() {
  return apiRequest<{ profile: UserProfile }>("/profile");
}

// ============================================================================
// RISK ASSESSMENT API
// ============================================================================

export async function saveRiskAssessment(
  riskResult: RiskResult,
  profile: UserProfile
) {
  return apiRequest<{ success: boolean; assessment: any }>(
    "/risk-assessment",
    {
      method: "POST",
      body: JSON.stringify({ riskResult, profile }),
    }
  );
}

export async function getRiskHistory() {
  return apiRequest<{ history: any[] }>("/risk-history");
}

// ============================================================================
// CHAT API
// ============================================================================

export async function sendChatMessage(
  message: string,
  conversationHistory: any[],
  userProfile: UserProfile,
  riskResult: RiskResult
) {
  return apiRequest<{ message: string }>("/chat", {
    method: "POST",
    body: JSON.stringify({
      message,
      conversationHistory,
      userProfile,
      riskResult,
    }),
  });
}

export async function getChatHistory() {
  return apiRequest<{ history: any[] }>("/chat-history");
}

// ============================================================================
// ENVIRONMENTAL API
// ============================================================================

export interface EnvironmentalData {
  location: {
    name: string;
    state?: string;
    country: string;
    lat: number;
    lon: number;
  };
  aqi: number;
  aqiComponents: {
    co?: number;
    no?: number;
    no2?: number;
    o3?: number;
    so2?: number;
    pm2_5?: number;
    pm10?: number;
    nh3?: number;
  };
  uvIndex: number;
  timestamp: string;
}

export async function getEnvironmentalData(location: string) {
  // Use public anonKey for environmental data (no auth required)
  const response = await fetch(
    `${BASE_URL}/environmental/${encodeURIComponent(location)}`,
    {
      headers: {
        Authorization: `Bearer ${publicAnonKey}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Failed to fetch environmental data");
  }

  return response.json() as Promise<EnvironmentalData>;
}

// ============================================================================
// DAILY LOGS API
// ============================================================================

export async function saveDailyLog(metrics: {
  exercise?: number;
  sleep?: number;
  stress?: number;
  [key: string]: any;
}) {
  return apiRequest<{ success: boolean; logEntry: any }>("/daily-log", {
    method: "POST",
    body: JSON.stringify(metrics),
  });
}

export async function getDailyLogs() {
  return apiRequest<{ logs: any[] }>("/daily-logs");
}

// ============================================================================
// COMMUNITY API
// ============================================================================

export async function getCommunityStats() {
  // Use public anonKey for community stats (no auth required)
  const response = await fetch(`${BASE_URL}/community/stats`, {
    headers: {
      Authorization: `Bearer ${publicAnonKey}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch community stats");
  }

  return response.json();
}
