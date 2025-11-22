import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { MessageCircle, Send, Bot, User, Sparkles, AlertCircle } from "lucide-react";
import type { RiskResult, UserProfile } from "../utils/riskEngine";
import { Alert, AlertDescription } from "./ui/alert";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  error?: boolean;
}

interface AICoachProps {
  riskResult: RiskResult;
  userProfile: UserProfile;
}

export function AICoach({ riskResult, userProfile }: AICoachProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: `Hi! I'm your AI health coach powered by Prevonco. I'm here to help you understand your cancer risk and guide you toward healthier habits. Your current risk level is ${riskResult.riskCategory.toLowerCase()}, with a risk index of ${(riskResult.cancerRiskIndex * 100).toFixed(0)}%. How can I help you today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Simulated AI responses based on user input and risk profile
  const generateResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    // Topic-based responses
    if (lowerMessage.includes("smoking") || lowerMessage.includes("quit")) {
      return `Based on your profile, ${
        userProfile.smoking !== "never"
          ? `quitting smoking could reduce your cancer risk by approximately 20-30%. Here are some evidence-based strategies:\n\n1. Nicotine replacement therapy (patches, gum)\n2. Prescription medications (varenicline, bupropion)\n3. Behavioral support groups\n4. Mobile apps like "Quit Genius" or "Smoke Free"\n\nWould you like specific resources or a personalized quit plan?`
          : "you're already a non-smoker, which is excellent! This significantly reduces your cancer risk compared to smokers."
      }`;
    }

    if (lowerMessage.includes("diet") || lowerMessage.includes("food") || lowerMessage.includes("nutrition")) {
      return `Your current diet quality is rated as "${userProfile.diet}". To optimize cancer prevention:\n\n• Increase fiber intake (25-30g daily)\n• Eat 5+ servings of colorful vegetables/fruits\n• Reduce processed meats and red meat\n• Include cruciferous vegetables (broccoli, cauliflower)\n• Choose whole grains over refined carbs\n• Add omega-3 rich foods (fish, walnuts, flaxseed)\n\nWould you like a sample meal plan based on cancer-prevention research?`;
    }

    if (lowerMessage.includes("exercise") || lowerMessage.includes("workout") || lowerMessage.includes("activity")) {
      return `Your current activity level is "${userProfile.exercise}". ${
        userProfile.exercise === "sedentary" || userProfile.exercise === "light"
          ? "Research shows that 150 minutes of moderate exercise per week can reduce cancer risk by 20-30%.\n\nHere's a starter plan:\n• Week 1-2: 20 min walks, 3x/week\n• Week 3-4: 30 min brisk walks, 4x/week\n• Week 5+: 40 min mixed cardio, 5x/week\n\nEven small increases in activity make a significant difference!"
          : "Great job staying active! Maintain your current routine and consider adding strength training 2x/week for additional benefits."
      }`;
    }

    if (lowerMessage.includes("stress") || lowerMessage.includes("anxiety") || lowerMessage.includes("mental")) {
      return `Your stress level is "${userProfile.stress}". Chronic stress can suppress immune function and increase cancer risk.\n\nEvidence-based stress reduction techniques:\n• Mindfulness meditation (10-20 min daily)\n• Deep breathing exercises (4-7-8 technique)\n• Regular physical activity\n• Social connection and support\n• Adequate sleep (7-9 hours)\n• Professional counseling if needed\n\nWould you like guided meditation resources or stress-tracking tools?`;
    }

    if (lowerMessage.includes("sleep")) {
      return `You're currently averaging ${userProfile.sleep} hours of sleep per night. ${
        userProfile.sleep < 7
          ? "Research indicates that less than 7 hours of sleep is associated with increased cancer risk.\n\nSleep hygiene tips:\n• Consistent sleep schedule (even on weekends)\n• Dark, cool bedroom (65-68°F)\n• No screens 1 hour before bed\n• Limit caffeine after 2pm\n• Regular exercise (but not close to bedtime)\n• Consider melatonin supplements (consult doctor first)"
          : "Excellent! You're getting sufficient sleep, which supports healthy immune function and DNA repair."
      }`;
    }

    if (lowerMessage.includes("risk") || lowerMessage.includes("score") || lowerMessage.includes("why")) {
      const topFactors = riskResult.keyDrivers.slice(0, 3);
      return `Your ${riskResult.riskCategory.toLowerCase()} risk (${(riskResult.cancerRiskIndex * 100).toFixed(0)}%) is primarily influenced by:\n\n${topFactors
        .map(
          (f, i) =>
            `${i + 1}. ${f.factor}: ${f.direction === "negative" ? "increases" : "decreases"} risk by ${(f.impact * 100).toFixed(1)}%`
        )
        .join("\n")}\n\nThe good news is that lifestyle factors are modifiable. Small, consistent changes can significantly reduce your risk over time.`;
    }

    if (lowerMessage.includes("improve") || lowerMessage.includes("reduce") || lowerMessage.includes("lower")) {
      const topRecs = riskResult.recommendations.slice(0, 3);
      return `Here are your top 3 actionable steps to reduce cancer risk:\n\n${topRecs
        .map((r, i) => `${i + 1}. ${r.title}\n   ${r.description}`)
        .join("\n\n")}\n\nFocus on one habit at a time. Research shows that gradual changes are more sustainable than trying to change everything at once.`;
    }

    if (lowerMessage.includes("supplement") || lowerMessage.includes("vitamin")) {
      return `While supplements can play a role, whole foods are preferred for cancer prevention. Evidence-based supplements:\n\n• Vitamin D (if deficient) - 1000-2000 IU daily\n• Omega-3 fatty acids - 1000mg EPA/DHA daily\n• Vitamin B12 (for vegans/vegetarians)\n\nAvoid mega-doses of antioxidants, which may interfere with cancer treatments. Always consult your doctor before starting supplements.`;
    }

    if (lowerMessage.includes("screen") || lowerMessage.includes("test") || lowerMessage.includes("checkup")) {
      return `Cancer screening recommendations based on your age (${userProfile.age}):\n\n• Colonoscopy: Starting age 45\n• Mammography (women): Starting age 40-50\n• Pap smear (women): Ages 21-65\n• Low-dose CT (smokers): Ages 50-80\n• Skin checks: Annual full-body exam\n\nFamily history may warrant earlier or more frequent screening. Please discuss with your healthcare provider.`;
    }

    // Default response
    return `That's a great question! As your AI health coach, I can help you with:\n\n• Understanding your cancer risk factors\n• Nutrition and diet optimization\n• Exercise and physical activity plans\n• Stress management techniques\n• Sleep improvement strategies\n• Screening recommendations\n• Habit tracking and accountability\n\nWhat specific aspect would you like to explore?`;
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setIsTyping(true);

    try {
      // Try to use Gemini AI API via backend
      const { sendChatMessage } = await import("../utils/api");
      
      const conversationHistory = messages.map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await sendChatMessage(
        currentInput,
        conversationHistory,
        userProfile,
        riskResult
      );

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.message,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.log("Gemini AI API error, falling back to local responses:", error);
      
      // Fallback to local simulated responses
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: generateResponse(currentInput),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    "How can I improve my diet?",
    "Create an exercise plan for me",
    "What are my biggest risk factors?",
    "Help me manage stress better",
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-2 rounded-full">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            AI Health Coach
          </CardTitle>
          <CardDescription>
            Personalized guidance powered by medical research and AI
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Chat Interface */}
      <Card>
        <CardContent className="p-0">
          {/* Messages */}
          <div className="h-[500px] overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarFallback
                    className={
                      message.role === "assistant"
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white"
                        : "bg-gray-200"
                    }
                  >
                    {message.role === "assistant" ? (
                      <Bot className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </AvatarFallback>
                </Avatar>
                <div
                  className={`flex-1 max-w-[80%] ${
                    message.role === "user" ? "text-right" : "text-left"
                  }`}
                >
                  <div
                    className={`inline-block rounded-lg px-4 py-2 ${
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{message.content}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                    <Bot className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-gray-100 rounded-lg px-4 py-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length === 1 && (
            <div className="px-6 pb-4 border-t pt-4">
              <p className="text-sm text-muted-foreground mb-2">Suggested questions:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((question, i) => (
                  <Badge
                    key={i}
                    variant="outline"
                    className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                    onClick={() => setInput(question)}
                  >
                    {question}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Ask me anything about cancer prevention..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}