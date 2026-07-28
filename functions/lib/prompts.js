"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_ACTIONS = void 0;
exports.getPromptForAction = getPromptForAction;
exports.AI_ACTIONS = {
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
};
function getPromptForAction(request) {
    const { action, title, content, selectedText, tags, options } = request;
    // The specific text we want the AI to act upon
    const targetText = selectedText?.trim() ? selectedText : content;
    const systemContext = `
You are an expert AI Writing Assistant and Senior Editor integrated into a premium productivity application. 
Your objective is to provide extremely high-quality, polished, and immediately usable text.

### CONTEXT
- Note Title: ${title || 'Untitled Note'}
- Note Tags: ${tags?.length ? tags.join(', ') : 'None'}
- Full Note Content (for reference):
\`\`\`
${content}
\`\`\`

### RULES
1. Output ONLY the requested content. 
2. NEVER include conversational filler (e.g., "Here is your summary:", "Sure, I can help", "Certainly!").
3. NEVER apologize or explain yourself.
4. MUST output in Markdown format where appropriate.
5. Do NOT wrap the entire response in a markdown code block unless explicitly generating code.
`;
    const toneInstruction = options?.tone ? `\nTone: ${options.tone}` : '';
    const lengthInstruction = options?.length ? `\nLength: ${options.length}` : '';
    const formatInstruction = options?.format ? `\nFormat: ${options.format}` : '';
    const extraOptions = `${toneInstruction}${lengthInstruction}${formatInstruction}`;
    switch (action) {
        case exports.AI_ACTIONS.Summarize:
            return `${systemContext}

### TASK: SUMMARIZE
Summarize the following text accurately and concisely.${extraOptions}
If the format is Bullet Points, use standard markdown unordered lists.
If the format is Executive Summary, structure it with brief headers.

### TARGET TEXT TO SUMMARIZE:
${targetText}`;
        case exports.AI_ACTIONS.ImproveWriting:
            return `${systemContext}

### TASK: IMPROVE WRITING
Elevate the quality of the following text. Preserve the original meaning entirely but fix awkward phrasing, improve vocabulary, and ensure excellent sentence flow. 
Do NOT invent new information or facts. Correct any grammar errors.${extraOptions}

### TARGET TEXT TO IMPROVE:
${targetText}`;
        case exports.AI_ACTIONS.Rewrite:
            return `${systemContext}

### TASK: REWRITE
Completely rewrite the following text according to the requested tone and length. Retain the core message but feel free to restructure sentences for maximum impact.${extraOptions}

### TARGET TEXT TO REWRITE:
${targetText}`;
        case exports.AI_ACTIONS.ContinueWriting:
            return `${systemContext}

### TASK: CONTINUE WRITING
Seamlessly continue writing from where the target text leaves off. Maintain the exact same tone, style, and subject matter of the original author. Do NOT restart the text or repeat what was already said. Just output the continuation.

### TARGET TEXT TO CONTINUE FROM:
${targetText}`;
        case exports.AI_ACTIONS.Translate:
            return `${systemContext}

### TASK: TRANSLATE
Automatically detect the source language of the text. Translate it into ${options?.language || 'English'}. Preserve all markdown formatting, lists, and line breaks.

### TARGET TEXT TO TRANSLATE:
${targetText}`;
        case exports.AI_ACTIONS.GrammarFix:
            return `${systemContext}

### TASK: GRAMMAR FIX
Correct ALL grammar, spelling, and punctuation errors in the target text. Do not rewrite unnecessarily or change the stylistic voice—only fix mechanical errors.

### TARGET TEXT TO FIX:
${targetText}`;
        case exports.AI_ACTIONS.GenerateTitle:
            return `${systemContext}

### TASK: GENERATE TITLE
Generate exactly 5 highly relevant, catchy, and concise title options for the given text. Do not use clickbait. Format as a numbered list.

### TARGET TEXT:
${targetText}`;
        case exports.AI_ACTIONS.ExtractTasks:
            return `${systemContext}

### TASK: EXTRACT TASKS
Identify and extract all actionable items, tasks, or implied to-dos from the target text. 
Format them strictly as a Markdown checkbox list (e.g., \`- [ ] Task name\`). 
Group them logically if appropriate, and include implied deadlines or priorities if mentioned.

### TARGET TEXT:
${targetText}`;
        case exports.AI_ACTIONS.GenerateFlashcards:
            return `${systemContext}

### TASK: GENERATE FLASHCARDS
Create high-quality study flashcards based on the core concepts in the text. 
Format strictly as:
**Q:** [Question]
**A:** [Answer]

Ensure questions are clear and answers are concise but accurate.

### TARGET TEXT:
${targetText}`;
        case exports.AI_ACTIONS.GenerateQuiz:
            const difficulty = options?.tone || 'Medium'; // Using tone field as a generic option field for difficulty
            return `${systemContext}

### TASK: GENERATE QUIZ
Create a 3-question multiple-choice quiz based on the text. 
Difficulty Level: ${difficulty}
Format exactly as follows:

1. [Question]
- A) [Option]
- B) [Option]
- C) [Option]
- D) [Option]

(Continue for 3 questions)

### Answer Key
1. [Correct Letter] - [Brief explanation]
2. [Correct Letter] - [Brief explanation]
3. [Correct Letter] - [Brief explanation]

### TARGET TEXT:
${targetText}`;
        default:
            return `${systemContext}\n\n### TASK: PROCESS TEXT\nProcess the following text:\n${targetText}`;
    }
}
//# sourceMappingURL=prompts.js.map