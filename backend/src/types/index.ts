export interface Document {
  id: string;
  filename: string;
  fileType: string;
  uploadDate: string;
  content: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  filename: string;
  fileType: string;
  uploadDate: string;
  chunkIndex: number;
  content: string;
  embedding?: number[];
  tokenCount: number;
}

export interface VectorDBEntry {
  chunk: DocumentChunk;
  embedding: number[];
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  message: string;
  history?: ChatMessage[];
}

export interface ChatResponse {
  response: string;
  sources: {
    filename: string;
    content: string;
  }[];
}
