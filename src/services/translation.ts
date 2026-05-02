const apiKey = import.meta.env.VITE_TRANSLATION_API_KEY;

/**
 * Translates a given text to the target language using Google Cloud Translation API.
 * Uses a REST API call since we are calling it directly from the client.
 */
export const translateText = async (text: string, targetLanguage: string): Promise<string> => {
  if (!apiKey) {
    console.warn("Translation API key is not configured. Returning original text.");
    return text;
  }

  // If the target language is english and text is english, etc., we can optimize by not calling
  // But Google Translate handles same-language well by returning original.
  
  try {
    const response = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        target: targetLanguage,
      }),
    });

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data.translations[0].translatedText;
  } catch (error) {
    console.error("Failed to translate text:", error);
    return text; // Fallback to original text on error
  }
};
