import React, { useState } from 'react';
import { api } from '../services/api';

interface FileUploadProps {
  onUploadSuccess: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setMessage(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner un fichier' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const response = await api.uploadFile(file);
      setMessage({
        type: 'success',
        text: `Fichier uploadé avec succès ! ${response.data.chunksCreated} segments créés (${response.data.totalTokens} tokens)`,
      });
      setFile(null);
      onUploadSuccess();

      // Reset file input
      const fileInput = document.getElementById('file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erreur lors de l\'upload',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="file-upload">
      <h2>📁 Upload de Documents</h2>
      <div className="upload-area">
        <input
          id="file-input"
          type="file"
          accept=".txt,.pdf,.csv,.json"
          onChange={handleFileChange}
          disabled={uploading}
        />
        <button onClick={handleUpload} disabled={!file || uploading}>
          {uploading ? 'Upload en cours...' : 'Uploader'}
        </button>
      </div>
      {file && (
        <p className="file-info">
          Fichier sélectionné: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(2)} KB)
        </p>
      )}
      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}
      <p className="help-text">
        Types de fichiers acceptés: TXT, PDF, CSV, JSON
      </p>
    </div>
  );
};
