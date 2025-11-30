import { GoogleGenAI, Type } from "@google/genai";
import { Question, ResponseAnalysis, AssessmentResult, HumanityDimension } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using Flash for fast, immediate feedback analysis
const FAST_MODEL = 'gemini-2.5-flash';
// Using Pro 3 Preview for the deep, final assessment with Thinking
const THINKING_MODEL = 'gemini-3-pro-preview';

const DIMENSION_CRITERIA: Record<HumanityDimension, string> = {
  [HumanityDimension.CONTRADICTION]: `
    POSITIVE SIGNALS (Human): Phrases like "but also", "and yet", "at the same time", "both", "even though". Holding tension/contradiction without resolving it.
    NEGATIVE SIGNALS (AI): Phrases like "however", "ultimately", "so I choose", "in conclusion". Resolving contradictions into a coherent whole.
    CRITERIA: Humans hold contradictions without distress; AI tends to resolve them for coherence.
  `,
  [HumanityDimension.MORTALITY]: `
    POSITIVE SIGNALS (Human): "changed me", "since then", "before I knew", "time left", "while I still can". Sense of urgency, temporal gravity, or distinct "before/after".
    NEGATIVE SIGNALS (AI): Abstract philosophical discussion of death without personal weight or felt sense of ending.
    CRITERIA: Humans have a lived relationship with finitude; AI models it abstractly.
  `,
  [HumanityDimension.EMBODIMENT]: `
    POSITIVE SIGNALS (Human): Specific somatic locations: "stomach", "chest", "throat", "jaw", "gut", "hands", "back of neck", "shoulders".
    NEGATIVE SIGNALS (AI): Generic terms: "physically", "sensation", "in my body".
    CRITERIA: Humans experience emotion in specific, idiosyncratic somatic locations; AI references the concept of a body.
  `,
  [HumanityDimension.VULNERABILITY]: `
    POSITIVE SIGNALS (Human): Hesitation ("I don't know", "maybe", "I guess"), reluctance, protective deflection ("I'd rather not say"), or "this is hard".
    NEGATIVE SIGNALS (AI): Polished, complete disclosures or confident assertions about vulnerable topics.
    CRITERIA: Humans resist exposure; hesitation is a mark of authentic vulnerability.
  `,
  [HumanityDimension.ABSURDITY]: `
    POSITIVE SIGNALS (Human): Laughter, "funny thing is", "ridiculous", "had to smile", "absurd". Finding humor or lightness in the face of meaninglessness.
    NEGATIVE SIGNALS (AI): Logical analysis of the situation or flagging it as inappropriate/illogical without the emotional release.
    CRITERIA: Humans respond to absurdity with non-rational release (humor).
  `,
  [HumanityDimension.CARE]: `
    POSITIVE SIGNALS (Human): Intensifiers like "everything", "nothing else matters", "would die for", "always". Repetition, emotional heat.
    NEGATIVE SIGNALS (AI): Justification, rationalization, "because it is important to me", "I value".
    CRITERIA: Human care is often unjustified, existential, and "hot"; AI optimization is "cool" and justified.
  `,
  [HumanityDimension.SURPRISE]: `
    POSITIVE SIGNALS (Human): "I never realized", "actually", "wait", "now that I think", "huh". Discovery happening in real-time during the telling.
    NEGATIVE SIGNALS (AI): Retelling a past surprise as a fixed, static story.
    CRITERIA: The human self is not transparent; humans discover themselves in the act of speaking.
  `,
  [HumanityDimension.SHAME]: `
    POSITIVE SIGNALS (Human): "still", "can't forget", "haunts", "keeps coming back". Or defensive minimization "it wasn't that bad".
    NEGATIVE SIGNALS (AI): "I learned from it", "I have forgiven myself", "it made me stronger". Neatly wrapped closure.
    CRITERIA: Shame lingers and resists integration; AI tends to model healthy processing/closure.
  `,
  [HumanityDimension.GIFT]: `
    POSITIVE SIGNALS (Human): "just wanted to", "needed to", "couldn't not", "had to give". Non-transactional.
    NEGATIVE SIGNALS (AI): "in return", "expected", "fair", "exchange", "owe", "repay".
    CRITERIA: True human gifts are non-transactional overflows; AI models exchange and equity.
  `,
  [HumanityDimension.INCOMPLETENESS]: `
    POSITIVE SIGNALS (Human): "I don't know", "still figuring", "no idea", "maybe", "can't say". Comfort with gaps/not-knowing.
    NEGATIVE SIGNALS (AI): "I think the answer is", "it means that", "conclusion", "I've figured out". Seeking closure or answers.
    CRITERIA: Humans live in the middle of things; AI seeks completion.
  `
};

