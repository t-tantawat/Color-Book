
import { GoogleGenAI, Chat } from '@google/genai';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getPagePrompts = (theme: string): string[] => [
    `A simple coloring book page of a cute character from a world of '${theme}'. Use thick black lines, no shading, on a clean white background.`,
    `A coloring book page showing a playful scene with '${theme}'. Use simple black and white line art with thick, bold outlines, perfect for coloring.`,
    `A coloring page for a child featuring a friendly '${theme}' animal. Use thick black lines on a white background, no shading.`,
    `An easy-to-color page for a young child, with a large, simple drawing related to '${theme}'. Use very thick black outlines and a white background.`,
    `A coloring book page with multiple small, simple items related to the theme '${theme}'. Use thick black lines, no shading, on a clean white background.`
];

const getCoverPrompt = (theme: string, name: string): string => 
    `A fun coloring book cover for a child. The theme is '${theme}'. It should say "A Coloring Adventure for ${name}". Use simple black and white line art with thick, bold outlines, perfect for coloring. No shading, clean white background.`;

export const generateColoringBook = async (
    theme: string, 
    name: string, 
    onProgress: (message: string) => void
): Promise<string[]> => {
    const allImages: string[] = [];

    onProgress('Generating cover page...');
    const coverPrompt = getCoverPrompt(theme, name);
    const coverResponse = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: coverPrompt,
        config: { numberOfImages: 1, outputMimeType: 'image/png' }
    });
    if (!coverResponse.generatedImages || coverResponse.generatedImages.length === 0) {
        throw new Error('Cover generation failed');
    }
    const coverImageB64 = coverResponse.generatedImages[0].image.imageBytes;
    allImages.push(coverImageB64);

    const pagePrompts = getPagePrompts(theme);
    for (let i = 0; i < pagePrompts.length; i++) {
        onProgress(`Generating page ${i + 1} of 5...`);
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: pagePrompts[i],
            config: { numberOfImages: 1, outputMimeType: 'image/png' }
        });
        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error(`Page ${i+1} generation failed`);
        }
        const imageB64 = response.generatedImages[0].image.imageBytes;
        allImages.push(imageB64);
    }
    
    onProgress('All pages generated!');
    return allImages;
};

let chat: Chat | null = null;

export const startChat = (): Chat => {
    if (!chat) {
        chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: 'You are a friendly and helpful assistant for children and parents using a coloring book app. Keep your answers short, cheerful, and easy to understand.'
            }
        });
    }
    return chat;
};

export const sendMessageToBot = async (chatInstance: Chat, message: string): Promise<string> => {
    const response = await chatInstance.sendMessage({ message });
    return response.text;
};
