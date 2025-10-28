import axios from 'axios';
import { Message, Document, UploadResponse } from '../types';

const API_BASE_URL = '/api';

export const api = {
  async uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  async sendMessage(message: string, history: Message[]): Promise<{ response: string; sources: any[] }> {
    const response = await axios.post(`${API_BASE_URL}/chat`, {
      message,
      history: history.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    return response.data;
  },

  async getDocuments(): Promise<{ stats: any; documents: Document[] }> {
    const response = await axios.get(`${API_BASE_URL}/documents`);
    return response.data;
  },

  async deleteDocument(filename: string): Promise<void> {
    await axios.delete(`${API_BASE_URL}/documents/${encodeURIComponent(filename)}`);
  },
};
