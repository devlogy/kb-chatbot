import { Router, Request, Response } from 'express';
import OpenAI from 'openai';
import { EmbeddingService } from '../services/embeddings';
import { VectorDB } from '../services/vectorDB';
import { ChatRequest, ChatResponse } from '../types';

const router = Router();

export function createChatRouter(
  embeddingService: EmbeddingService,
  vectorDB: VectorDB,
  openai: OpenAI
): Router {
  router.post('/chat', async (req: Request, res: Response) => {
    try {
      const { message, history = [] }: ChatRequest = req.body;

      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      console.log(`Chat query: ${message}`);

      // 1. Generate embedding for the user's question
      const queryEmbedding = await embeddingService.generateEmbedding(message);

      // 2. Search for relevant chunks in vector database
      const relevantChunks = await vectorDB.search(queryEmbedding, 5);
      console.log(`Found ${relevantChunks.length} relevant chunks`);

      // 3. Build context from relevant chunks
      const context = relevantChunks
        .map(
          (chunk, index) =>
            `[Source ${index + 1}: ${chunk.filename}]\n${chunk.content}`
        )
        .join('\n\n---\n\n');

      // 4. Build the prompt for the LLM
      const systemPrompt = `Tu es un assistant intelligent qui répond aux questions en te basant sur une base de connaissances.
Utilise uniquement les informations fournies dans le contexte ci-dessous pour répondre aux questions.
Si l'information n'est pas dans le contexte, dis-le clairement.
Réponds de manière concise et précise.

CONTEXTE:
${context}`;

      // 5. Generate response using OpenAI
      const messages: any[] = [
        { role: 'system', content: systemPrompt },
        ...history,
        { role: 'user', content: message },
      ];

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages,
        temperature: 0.7,
        max_tokens: 500,
      });

      const response = completion.choices[0].message.content || 'Désolé, je ne peux pas répondre.';

      // 6. Prepare sources for the response
      const sources = relevantChunks.map(chunk => ({
        filename: chunk.filename,
        content: chunk.content.substring(0, 200) + '...',
      }));

      const chatResponse: ChatResponse = {
        response,
        sources,
      };

      console.log('Chat response generated successfully');

      res.json(chatResponse);
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({
        error: 'Failed to generate response',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  return router;
}