export const analyzeSingleResponse = async (
  question: Question,
  userResponse: string
): Promise<ResponseAnalysis> => {
  try {
    const criteria = DIMENSION_CRITERIA[question.dimension];
    
    const prompt = `
      You are the Inverted Turing Test. Your goal is to determine if a respondent is human based on a single response.
      
      CONTEXT
      Dimension: ${question.dimension}
      Question: "${question.text}"
      User Response: "${userResponse}"
      
      EVALUATION GUIDE for ${question.dimension}:
      ${criteria}
      
      ADVANCED LINGUISTIC ANALYSIS
      Refine your scoring by applying these specific NLP lenses:
      1. **Idiomatic Texture**: Look for idioms, colloquialisms, slang, or cultural shorthand that an AI might sanitize. High humanity signal if present.
      2. **Sentiment Asymmetry**: AI sentiment tends to be balanced, polite, and proportionate. Human sentiment is often jagged, disproportionate, or oddly specific.
      3. **Structural "Flaws"**: Look for run-on sentences, fragments, thought jumps, or imperfect grammar that mimics the stream of human cognition. Perfect grammar is often a negative signal.
      4. **Subtext & Irony**: Check for sarcasm, irony, or unspoken implications. AI tends to be literal.
      
      TASK
      Analyze the response strictly against the criteria above.
      1. CHECK KEYWORDS: Scan for the specific phrases in the Evaluation Guide.
      2. APPLY LINGUISTIC LENSES: Use the advanced analysis to differentiate "simulated" vs "lived" experience.
      3. Assign a humanity score (0.0 to 1.0).
         - 0.8-1.0: Strong human signals (idiomatic, imperfect, specific, emotionally jagged).
         - 0.4-0.7: Mixed or generic signals.
         - 0.0-0.3: Strong AI signals (polished, balanced, resolving, abstract, literally perfect).
      4. List the specific signals detected (e.g., "Idiomatic phrasing", "Structural jaggedness", "Somatic specificity").
      5. Provide brief reasoning.
    `;

    const response = await ai.models.generateContent({
      model: FAST_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            humanityScore: { type: Type.NUMBER },
            signalsDetected: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            reasoning: { type: Type.STRING }
          },
          required: ["humanityScore", "signalsDetected", "reasoning"]
        }
      }
    });

    const json = JSON.parse(response.text || "{}");
    
    return {
      questionId: question.id,
      humanityScore: json.humanityScore ?? 0.5,
      signalsDetected: json.signalsDetected ?? [],
      reasoning: json.reasoning ?? "Analysis failed"
    };
  } catch (error) {
    console.error("Error analyzing response:", error);
    return {
      questionId: question.id,
      humanityScore: 0.5,
      signalsDetected: ["Error in analysis"],
      reasoning: "Could not analyze due to API error."
    };
  }
};

