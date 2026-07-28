import type { AiRequestContext, AiProvider } from '../types';

export class GroqProvider implements AiProvider {
  private apiUrl: string;

  constructor() {
    // Fallback to local emulator if environment variable is missing
    this.apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/cloud-project-7c583/us-central1/ai';
    console.log('[GroqProvider] Initialized with API URL:', this.apiUrl);
  }

  async streamAction(
    request: AiRequestContext,
    onToken: (token: string) => void,
    signal?: AbortSignal
  ): Promise<string> {
    if (!request.content.trim() && !request.selectedText?.trim()) {
      throw new Error("Please provide some text in your note before running this action.");
    }

    try {
      console.log(`[GroqProvider] Sending POST request to ${this.apiUrl} for action: ${request.action}`);
      console.log(`[GroqProvider] Target content length: ${request.selectedText?.length || request.content.length} characters`);
      
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        // Send the full request context object
        body: JSON.stringify(request),
        signal // Attach the AbortSignal for cancellation
      });

      console.log(`[GroqProvider] Response status: ${response.status} ${response.statusText}`);

      if (!response.ok) {
        let errorMessage = 'An error occurred while calling the AI service.';
        try {
          const errorData = await response.json();
          console.error('[GroqProvider] JSON Error Response:', errorData);
          errorMessage = errorData.error || errorData.details || errorMessage;
        } catch {
          // If response is not JSON
          const textError = await response.text();
          console.error('[GroqProvider] Text Error Response:', textError);
          errorMessage = textError || errorMessage;
        }
        
        // Handle specific status codes
        if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again in a few moments.');
        } else if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication error with the AI provider. Please check backend configuration.');
        }
        
        throw new Error(`[Status: ${response.status}] ${errorMessage}`);
      }

      if (!response.body) {
        throw new Error('Received an empty response stream from the backend.');
      }

      console.log(`[GroqProvider] Starting stream reading...`);

      // Read the stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        onToken(fullText);
      }
      
      console.log(`[GroqProvider] Stream completed. Total length: ${fullText.length}`);
      return fullText;
      
    } catch (error: any) {
      console.error('[GroqProvider] Fetch/Stream Error:', error);
      if (error.name === 'AbortError') {
        throw new Error('Generation cancelled.');
      }
      
      // Check if it's a "Failed to fetch" error (network issue/cors)
      if (error.message && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
        throw new Error('Failed to connect to the backend server. Is the Firebase Emulator running on ' + this.apiUrl + '?');
      }
      
      // Re-throw standardized error messages
      throw new Error(error.message || 'Network error occurred while reaching the AI service.');
    }
  }
}
