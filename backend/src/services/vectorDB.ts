import fs from 'fs';
import path from 'path';
import { DocumentChunk, VectorDBEntry } from '../types';
import { EmbeddingService } from './embeddings';

export class VectorDB {
  private dbPath: string;
  private entries: VectorDBEntry[] = [];

  constructor(dbPath: string) {
    this.dbPath = dbPath;
    this.loadDatabase();
  }

  private loadDatabase(): void {
    try {
      if (fs.existsSync(this.dbPath)) {
        const data = fs.readFileSync(this.dbPath, 'utf-8');
        this.entries = JSON.parse(data);
        console.log(`Loaded ${this.entries.length} entries from vector database`);
      } else {
        // Create directory if it doesn't exist
        const dir = path.dirname(this.dbPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        this.entries = [];
        this.saveDatabase();
      }
    } catch (error) {
      console.error('Error loading database:', error);
      this.entries = [];
    }
  }

  private saveDatabase(): void {
    try {
      fs.writeFileSync(this.dbPath, JSON.stringify(this.entries, null, 2));
    } catch (error) {
      console.error('Error saving database:', error);
      throw error;
    }
  }

  addEntry(chunk: DocumentChunk, embedding: number[]): void {
    this.entries.push({ chunk, embedding });
    this.saveDatabase();
  }

  addEntries(entries: VectorDBEntry[]): void {
    this.entries.push(...entries);
    this.saveDatabase();
  }

  async search(queryEmbedding: number[], topK: number = 5): Promise<DocumentChunk[]> {
    // Calculate similarities
    const similarities = this.entries.map(entry => ({
      chunk: entry.chunk,
      similarity: EmbeddingService.cosineSimilarity(queryEmbedding, entry.embedding),
    }));

    // Sort by similarity (highest first)
    similarities.sort((a, b) => b.similarity - a.similarity);

    // Return top K chunks
    return similarities.slice(0, topK).map(item => item.chunk);
  }

  getEntriesByFilename(filename: string): VectorDBEntry[] {
    return this.entries.filter(entry => entry.chunk.filename === filename);
  }

  getAllEntries(): VectorDBEntry[] {
    return this.entries;
  }

  deleteByFilename(filename: string): void {
    this.entries = this.entries.filter(entry => entry.chunk.filename !== filename);
    this.saveDatabase();
  }

  clear(): void {
    this.entries = [];
    this.saveDatabase();
  }

  getStats(): { totalChunks: number; uniqueDocuments: number } {
    const uniqueFilenames = new Set(this.entries.map(e => e.chunk.filename));
    return {
      totalChunks: this.entries.length,
      uniqueDocuments: uniqueFilenames.size,
    };
  }
}
