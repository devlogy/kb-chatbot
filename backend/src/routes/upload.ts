import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { FileParser } from '../services/fileParser';
import { Chunker } from '../services/chunker';
import { EmbeddingService } from '../services/embeddings';
import { VectorDB } from '../services/vectorDB';
import { DocumentChunk } from '../types';
import fs from 'fs';

const router = Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.txt', '.pdf', '.csv', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only TXT, PDF, CSV, and JSON files are allowed'));
    }
  },
});

export function createUploadRouter(
  embeddingService: EmbeddingService,
  vectorDB: VectorDB
): Router {
  router.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const { originalname, path: filePath } = req.file;
      const fileType = path.extname(originalname).slice(1).toLowerCase();
      const uploadDate = new Date().toISOString();

      console.log(`Processing file: ${originalname}`);

      // 1. Parse the file
      const content = await FileParser.parseFile(filePath, fileType);
      console.log(`Parsed content length: ${content.length} characters`);

      // 2. Chunk the content
      const chunks = Chunker.chunkText(content);
      console.log(`Created ${chunks.length} chunks`);

      // 3. Generate embeddings for all chunks
      console.log('Generating embeddings...');
      const embeddings = await embeddingService.generateEmbeddings(chunks);

      // 4. Create document chunks with metadata
      const documentId = uuidv4();
      const documentChunks: DocumentChunk[] = chunks.map((chunk, index) => ({
        id: uuidv4(),
        documentId,
        filename: originalname,
        fileType,
        uploadDate,
        chunkIndex: index,
        content: chunk,
        tokenCount: Chunker.countTokens(chunk),
      }));

      // 5. Store in vector database
      const entries = documentChunks.map((chunk, index) => ({
        chunk,
        embedding: embeddings[index],
      }));

      vectorDB.addEntries(entries);

      // Clean up uploaded file
      fs.unlinkSync(filePath);

      console.log(`Successfully processed ${originalname}`);

      res.json({
        success: true,
        message: 'File uploaded and processed successfully',
        data: {
          filename: originalname,
          fileType,
          uploadDate,
          chunksCreated: chunks.length,
          totalTokens: documentChunks.reduce((sum, chunk) => sum + chunk.tokenCount, 0),
        },
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({
        error: 'Failed to process file',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  router.get('/documents', (req: Request, res: Response) => {
    try {
      const stats = vectorDB.getStats();
      const entries = vectorDB.getAllEntries();

      // Group by filename
      const documents = entries.reduce((acc: any, entry) => {
        const filename = entry.chunk.filename;
        if (!acc[filename]) {
          acc[filename] = {
            filename,
            fileType: entry.chunk.fileType,
            uploadDate: entry.chunk.uploadDate,
            chunks: 0,
            totalTokens: 0,
          };
        }
        acc[filename].chunks++;
        acc[filename].totalTokens += entry.chunk.tokenCount;
        return acc;
      }, {});

      res.json({
        stats,
        documents: Object.values(documents),
      });
    } catch (error) {
      console.error('Error fetching documents:', error);
      res.status(500).json({ error: 'Failed to fetch documents' });
    }
  });

  router.delete('/documents/:filename', (req: Request, res: Response) => {
    try {
      const { filename } = req.params;
      vectorDB.deleteByFilename(filename);
      res.json({ success: true, message: `Deleted document: ${filename}` });
    } catch (error) {
      console.error('Error deleting document:', error);
      res.status(500).json({ error: 'Failed to delete document' });
    }
  });

  return router;
}
