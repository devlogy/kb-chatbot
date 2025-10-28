export interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
}

export interface Source {
  filename: string;
  content: string;
}

export interface Document {
  filename: string;
  fileType: string;
  uploadDate: string;
  chunks: number;
  totalTokens: number;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    filename: string;
    fileType: string;
    uploadDate: string;
    chunksCreated: number;
    totalTokens: number;
  };
}
