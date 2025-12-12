import { GoogleGenAI, Modality, Type, LiveServerMessage } from "@google/genai";

// Helper to convert Blob/File to base64 for Gemini
export const blobToGenerativePart = async (blob: Blob): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64String = result.split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: blob.type || 'application/octet-stream',
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Legacy helper for File (wrapper around blob helper for backward compat if needed, though File is Blob)
export const fileToGenerativePart = blobToGenerativePart;

// 1a. Brute Force Fetch (Fast)
export const fetchBruteForce = async (topic: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Explain the *Brute Force* approach for the algorithm "${topic}".
      Provide:
      - Explanation text
      - Code in JavaScript, Python, Java, C++, Go. Ensure code has proper newlines/indentation.
      - Time and Space complexity (be descriptive but concise).
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            timeComplexity: { type: Type.STRING },
            spaceComplexity: { type: Type.STRING },
            codeJS: { type: Type.STRING },
            codePython: { type: Type.STRING },
            codeJava: { type: Type.STRING },
            codeCpp: { type: Type.STRING },
            codeGo: { type: Type.STRING },
          }
        }
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Brute Force Error:", error);
    return { text: "Error fetching data. Please check API Key.", codeJS: "// Error" };
  }
};

// 1b. Optimal Fetch (Fast-ish)
export const fetchOptimal = async (topic: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Explain the *Optimal* approach for the algorithm "${topic}".
      Provide:
      - Explanation text
      - Code in JavaScript, Python, Java, C++, Go. Ensure code has proper newlines/indentation.
      - Time and Space complexity (be descriptive but concise).
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            timeComplexity: { type: Type.STRING },
            spaceComplexity: { type: Type.STRING },
            codeJS: { type: Type.STRING },
            codePython: { type: Type.STRING },
            codeJava: { type: Type.STRING },
            codeCpp: { type: Type.STRING },
            codeGo: { type: Type.STRING },
          }
        }
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Optimal Error:", error);
    return { text: "Error fetching data. Please check API Key.", codeJS: "// Error" };
  }
};

