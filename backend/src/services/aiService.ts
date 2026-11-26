import { env } from '../config/env';
import { searchClinics } from '../repositories/clinicRepository';
import { PublicClinic } from '../repositories/clinicRepository';

export interface ChatResponse {
  message: string;
  clinics?: PublicClinic[];
  aiAvailable: boolean;
}

const MEDICAL_KEYWORDS = [
  'diagnos', 'prescri', 'treatment plan', 'symptom meaning', 'medic advice',
  'emergency care', 'surgery recommend', 'therapist recommend', 'cure for'
];

function hasMedicalContent(text: string): boolean {
  const lower = text.toLowerCase();
  return MEDICAL_KEYWORDS.some(kw => lower.includes(kw));
}

async function searchClinicsForAI(location?: string, service?: string): Promise<PublicClinic[]> {
  const result = await searchClinics({
    location: location?.substring(0, 100),
    service: service?.substring(0, 100),
    page: 1,
    limit: 5,
  });
  return result.clinics;
}

export async function processChat(message: string): Promise<ChatResponse> {
  if (hasMedicalContent(message)) {
    return {
      message: "I can help you find clinics and book appointments, but I cannot provide medical advice, diagnoses, or treatment recommendations. Please consult a qualified healthcare professional. If this is an emergency, call your local emergency services immediately.",
      aiAvailable: false,
    };
  }

  if (env.GEMINI_API_KEY) {
    try {
      return await processWithGemini(message);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      // Categorise the error without leaking key or stack trace
      if (errMsg.includes('503') || errMsg.includes('overloaded') || errMsg.includes('high demand')) {
        console.error('Gemini API: service temporarily unavailable (503). Falling back to basic search.');
      } else if (errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('rate')) {
        console.error('Gemini API: rate limit or quota exceeded (429). Falling back to basic search.');
      } else if (errMsg.includes('401') || errMsg.includes('403') || errMsg.includes('API_KEY')) {
        console.error('Gemini API: authentication or permission error. Check GEMINI_API_KEY configuration.');
      } else if (errMsg.includes('404') || errMsg.includes('not found')) {
        console.error(`Gemini API: model not found. Check GEMINI_MODEL configuration (current: ${env.GEMINI_MODEL}).`);
      } else {
        console.error('Gemini API error, falling back to basic search.');
      }
    }
  }

  return await basicSearch(message);
}

async function basicSearch(message: string): Promise<ChatResponse> {
  const lower = message.toLowerCase();

  let location: string | undefined;
  const locationMatch = message.match(/(?:near|in|at|around)\s+([a-zA-Z\s]+?)(?:\s+for|\s+that|\s*$|,)/i);
  if (locationMatch) {
    location = locationMatch[1].trim();
  }

  const serviceKeywords: Record<string, string> = {
    'dental': 'dental', 'teeth': 'dental', 'tooth': 'dental',
    'eye': 'eye', 'vision': 'eye', 'optical': 'eye',
    'skin': 'dermatology', 'derma': 'dermatology',
    'ortho': 'orthopedic', 'bone': 'orthopedic', 'joint': 'orthopedic',
    'cardio': 'cardiology', 'heart': 'cardiology',
    'pediatric': 'pediatrics', 'child': 'pediatrics', 'children': 'pediatrics',
    'general': 'general',
  };

  let service: string | undefined;
  for (const [keyword, svc] of Object.entries(serviceKeywords)) {
    if (lower.includes(keyword)) {
      service = svc;
      break;
    }
  }

  const clinics = await searchClinicsForAI(location, service);

  if (clinics.length === 0) {
    const locationHint = location ? ` near "${location}"` : '';
    const serviceHint = service ? ` for "${service}"` : '';
    return {
      message: `I searched for clinics${locationHint}${serviceHint} but did not find any matches. Try a different location or service, or use the search above to browse all clinics.`,
      clinics: [],
      aiAvailable: false,
    };
  }

  const locationHint = location ? ` near ${location}` : '';
  return {
    message: `I found ${clinics.length} clinic${clinics.length !== 1 ? 's' : ''}${locationHint}. Here are the results:`,
    clinics,
    aiAvailable: false,
  };
}

async function processWithGemini(message: string): Promise<ChatResponse> {
  if (!env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  const modelName = env.GEMINI_MODEL;
  const model = genAI.getGenerativeModel({ model: modelName }, { apiVersion: 'v1beta' });

  const lower = message.toLowerCase();
  let location: string | undefined;
  let service: string | undefined;

  const locationMatch = message.match(/(?:near|in|at|around)\s+([a-zA-Z\s]+?)(?:\s+for|\s+that|\s*$|,)/i);
  if (locationMatch) location = locationMatch[1].trim();

  const serviceKeywords = ['dental', 'eye', 'skin', 'ortho', 'cardio', 'pediatric', 'general', 'derma'];
  for (const kw of serviceKeywords) {
    if (lower.includes(kw)) { service = kw; break; }
  }

  const clinics = await searchClinicsForAI(location, service);

  const clinicContext = clinics.length > 0
    ? `Available clinics from our database:\n${clinics.map(c =>
      `- ${c.name} (${c.category}) at ${c.locality}, ${c.city}. Services: ${c.services.join(', ')}${c.consultationFee ? `. Fee: Rs.${c.consultationFee}` : ''}`
    ).join('\n')}`
    : 'No clinics found in our database for this search.';

  const prompt = `You are a helpful clinic-finder assistant for NearMe Clinic.
You ONLY help users find clinics and book appointments. You do NOT provide medical advice.

${clinicContext}

User message: ${message}

Reply based ONLY on the clinic data above. If no clinics found, say so honestly. Keep response under 150 words.`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();

  return {
    message: responseText,
    clinics: clinics.length > 0 ? clinics : undefined,
    aiAvailable: true,
  };
}
