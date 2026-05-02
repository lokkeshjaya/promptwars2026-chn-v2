import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// Initialize the API only if the key is available
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export interface ExtractedTask {
  title: string;
  assignee: string | null;
  deadline: string | null;
}

/**
 * Uses Gemini to parse a chat message and extract a potential task.
 * Returns null if no actionable task is found.
 */
export const extractTaskFromMessage = async (message: string): Promise<ExtractedTask | null> => {
  if (!genAI) {
    console.warn("Gemini API key is not configured. Task extraction disabled.");
    return null;
  }

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
    Analyze the following chat message to determine if it contains an actionable task. 
    If it DOES contain a task, extract the task title, the assignee (who is supposed to do it), and the deadline (if mentioned).
    If it DOES NOT contain an actionable task, return exactly the string "NO_TASK".

    Respond ONLY with a valid JSON object in the following format (or "NO_TASK"):
    {
      "title": "Brief description of the task",
      "assignee": "Name of the person assigned, or null if unassigned",
      "deadline": "Deadline string, or null if no deadline is specified"
    }

    Message: "${message}"
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    if (text === "NO_TASK") {
      return null;
    }

    // Attempt to parse JSON. Gemini might wrap it in markdown blocks.
    const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const task = JSON.parse(jsonStr) as ExtractedTask;
    
    // Basic validation
    if (task.title) {
      return task;
    }
    return null;
  } catch (error) {
    console.error("Failed to extract task:", error);
    return null;
  }
};

/**
 * Uses Gemini to summarize an array of stand-up updates into a bulleted list.
 */
export const summarizeStandups = async (updates: string[]): Promise<string> => {
  if (!genAI) {
    return "Gemini API key is not configured. Summary unavailable.";
  }

  if (!updates || updates.length === 0) {
    return "No updates to summarize.";
  }

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
    You are an agile project manager. Please summarize the following daily stand-up updates into a concise, professional, bulleted report. 
    Highlight key accomplishments, blockers, and next steps across the team.

    Updates:
    ${updates.map((u, i) => `[Update ${i + 1}]: ${u}`).join('\n')}
  `;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Failed to generate summary:", error);
    return "An error occurred while generating the summary.";
  }
};