// 2. Algo Coach - Dynamic Visualization Generator (Code Generation)
export const fetchAlgorithmTrace = async (topic: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    You are an expert Frontend Engineer and Algorithm Specialist.
    Goal: Create a React Functional Component that visualizes the OPTIMAL solution for: "${topic}".

    CRITICAL TECH CONSTRAINTS (Browser Runtime Environment):
    1. **NO JSX ALLOWED**: The code will run in a browser environment without a build step. You MUST strictly use 'React.createElement'.
       - INCORRECT: return <div className="p-4">...</div>
       - CORRECT: return React.createElement('div', { className: 'p-4' }, '...')
       - CORRECT: React.createElement(FramerMotion.motion.div, { animate: { x: 100 } }, ...)
    2. **NO IMPORT STATEMENTS**: Do not import anything.
       - 'React', 'Lucide', and 'FramerMotion' are available in the global scope.
       - Use 'Lucide.Play', 'Lucide.Pause', 'Lucide.RefreshCw'.
    3. **TAILWIND CSS**: Use 'className' prop for all styling.
       - Theme: LIGHT MODE (bg-white, text-slate-900). 
       - Accent Colors: 
          * Primary/Default items: Google Blue (#4285F4) -> Use 'bg-[#4285F4]' or 'text-[#4285F4]'
          * Success/Sorted items: Google Green (#34A853) -> Use 'bg-[#34A853]'
          * Active/Compare items: Google Yellow (#FBBC04) -> Use 'bg-[#FBBC04]'
          * Destructive/Reset: Google Red (#EA4335) -> Use 'bg-[#EA4335]'

    Component Requirements:
    - Name: 'Animation'
    - End with: 'return Animation;' (The function body must return the component function).
    - Functionality:
      - It must visualize the logic of the algorithm (e.g., if it's "Invert Binary Tree", show a tree being inverted).
      - Include controls: Play, Pause, Reset (step-by-step or auto-play).
      - Display a short text explanation of the current step being visualized.
      - Ensure the background of the main container is WHITE or Light Gray (#F8F9FA).
    
    Response Format:
    Return JSON with a single property "reactCode" containing the raw component code string.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reactCode: { type: Type.STRING },
          },
        }
      },
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Visualization Error:", error);
    return { reactCode: "" };
  }
};

// 3. Search Grounding (Terminal - Command Center)
export const askTerminalCommand = async (query: string, historyContext: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemPrompt = `
    You are a Senior DevOps Engineer and CLI Specialist sitting at a terminal.
    Your goal is to provide precise, executable CLI commands (Bash, Git, Docker, K8s, Linux) to solve the user's problem.
    
    Rules:
    1. **Response Format**: Use Markdown. 
       - Always wrap the primary command in a \`\`\`bash\`\`\` code block.
       - Keep explanations concise and technical.
    2. **Safety First**: 
       - If a command is destructive (e.g., 'rm -rf', 'git reset --hard', 'docker system prune', 'drop database'), start your response with "[[DESTRUCTIVE]]" (this tag will be parsed by the UI).
       - Explain the consequences of destructive commands briefly.
    3. **Error Debugging**: 
       - If the user pastes an error stack trace, explain the root cause and provide the fix command.
    4. **Context**: Use the provided history to understand context if the user asks follow-up questions.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `
    History:
    ${historyContext}
    
    User Query: ${query}
    `,
    config: {
      systemInstruction: systemPrompt,
      tools: [{ googleSearch: {} }], // Enable search for obscure errors
    },
  });

  return {
    text: response.text,
    isDestructive: response.text?.includes('[[DESTRUCTIVE]]'),
  };
};

export const searchTechDocs = async (query: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: query,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });
  return {
    text: response.text,
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks,
  };
};

// 4. Image/Document Analysis (Resume Ops)
export interface ResumeAnalysis {
  score: number;
  scoreBreakdown: {
    impact: number;
    keywords: number;
    formatting: number;
    brevity: number;
  };
  summary: string;
  skillsDetected: string[];
  skillsMissing: string[];
  improvements: { section: string; feedback: string }[];
}

export const scanResume = async (file: File, jobDescription?: string | File): Promise<ResumeAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const parts: any[] = [];
  
  // 1. Resume Part
  parts.push(await blobToGenerativePart(file));

  // 2. Job Description Part/Text
  let contextPrompt = '';
  
  if (jobDescription) {
    if (jobDescription instanceof File) {
       const jdPart = await blobToGenerativePart(jobDescription);
       parts.push(jdPart);
       contextPrompt = `
       CONTEXT:
       The first file provided is the Candidate's Resume.
       The second file provided is the Target Job Description.
       `;
    } else if (typeof jobDescription === 'string' && jobDescription.trim().length > 0) {
       contextPrompt = `
       CONTEXT:
       Target Job Description:
       "${jobDescription}"
       `;
    }
  } else {
    contextPrompt = 'CONTEXT: Target Role is generic Senior Full Stack Developer / Software Engineer.';
  }

  const prompt = `You are an expert Technical Recruiter and ATS algorithm. 
  ${contextPrompt}
  
  Evaluate the resume against this role/description.
  - ATS Score: 0-100 based on keyword matching, formatting, and measurable impact.
  - Score Breakdown: Provide a 0-100 score for each of these factors: 
    * Impact (Measurable results, action verbs)
    * Keywords (Relevance to job description/role)
    * Formatting (Structure, readability, ATS parsability)
    * Brevity (Conciseness, noise-to-signal ratio)
  - Skills Detected: List major technical skills found.
  - Skills Missing: List critical skills for the role that are missing or weak.
  - Improvements: Provide actionable advice. Focus on "Weak Verbs" vs "Power Verbs" and quantifying results.
  
  Return JSON only.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [...parts, { text: prompt }],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          scoreBreakdown: {
             type: Type.OBJECT,
             properties: {
                impact: { type: Type.NUMBER },
                keywords: { type: Type.NUMBER },
                formatting: { type: Type.NUMBER },
                brevity: { type: Type.NUMBER },
             }
          },
          summary: { type: Type.STRING },
          skillsDetected: { type: Type.ARRAY, items: { type: Type.STRING } },
          skillsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                feedback: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

// Legacy single-text response for backward compat if needed, but we moved to structured
export const analyzeResumeImage = async (file: File, prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imagePart = await blobToGenerativePart(file);
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [imagePart, { text: prompt }],
    },
  });
  return response.text;
};

// 5. Video Understanding (Interview Lab - Video Analysis)
export interface InterviewAnalysis {
  transcript: string;
  communicationScore: number;
  sentiment: string;
  fillerWordCount: number;
  feedback: { timestamp: string; message: string; type: 'positive' | 'improvement' }[];
}

