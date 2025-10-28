import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import path from 'path';
import { EmbeddingService } from './services/embeddings';
import { VectorDB } from './services/vectorDB';
import { createUploadRouter } from './routes/upload';
import { createChatRouter } from './routes/chat';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Check required environment variables
if (!process.env.OPENAI_API_KEY) {
  console.error('ERROR: OPENAI_API_KEY is not set in environment variables');
  process.exit(1);
}

// Initialize services
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const embeddingService = new EmbeddingService(process.env.OPENAI_API_KEY);

const vectorDBPath = process.env.VECTOR_DB_PATH || path.join(__dirname, '../data/vector_db.json');
const vectorDB = new VectorDB(vectorDBPath);

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'KB Chatbot API',
    version: '1.0.0',
    endpoints: {
      upload: 'POST /api/upload',
      chat: 'POST /api/chat',
      documents: 'GET /api/documents',
      deleteDocument: 'DELETE /api/documents/:filename',
    },
  });
});

app.use('/api', createUploadRouter(embeddingService, vectorDB));
app.use('/api', createChatRouter(embeddingService, vectorDB, openai));

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Vector DB path: ${vectorDBPath}`);
  console.log(`📚 Database stats:`, vectorDB.getStats());
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});
