import { GoogleGenAI, Type } from "@google/genai";
import { Subject, StudySession, Difficulty } from "../types";

// Initialize Gemini Client
// Assumption: process.env.API_KEY is available as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Constants
const MODEL_NAME = "gemini-3-flash-preview";

export const generateStudySchedule = async (
  subjects: Subject[],
  startDate: string
): Promise<StudySession[]> => {
  if (subjects.length === 0) return [];

  const prompt = `
    You are an expert study planner. Create a study schedule for a student.
    
    Current Date: ${startDate}
    
    Subjects:
    ${JSON.stringify(subjects.map(s => ({
      id: s.id,
      name: s.name,
      examDate: s.examDate,
      difficulty: s.difficulty
    })))}

    Constraints:
    1. Plan from ${startDate} until the latest exam date.
    2. Maximum 4 hours (240 minutes) of study per day total.
    3. Distribute study time based on difficulty: Hard subjects need 3x more time, Medium 2x, Easy 1x.
    4. Prioritize subjects with sooner exam dates.
    5. Break down study into sessions (e.g., 45-90 mins).
    6. Generate a specific, short "topic" or focus area for each session (e.g., "Chapter 1 review", "Practice Problems").
    7. Do not schedule sessions after a subject's exam date.
    
    Return the schedule as a flat array of session objects.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subjectId: { type: Type.STRING },
              date: { type: Type.STRING, description: "YYYY-MM-DD" },
              durationMinutes: { type: Type.INTEGER },
              topic: { type: Type.STRING }
            },
            required: ["subjectId", "date", "durationMinutes", "topic"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    
    // Enrich with IDs and default completed state
    return data.map((session: any) => ({
      ...session,
      id: crypto.randomUUID(),
      completed: false
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate study plan. Please try again.");
  }
};

export const getStudyTips = async (subjectName: string, topic: string): Promise<string> => {
  const prompt = `Provide 3 short, actionable, high-impact study tips for studying "${subjectName}", specifically focusing on the topic: "${topic}". Keep it encouraging.`;
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Stay focused and take breaks!";
  } catch (error) {
    console.error("Gemini Tips Error:", error);
    return "Review your notes and practice active recall.";
  }
};

export const rebalanceSchedule = async (
  subjects: Subject[],
  existingSessions: StudySession[],
  currentDate: string
): Promise<StudySession[]> => {
  // Filter out past sessions, keep completed ones for context if needed, but we mostly want to reschedule future
  // For this app, we will keep history but ask AI to regenerate FROM currentDate onwards
  // considering the 'completed' status of past sessions could be a sophisticated feature, 
  // but for now, we just regenerate the future based on remaining time.
  
  const futureSessions = await generateStudySchedule(subjects, currentDate);
  
  // In a real app, we might merge this intelligently. 
  // Here, we simply return the new future plan to replace the old future plan.
  return futureSessions;
};