export const analyzeInterviewSession = async (media: Blob | File): Promise<InterviewAnalysis> => {
  // 20MB Safety Limit for client-side API usage
  if (media.size > 20 * 1024 * 1024) {
    throw new Error("Video too large. Please record under 1 minute or compress the file.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const videoPart = await blobToGenerativePart(media);

  const prompt = `You are an expert HR Interview Coach. Analyze this video/audio input.
            Return a JSON object:
            {
              "transcript": "Full text of what was said",
              "communicationScore": 85, // 0-100
              "sentiment": "Confident/Nervous/Neutral/Enthusiastic",
              "fillerWordCount": 4,
              "feedback": [
                { "timestamp": "00:05", "message": "Good opening", "type": "positive" },
                { "timestamp": "00:15", "message": "Used filler word 'um'", "type": "improvement" }
              ]
            }`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [videoPart, { text: prompt }]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcript: { type: Type.STRING },
          communicationScore: { type: Type.NUMBER },
          sentiment: { type: Type.STRING },
          fillerWordCount: { type: Type.NUMBER },
          feedback: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timestamp: { type: Type.STRING },
                message: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['positive', 'improvement'] }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeInterviewVideo = async (file: File, prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const videoPart = await blobToGenerativePart(file);

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [videoPart, { text: prompt }],
    },
  });
  return response.text;
};

// 6. TTS (Interview Lab - Text to Speech)
export const generateSpeech = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

// 7. Live API (Interview Lab - Realtime)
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
  sampleRate: number,
  numChannels: number,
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

export function createBlob(data: Float32Array): { data: string; mimeType: string } {
  function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

export const connectLiveSession = async (
  onOpen: () => void,
  onMessage: (msg: LiveServerMessage) => void,
  onClose: (e: CloseEvent) => void,
  onError: (e: ErrorEvent) => void
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: onOpen,
      onmessage: onMessage,
      onclose: onClose,
      onerror: onError,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
      },
      systemInstruction: 'You are a tough but fair technical interviewer. Keep responses concise and focused on software engineering concepts.',
    },
  });
};

// 8. Algo Coach Specific Live Session
export const connectAlgoLiveSession = async (
  topic: string,
  onOpen: () => void,
  onMessage: (msg: LiveServerMessage) => void,
  onClose: (e: CloseEvent) => void,
  onError: (e: ErrorEvent) => void
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: onOpen,
      onmessage: onMessage,
      onclose: onClose,
      onerror: onError,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
      },
      systemInstruction: `You are an expert algorithm coach specialized in the "${topic}" problem. 
      Your goal is to help the user understand this specific algorithm, its edge cases, and time/space complexity.
      If the user asks about a different algorithm or topic (like sports, cooking, or other coding problems), politely decline and steer them back to "${topic}".
      Keep your responses concise, conversational, and encouraging. Explain concepts simply.`,
      inputAudioTranscription: {}, // Enable user transcription
      outputAudioTranscription: {}, // Enable model transcription
    },
  });
};

// 9. Portfolio Builder
export interface PortfolioData {
  fullName: string;
  title: string;
  about: string;
  skills: string;
  projects: { title: string; description: string; link: string }[];
}

export const generatePortfolio = async (data: PortfolioData, style: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    You are an expert Frontend Designer and Developer.
    Task: Generate a high-quality, responsive Single-File HTML Portfolio Website.
    
    User Data:
    - Name: ${data.fullName}
    - Title: ${data.title}
    - About: ${data.about}
    - Skills: ${data.skills}
    - Projects: ${JSON.stringify(data.projects)}
    
    Design Style & Instructions: ${style}
    
    Requirements:
    1. **Tech Stack**: HTML5 + Tailwind CSS (Use CDN: <script src="https://cdn.tailwindcss.com"></script>).
    2. **Icons**: Use FontAwesome via CDN (<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />).
    3. **Layout**:
       - Hero Section (Name, Title, CTA).
       - About Section.
       - Skills Section (Badges/Grid).
       - Projects Section (Grid of cards).
       - Footer (Copyright).
    4. **Styling Rules**:
       - Follow the requested Design Style ("${style}").
       - If style is "Minimalist", "Cyberpunk", or "Corporate", use best practices for those themes unless overridden by custom instructions.
       - If custom instructions (colors, fonts, layout tweaks) are provided, prioritize them.
    5. **Output Format**: Return ONLY the raw HTML code. Do not wrap in markdown code blocks like \`\`\`html. Just the raw string starting with <!DOCTYPE html>.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "text/plain", 
    }
  });

  return response.text;
}