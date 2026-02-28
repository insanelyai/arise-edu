import Vapi from '@vapi-ai/web';

// Vapi API configuration - use environment variables
const publicKey = process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN || '';
const assistantId = process.env.NEXT_PUBLIC_VAPI_GENERATE_ASSISTANT_ID || '';

// Singleton pattern to ensure only one instance of Vapi is created
let vapiInstance: Vapi | null = null;

export function getVapiInstance(): Vapi {
  if (!vapiInstance) {
    if (!publicKey) {
      console.error('VAPI Web Token is not configured in environment variables');
    }
    vapiInstance = new Vapi(publicKey);
  }
  return vapiInstance;
}

export { publicKey, assistantId }; 