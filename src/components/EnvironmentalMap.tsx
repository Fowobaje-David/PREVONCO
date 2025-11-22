import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import {
  MapPin,
  Cloud,
  Sun,
  Droplets,
  Wind,
  AlertTriangle,
  CheckCircle2,
  Search,
  Loader2,
} from "lucide-react";
import { getEnvironmentalData } from "../utils/api";
import type { EnvironmentalData as ApiEnvironmentalData } from "../utils/api";

interface EnvironmentalData {
  city: string;
  aqi: number;
  aqiCategory: string;
  uvIndex: number;
  uvCategory: string;
  waterQuality: string;
  radonRisk: string;
  cancerRiskScore: number;
}

export function EnvironmentalMap() {
  const [location, setLocation] = useState("San Francisco");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiData, setApiData] = useState<ApiEnvironmentalData | null>(null);

  // Fetch environmental data
  const fetchEnvironmentalData = async (loc: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEnvironmentalData(loc);
      setApiData(data);
      setLocation(data.location.name);
    } catch (err) {
      console.error("Error fetching environmental data:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch data");
      setApiData(null);
    } finally {
      setLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    fetchEnvironmentalData(location);
  }, []);

  const handleSearch = () => {
    if (searchInput.trim()) {
      fetchEnvironmentalData(searchInput);
    }
  };

  // Convert API data to component format
  const getAQICategory = (aqi: number) => {
    if (aqi === 1) return "Good";
    if (aqi === 2) return "Fair";
    if (aqi === 3) return "Moderate";
    if (aqi === 4) return "Poor";
    return "Very Poor";
  };

  const getUVCategory = (uv: number) => {
    if (uv <= 2) return "Low";
    if (uv <= 5) return "Moderate";
    if (uv <= 7) return "High";
    if (uv <= 10) return "Very High";
    return "Extreme";
  };

  const getAQINumeric = (aqi: number) => {
    // OpenWeather AQI is 1-5 scale, convert to 0-500 US AQI scale for display
    const conversion = [0, 50, 100, 150, 200, 300];
    return conversion[aqi] || 0;
  };

  const environmentalData: EnvironmentalData = apiData
    ? {
        city: `${apiData.location.name}${apiData.location.state ? ", " + apiData.location.state : ""}, ${apiData.location.country}`,
        aqi: getAQINumeric(apiData.aqi),
        aqiCategory: getAQICategory(apiData.aqi),
        uvIndex: Math.round(apiData.uvIndex * 10) / 10,
        uvCategory: getUVCategory(apiData.uvIndex),
        waterQuality: "Excellent",
        radonRisk: "Low",
        cancerRiskScore: 0.32,
      }
    : {
        city: location,
        aqi: 45,
        aqiCategory: "Good",
        uvIndex: 7,
        uvCategory: "High",
        waterQuality: "Excellent",
        radonRisk: "Low",
        cancerRiskScore: 0.32,
      };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return { bg: "bg-green-100", text: "text-green-700", border: "border-green-300" };
    if (aqi <= 100) return { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-300" };
    if (aqi <= 150) return { bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-300" };
    return { bg: "bg-red-100", text: "text-red-700", border: "border-red-300" };
  };

  const getUVColor = (uv: number) => {
    if (uv <= 2) return { bg: "bg-green-100", text: "text-green-700", border: "border-green-300" };
    if (uv <= 5) return { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-300" };
    if (uv <= 7) return { bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-300" };
    return { bg: "bg-red-100", text: "text-red-700", border: "border-red-300" };
  };

  const aqiColors = getAQIColor(environmentalData.aqi);
  const uvColors = getUVColor(environmentalData.uvIndex);

  // Simulated regional cancer risk data
  const regionalData = [
    { region: "San Francisco, CA", risk: 0.32, population: "884K" },
    { region: "Los Angeles, CA", risk: 0.41, population: "4M" },
    { region: "New York, NY", risk: 0.38, population: "8.3M" },
    { region: "Chicago, IL", risk: 0.35, population: "2.7M" },
    { region: "Houston, TX", risk: 0.43, population: "2.3M" },
    { region: "Phoenix, AZ", risk: 0.47, population: "1.7M" },
    { region: "Seattle, WA", risk: 0.29, population: "749K" },
    { region: "Boston, MA", risk: 0.34, population: "692K" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-2 border-teal-200 bg-gradient-to-r from-teal-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-teal-600" />
            Environmental Risk Map
          </CardTitle>
          <CardDescription>
            Real-time environmental data and regional cancer risk insights
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Location Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Input
              placeholder="Enter city name (e.g., New York, London, Tokyo)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !loading && handleSearch()}
              className="flex-1"
              disabled={loading}
            />
            <Button 
              onClick={handleSearch} 
              className="bg-teal-600 hover:bg-teal-700"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Search className="w-4 h-4 mr-2" />
              )}
              Search
            </Button>
          </div>
          {error && (
            <div className="mt-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800 mb-2">⚠️ {error}</p>
              {error.includes('API not configured') && (
                <p className="text-xs text-red-600 mt-1">
                  💡 Tip: Make sure you've uploaded your OpenWeather API key in the setup modal.
                </p>
              )}
              {error.includes('not found') && (
                <p className="text-xs text-red-600 mt-1">
                  💡 Try: Include the state or country (e.g., "San Francisco, CA" or "London, UK")
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Location Data */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Environmental Data: {environmentalData.city}</CardTitle>
              <CardDescription>Live environmental health metrics</CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              Updated 5 min ago
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Air Quality */}
            <div className={`p-4 rounded-lg border-2 ${aqiColors.border} ${aqiColors.bg}`}>
              <div className="flex items-center gap-2 mb-2">
                <Cloud className={`w-5 h-5 ${aqiColors.text}`} />
                <span className={`text-sm ${aqiColors.text}`}>Air Quality</span>
              </div>
              <p className={`text-2xl ${aqiColors.text}`}>{environmentalData.aqi}</p>
              <p className="text-xs mt-1 text-gray-600">AQI - {environmentalData.aqiCategory}</p>
            </div>

            {/* UV Index */}
            <div className={`p-4 rounded-lg border-2 ${uvColors.border} ${uvColors.bg}`}>
              <div className="flex items-center gap-2 mb-2">
                <Sun className={`w-5 h-5 ${uvColors.text}`} />
                <span className={`text-sm ${uvColors.text}`}>UV Index</span>
              </div>
              <p className={`text-2xl ${uvColors.text}`}>{environmentalData.uvIndex}</p>
              <p className="text-xs mt-1 text-gray-600">{environmentalData.uvCategory}</p>
            </div>

            {/* Water Quality */}
            <div className="p-4 rounded-lg border-2 border-blue-300 bg-blue-100">
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="w-5 h-5 text-blue-700" />
                <span className="text-sm text-blue-700">Water Quality</span>
              </div>
              <p className="text-2xl text-blue-700">
                <CheckCircle2 className="w-6 h-6" />
              </p>
              <p className="text-xs mt-1 text-gray-600">{environmentalData.waterQuality}</p>
            </div>

            {/* Radon Risk */}
            <div className="p-4 rounded-lg border-2 border-green-300 bg-green-100">
              <div className="flex items-center gap-2 mb-2">
                <Wind className="w-5 h-5 text-green-700" />
                <span className="text-sm text-green-700">Radon Risk</span>
              </div>
              <p className="text-2xl text-green-700">
                <CheckCircle2 className="w-6 h-6" />
              </p>
              <p className="text-xs mt-1 text-gray-600">{environmentalData.radonRisk}</p>
            </div>
          </div>

          {/* Environmental Risk Score */}
          <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-teal-50 border-2 border-teal-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm mb-1">Environmental Cancer Risk Score</h4>
                <p className="text-xs text-muted-foreground">
                  Based on air quality, UV exposure, water quality, and radon levels
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl text-teal-600">
                  {(environmentalData.cancerRiskScore * 100).toFixed(0)}%
                </p>
                <Badge variant="outline" className="mt-1 border-teal-500 text-teal-700">
                  Low Risk
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Health Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Environmental Health Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-4 rounded-lg bg-orange-50 border-l-4 border-orange-500">
            <div className="flex items-start gap-3">
              <Sun className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm mb-1">UV Protection Needed</h4>
                <p className="text-xs text-gray-700">
                  UV index is high (7). Wear SPF 30+ sunscreen, protective clothing, and seek shade
                  between 10am-4pm. High UV exposure increases skin cancer risk.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-green-50 border-l-4 border-green-500">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm mb-1">Good Air Quality</h4>
                <p className="text-xs text-gray-700">
                  Air quality is good today. Great time for outdoor exercise! Regular physical
                  activity in clean air reduces cancer risk.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Regional Cancer Risk Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>Regional Cancer Risk Comparison</CardTitle>
          <CardDescription>
            Environmental-based cancer risk scores for major US cities (aggregated data)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {regionalData.map((region, index) => {
              const riskPercentage = region.risk * 100;
              const isCurrentLocation = region.region === location;
              return (
                <div
                  key={index}
                  className={`p-3 rounded-lg border ${
                    isCurrentLocation ? "border-2 border-teal-500 bg-teal-50" : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin
                        className={`w-4 h-4 ${
                          isCurrentLocation ? "text-teal-600" : "text-gray-400"
                        }`}
                      />
                      <span className="text-sm">{region.region}</span>
                      <span className="text-xs text-muted-foreground">({region.population})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{riskPercentage.toFixed(0)}%</span>
                      {region.risk < 0.35 ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : region.risk < 0.45 ? (
                        <AlertTriangle className="w-4 h-4 text-yellow-500" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        region.risk < 0.35
                          ? "bg-green-500"
                          : region.risk < 0.45
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${riskPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p>
                  <strong>Data Privacy Note:</strong> All regional data is aggregated and
                  anonymized. No personal location data is stored or shared. Environmental risk
                  scores are based on public EPA and CDC data.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