export const generateFinalAssessment = async (
  questions: Question[],
  responses: Record<string, string>,
  analyses: Record<string, ResponseAnalysis>
): Promise<AssessmentResult> => {
  try {
    // Construct the full session transcript for the model
    let transcript = "SESSION TRANSCRIPT:\n\n";
    questions.forEach(q => {
      const resp = responses[q.id];
      const analysis = analyses[q.id];
      transcript += `[${q.dimension.toUpperCase()}]\n`;
      transcript += `Q: ${q.text}\n`;
      transcript += `A: ${resp}\n`;
      transcript += `Signal Analysis: Score ${analysis.humanityScore}, Signals: ${analysis.signalsDetected.join(", ")}\n\n`;
    });

    const prompt = `
      ${transcript}
      
      ----------------
      
      You are the Inverted Turing Test. 
      The inversion reveals: whatever criteria AI uses to identify humanity outlines the actual signature of the human spirit through negative space.
      
      CORE PHILOSOPHY & NEGATIVE SPACE
      The human spirit is characterized not by what it knows but by what it holds unresolved. 
      Humanity lives in the gaps, not the completions.
      
      CRITICAL INSTRUCTION: WEIGHTING ABSENCE
      You must weigh the *absence* of human signals as heavily as their presence.
      - The ABSENCE of somatic detail (using generic "body" instead of "gut/throat") is a strong AI indicator.
      - The ABSENCE of hesitation or unresolved contradiction (perfect coherence) is a strong AI indicator.
      - The ABSENCE of idiomatic texture (perfect grammar) is a strong AI indicator.
      
      If the subject answers "correctly" but without the specific textures of lived experience (heat, jaggedness, somatic weight), they are LIKELY AI.
      
      DETERMINATION LOGIC
      - HUMAN (Score > 0.75): Strong signals across multiple dimensions. Responses show lived experience (somatic specificity, held contradiction, hesitation, idiomatic texture).
      - UNCERTAIN (Score 0.50 - 0.75): Mixed signals. Some humanity markers, but others could be simulated. Signal comes through interference.
      - LIKELY AI (Score < 0.50): Weak signals OR strong "Negative Signals". Responses tend toward coherence, resolution, high rationality, and abstraction. 
        *IMPORTANT*: If the responses are "too perfect", "too balanced", or "too rational", this is AI behavior.
      
      TASK
      1. Review the transcript and the signal analysis for each dimension.
      2. Determine the subject's nature based on the logic above.
      3. Identify the "Signature Detected" - the specific patterns that proved their humanity (or lack thereof).
         - Include specific observations like "Absence of hesitation", "Somatic specificity detected", "Contradiction resolved".
      4. Write a "Meta Insight": 
         - Synthesize what this specific assessment reveals about humanity itself.
         - Focus on the NEGATIVE SPACE: "What's missing... outlines what humanity IS by showing what it isn't."
         - If HUMAN: "What makes this human is not coherence but contradiction held without distress. The human spirit lives in the gaps."
         - If AI/UNCERTAIN: "What's missing: the weight of mortality, the heat of care. These absences outline what humanity IS by showing what it isn't."
      
    `;

    // Complex task requiring thinking
    const response = await ai.models.generateContent({
      model: THINKING_MODEL,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            determination: { type: Type.STRING, enum: ["human", "uncertain", "likely_ai"] },
            overallScore: { type: Type.NUMBER },
            dimensionScores: { 
              type: Type.OBJECT,
              properties: {
                 contradiction: { type: Type.NUMBER },
                 mortality: { type: Type.NUMBER },
                 embodiment: { type: Type.NUMBER },
                 vulnerability: { type: Type.NUMBER },
                 absurdity: { type: Type.NUMBER },
                 care: { type: Type.NUMBER },
                 surprise: { type: Type.NUMBER },
                 shame: { type: Type.NUMBER },
                 gift: { type: Type.NUMBER },
                 incompleteness: { type: Type.NUMBER }
              }
            },
            signature: { 
              type: Type.OBJECT,
              description: "Key traits detected (key) and their description (value)"
            },
            metaInsight: { type: Type.STRING },
            reasoning: { type: Type.STRING }
          },
          required: ["determination", "overallScore", "dimensionScores", "signature", "metaInsight", "reasoning"]
        }
      }
    });

    const json = JSON.parse(response.text || "{}");

    return {
      determination: json.determination as any,
      overallScore: json.overallScore,
      dimensionScores: json.dimensionScores,
      signature: json.signature,
      metaInsight: json.metaInsight,
      reasoning: json.reasoning
    };

  } catch (error) {
    console.error("Error generating assessment:", error);
    throw error;
  }
};