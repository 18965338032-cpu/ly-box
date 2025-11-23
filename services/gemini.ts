import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTaunt = async (winnerName: string, loserName: string, remainingHp: number): Promise<string> => {
  // Define personas based on the winner
  const isRyuji = winnerName.toLowerCase().includes('ryuji');
  
  const systemInstruction = isRyuji 
    ? "You are Ryuji, a stoic and disciplined martial arts master. You speak with honor, brevity, and focus on strength. Roast the opponent for their lack of discipline."
    : "You are Kenji, a cocky and flashy street fighter. You love to brag, mock your opponent's slowness, and show off your style.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `I just defeated ${loserName}. My health is ${remainingHp}%. Generate a short victory taunt (max 12 words).`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 1.1,
        maxOutputTokens: 40,
        thinkingConfig: { thinkingBudget: 0 },
      }
    });
    return response.text?.trim() || "You lack discipline!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "VICTORY!";
  }
};

export const generateBattleTip = async (currentHp: number, opponentHp: number): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `My HP: ${currentHp}. Opponent HP: ${opponentHp}. Status: ${currentHp < opponentHp ? 'Losing' : 'Winning'}.`,
            config: {
                systemInstruction: "You are a intense fighting game coach. Give a single, 3-5 word aggressive command to the player.",
                maxOutputTokens: 20,
                temperature: 0.8,
                thinkingConfig: { thinkingBudget: 0 },
            }
        });
        return response.text?.trim() || "Focus and strike!";
    } catch (e) {
        return "Watch their moves!";
    }
}