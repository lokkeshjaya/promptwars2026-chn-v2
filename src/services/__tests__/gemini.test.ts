import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the environment variable before importing the module
vi.mock('import.meta', () => ({
  env: { VITE_GEMINI_API_KEY: 'test-key' }
}));

// Mock the Gemini SDK
const mockGenerateContent = vi.fn();
vi.mock('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
      getGenerativeModel: vi.fn().mockReturnValue({
        generateContent: mockGenerateContent
      })
    }))
  };
});

import { extractTaskFromMessage } from '../gemini';

describe('extractTaskFromMessage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should extract task details from a clear message', async () => {
    // Arrange: Mock Gemini returning a JSON string wrapped in markdown
    const mockResponseText = `\`\`\`json
    {
      "title": "fix the header",
      "assignee": "John",
      "deadline": "tomorrow"
    }
    \`\`\``;
    
    mockGenerateContent.mockResolvedValue({
      response: { text: () => mockResponseText }
    });

    // Act
    const result = await extractTaskFromMessage("John, please fix the header by tomorrow");

    // Assert
    expect(result).not.toBeNull();
    expect(result?.title).toBe("fix the header");
    expect(result?.assignee).toBe("John");
    expect(result?.deadline).toBe("tomorrow");
  });

  it('should return null when the message contains no task', async () => {
    // Arrange
    mockGenerateContent.mockResolvedValue({
      response: { text: () => "NO_TASK" }
    });

    // Act
    const result = await extractTaskFromMessage("Hey everyone, how was your weekend?");

    // Assert
    expect(result).toBeNull();
  });
});

import { summarizeStandups } from '../gemini';

describe('summarizeStandups', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should generate a summary when provided with updates', async () => {
    // Arrange
    const mockSummary = "* John finished API\n* Jane fixed UI";
    mockGenerateContent.mockResolvedValue({
      response: { text: () => mockSummary }
    });

    // Act
    const result = await summarizeStandups(["Finished API", "Fixed UI"]);

    // Assert
    expect(result).toBe(mockSummary);
  });
});
