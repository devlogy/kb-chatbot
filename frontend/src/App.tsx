import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Chat } from './components/Chat';
import { DocumentList } from './components/DocumentList';
import './styles/App.css';

function App() {
  const [refreshDocuments, setRefreshDocuments] = useState(false);

  const handleUploadSuccess = () => {
    setRefreshDocuments(prev => !prev);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🤖 KB Chatbot</h1>
        <p>Base de Connaissances Intelligente</p>
      </header>
      <div className="app-container">
        <div className="sidebar">
          <FileUpload onUploadSuccess={handleUploadSuccess} />
          <DocumentList refresh={refreshDocuments} />
        </div>
        <div className="main-content">
          <Chat />
        </div>
      </div>
    </div>
  );
}

export default App;
