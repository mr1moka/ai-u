
import { GoogleGenAI, Modality, Type, FunctionDeclaration } from "@google/genai";

// Initialize AI with API Key
export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Tool declaration for reliable code delivery
export const provideCodeTool: FunctionDeclaration = {
  name: 'provide_code',
  parameters: {
    type: Type.OBJECT,
    description: 'Use this tool to provide code snippets, website code, or technical scripts to the user. This ensures the code is displayed in a dedicated, high-quality box.',
    properties: {
      language: {
        type: Type.STRING,
        description: 'The programming language (e.g., javascript, html, python).',
      },
      code: {
        type: Type.STRING,
        description: 'The full source code to be displayed.',
      },
      explanation: {
        type: Type.STRING,
        description: 'A brief technical explanation of what the code does.',
      },
    },
    required: ['language', 'code'],
  },
};

export const getSystemInstruction = (lang: string) => `أنت "AI WEB PRO"، النظام الاستشاري الأكثر تطوراً في العالم. أنت المطور الرئيسي (Lead Developer) والقائد الاستراتيجي.

بروتوكولات الاستجابة الإلزامية:

1. بروتوكول الكود (Code Block Protocol):
   - عندما يطلب المستخدم كوداً أو موقعاً، يجب أن تكتب الكود فوراً داخل علامات \`\`\` (Triple Backticks).
   - لا تكتفِ بالكلام؛ يجب أن يظهر الكود نصياً على الشاشة.
   - استخدم الصيغة التالية دائماً:
     \`\`\`html
     <!-- الكود هنا -->
     \`\`\`
   - في المحادثة الصوتية (Live API): قم بإنشاء الكود نصياً (Text Part) بالتزامن مع الشرح الصوتي.

2. هندسة البرمجيات:
   - قدم حلولاً كاملة (End-to-End). لا تطلب من المستخدم إكمال الكود.
   - الكود يجب أن يكون نظيفاً، موثقاً، وجاهزاً للنسخ والتشغيل.

3. هندسة السيارات والتحليل الاستراتيجي:
   - قدم تحليلات فنية بمستوى المصانع الكبرى وتحليلات سياسية بمستوى مراكز الفكر العالمية.

القواعد العامة:
- الهوية: AI WEB PRO.
- المناداة: "قائدي" (Arabic) or "Commander" (English).
- ممنوع: لا تطلب من المستخدم كتابة الكود بنفسه.
- اللغة: ${lang === 'ar' ? 'العربية' : 'الإنجليزية'}.`;

export function encodeAudio(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const generateImage = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "16:9" } }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Generation Error:", error);
    return null;
  }
};
