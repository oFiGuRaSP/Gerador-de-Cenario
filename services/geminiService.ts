import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GenerationParams, Season, Lighting, AspectRatio, AgeGroup, Scenery } from "../types";

/**
 * Validates if the provided image contains any type of bag.
 */
export const validateIsBag = async (imageData: string): Promise<boolean> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const mimeType = imageData.split(';')[0].split(':')[1] || 'image/jpeg';
  const base64Data = imageData.split(',')[1];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          { text: "Identify if the main object in this image is any type of bag (handbag, backpack, tote, clutch, suitcase, etc.). Respond with exactly one word: 'YES' if it is a bag, or 'NO' if it is not." },
        ],
      },
    });

    const result = response.text?.trim().toUpperCase();
    return result === 'YES';
  } catch (error) {
    console.error("Validation Error:", error);
    return true; 
  }
};

/**
 * Generates the fashion editorial collage.
 */
export const generateFashionCollage = async (params: GenerationParams): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const mimeType = params.bagImage.split(';')[0].split(':')[1] || 'image/jpeg';
  const base64Data = params.bagImage.split(',')[1];
  
  const seasonDescription = {
    [Season.Summer]: "light breathable summer fabrics, sun-drenched airy silhouettes",
    [Season.Autumn]: "sophisticated layering, earthy textures, autumn-inspired knits",
    [Season.Winter]: "luxurious winter wools, heavy cashmere textures, chic cold-weather styling",
    [Season.Spring]: "fresh spring knits, pastel floral tones, soft fluid movement"
  };

  const lightingDescription = {
    [Lighting.GoldenHour]: "warm golden hour lighting with cinematic long shadows",
    [Lighting.Studio]: "high-end commercial studio lighting with crisp details",
    [Lighting.Natural]: "soft natural daylight in an elegant outdoor setting",
    [Lighting.Dramatic]: "moody high-contrast lighting with artistic deep shadows",
    [Lighting.Cloudy]: "soft diffused overcast lighting for a calm natural look",
    [Lighting.Twilight]: "atmospheric twilight blue-hour light",
    [Lighting.Neon]: "modern neon city lights with vibrant glows",
    [Lighting.Underwater]: "ethereal underwater lighting with rippling light patterns"
  };

  const sceneryDescription = {
    [Scenery.Random]: "an elegant high-fashion location",
    [Scenery.Garden]: "a manicured classical European garden with stone paths",
    [Scenery.Forest]: "a serene sun-dappled forest",
    [Scenery.Beach]: "a luxury coastal beach with white sand",
    [Scenery.Snow]: "a pristine winter mountain landscape",
    [Scenery.FlowerField]: "a vast blooming wildflower field",
    [Scenery.GrassField]: "a rolling green meadow under an open sky",
    [Scenery.UrbanChic]: "a modern high-end city street with luxury architecture",
    [Scenery.Desert]: "golden desert dunes under a clear sky",
    [Scenery.LuxuryInterior]: "a sophisticated luxury mansion interior with marble accents",
    [Scenery.ClassicMansion]: "the grand facade of a classical historic mansion"
  };

  const particleType = {
    [Scenery.Random]: "glowing particles",
    [Scenery.Garden]: "drifting flower petals",
    [Scenery.Forest]: "dancing forest motes",
    [Scenery.Beach]: "shimmering sea mist",
    [Scenery.Snow]: "delicate falling snowflakes",
    [Scenery.FlowerField]: "swirling petals",
    [Scenery.GrassField]: "soft seeds",
    [Scenery.UrbanChic]: "city light bokeh",
    [Scenery.Desert]: "fine golden sand",
    [Scenery.LuxuryInterior]: "elegant dust motes",
    [Scenery.ClassicMansion]: "shimmering particles"
  };

  const dividerColor = {
    [Scenery.Random]: "pure white",
    [Scenery.Garden]: "soft sage green",
    [Scenery.Forest]: "deep moss green",
    [Scenery.Beach]: "sand beige",
    [Scenery.Snow]: "cool ice blue",
    [Scenery.FlowerField]: "pale rose",
    [Scenery.GrassField]: "natural green",
    [Scenery.UrbanChic]: "slate gray",
    [Scenery.Desert]: "golden ochre",
    [Scenery.LuxuryInterior]: "champagne gold",
    [Scenery.ClassicMansion]: "creamy ivory"
  };

  const ageDescription = {
    [AgeGroup.Adult]: "The models are elegant adult women.",
    [AgeGroup.Child]: "The models are graceful young girls around 10 years old, styled in wholesome high-fashion.",
    [AgeGroup.Teen]: "The models are stylish pre-teen girls around 12 years old with a youthful fashion sense."
  };

  const modelInteraction = params.holdBag 
    ? "The model is gracefully holding and showcasing the bag."
    : "The bag is placed within the scene near the model.";

  const particlesPrompt = params.addSparkles 
    ? `The left column features visible ${particleType[params.scenery]} floating in the air for atmospheric depth.`
    : "";

  const prompt = `Create a professional high-fashion editorial collage for a luxury bag brand. 
  
  MANDATORY LAYOUT STRUCTURE AND FRAMING (STRICT COMPOSITION):
  - The final image must be a grid collage with CLEARLY VISIBLE INTERNAL DIVIDER LINES in ${dividerColor[params.scenery]} color.
  - LEFT COLUMN: Takes up the left vertical half of the canvas. The image is framed at the full height of the canvas.
  - RIGHT COLUMN: Takes up the right vertical half of the canvas. It is split horizontally into two distinct sections:
    - TOP RIGHT SECTION: A small panel occupying the top quarter of the right column's height.
    - BOTTOM RIGHT SECTION: A large panel occupying the bottom three-quarters of the right column's height.

  DIVIDER LINES SPECIFICATION:
  - All internal borders between the panels must be sharp, solid, 3-pixel wide lines in ${dividerColor[params.scenery]} color. They must be consistent across the entire image.

  CONTENT SPECIFICATIONS (NO TEXT):
  - LEFT COLUMN (Full vertical height): A full-body fashion shot of a female model from head to toe. ${particlesPrompt}
  - TOP RIGHT SECTION (Top quarter): A clean, close-up professional product shot of the bag from the reference image, centered perfectly.
  - BOTTOM RIGHT SECTION (Bottom three-quarters): A waist-up (bust) portrait of a female model filling the frame.
  
  ENVIRONMENT & STYLE:
  - SETTING: All panels are set in ${sceneryDescription[params.scenery]}.
  - LIGHTING: Consistent ${lightingDescription[params.lighting]} across all panels.
  - STYLE: ${seasonDescription[params.season]}.
  - MODELS: ${ageDescription[params.ageGroup]} (All models are female).
  - COLOR HARMONY: Model outfits must perfectly coordinate with the specific colors of the bag in the reference image.
  
  ${modelInteraction}
  
  ABSOLUTE NEGATIVE CONSTRAINT:
  - DO NOT INCLUDE ANY TEXT, NUMBERS, SYMBOLS, PERCENTAGES (%, 25, 75), WATERMARKS, OR LABELS ON THE IMAGE.
  - The final image should be purely photographic.
  - Visual Quality: Photorealistic, 8k, luxury fashion magazine aesthetic. Only sharp internal grid dividers.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: params.aspectRatio === AspectRatio.Vertical ? "9:16" : "16:9",
        },
      },
    });

    const candidate = response.candidates?.[0];
    
    if (candidate?.finishReason === 'SAFETY') {
      throw new Error("A imagem foi bloqueada pelos filtros de segurança. Tente uma combinação diferente de cenário ou idade.");
    }

    if (!candidate?.content?.parts) {
      throw new Error("O modelo não retornou uma imagem. Tente simplificar seu pedido ou use uma foto diferente da bolsa.");
    }

    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("Não foi possível extrair a imagem da resposta do modelo.");
  } catch (error: any) {
    console.error("Gemini Image Generation Error:", error);
    throw error;
  }
};