import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Document } from '../types';

interface DocumentListProps {
  refresh: boolean;
}

export const DocumentList: React.FC<DocumentListProps> = ({ refresh }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await api.getDocuments();
      setDocuments(data.documents);
      setStats(data.stats);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [refresh]);

  const handleDelete = async (filename: string) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${filename}" ?`)) {
      return;
    }

    try {
      await api.deleteDocument(filename);
      loadDocuments();
    } catch (error) {
      alert('Erreur lors de la suppression du document');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR');
  };

  return (
    <div className="document-list">
      <h2>📚 Documents</h2>
      {stats && (
        <div className="stats">
          <span>📄 {stats.uniqueDocuments} documents</span>
          <span>📊 {stats.totalChunks} segments</span>
        </div>
      )}
      {loading ? (
        <p>Chargement...</p>
      ) : documents.length === 0 ? (
        <p className="empty-state">Aucun document uploadé</p>
      ) : (
        <div className="documents">
          {documents.map((doc, index) => (
            <div key={index} className="document-item">
              <div className="document-info">
                <h3>{doc.filename}</h3>
                <p>Type: {doc.fileType.toUpperCase()}</p>
                <p>Uploadé: {formatDate(doc.uploadDate)}</p>
                <p>Segments: {doc.chunks} ({doc.totalTokens} tokens)</p>
              </div>
              <button
                className="delete-btn"
                onClick={() => handleDelete(doc.filename)}
              >
                🗑️ Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
