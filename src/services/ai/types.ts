export const AiAction = {
  Summarize: 'Summarize',
  ImproveWriting: 'Improve Writing',
  Rewrite: 'Rewrite',
  ContinueWriting: 'Continue Writing',
  Translate: 'Translate',
  GrammarFix: 'Grammar Fix',
  GenerateTitle: 'Generate Title',
  ExtractTasks: 'Extract Tasks',
  GenerateFlashcards: 'Generate Flashcards',
  GenerateQuiz: 'Generate Quiz'
} as const;

export type AiAction = typeof AiAction[keyof typeof AiAction];

export interface AiRequestOptions {
  tone?: string;
  length?: string;
  format?: string;
  language?: string;
}

export interface AiRequestContext {
  action: AiAction;
  title: string;
  content: string;
  selectedText?: string;
  tags?: string[];
  options?: AiRequestOptions;
}

export interface AiProvider {
  /**
   * Streams the AI response back to the caller.
   * @param request The rich context request object.
   * @param onToken Callback invoked with each new chunk of text.
   * @returns A promise that resolves to the final complete string.
   */
  streamAction(
    request: AiRequestContext,
    onToken: (token: string) => void,
    signal?: AbortSignal
  ): Promise<string>;
}
