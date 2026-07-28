import type { AiRequestContext, AiProvider } from './types';
import { GroqProvider } from './providers/GroqProvider';

class AiServiceManager {
  private provider: AiProvider;
  private activeAbortController: AbortController | null = null;

  constructor() {
    // Initialize with Groq as the default provider connected to Firebase Functions
    this.provider = new GroqProvider();
  }

  /**
   * Allows switching providers in the future
   */
  public setProvider(provider: AiProvider) {
    this.provider = provider;
  }

  /**
   * Executes an AI action using the active provider
   */
  public async streamAction(request: AiRequestContext, onToken: (token: string) => void): Promise<string> {
    // Cancel any ongoing request before starting a new one
    this.cancelAction();
    
    this.activeAbortController = new AbortController();
    
    try {
      return await this.provider.streamAction(request, onToken, this.activeAbortController.signal);
    } finally {
      this.activeAbortController = null;
    }
  }

  /**
   * Cancels the currently running AI generation, if any
   */
  public cancelAction() {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
  }
}

// Export a singleton instance
export const AiService = new AiServiceManager();
