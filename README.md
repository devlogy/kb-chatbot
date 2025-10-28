# 🤖 KB Chatbot - Base de Connaissances Intelligente

Application complète permettant d'uploader des documents (TXT, PDF, CSV, JSON), de les transformer en embeddings vectoriels, et de discuter avec un chatbot intelligent qui répond en se basant sur ces documents.

## 🎯 Fonctionnalités

- ✅ **Upload de fichiers** : TXT, PDF, CSV, JSON
- ✅ **Chunking intelligent** : Segmentation automatique en chunks de 1000 tokens
- ✅ **Embeddings** : Génération d'embeddings avec OpenAI (text-embedding-3-small)
- ✅ **Base vectorielle** : Stockage local avec recherche par similarité cosinus
- ✅ **Métadonnées** : Nom de fichier, date d'upload, type de fichier
- ✅ **Chatbot** : Interface conversationnelle avec recherche RAG (Retrieval-Augmented Generation)
- ✅ **Gestion des documents** : Visualisation et suppression des documents

## 🏗️ Architecture

```
kb-chatbot/
├── backend/          # API Node.js + Express + TypeScript
│   ├── src/
│   │   ├── services/     # Services (parsing, chunking, embeddings, vectorDB)
│   │   ├── routes/       # Routes API (upload, chat)
│   │   ├── types/        # Types TypeScript
│   │   └── server.ts     # Serveur principal
│   └── package.json
├── frontend/         # Application React + TypeScript + Vite
│   ├── src/
│   │   ├── components/   # Composants React
│   │   ├── services/     # API client
│   │   ├── styles/       # CSS
│   │   └── App.tsx       # Application principale
│   └── package.json
└── README.md
```

## 🚀 Installation et Démarrage

### Prérequis

- Node.js 18+ et npm
- Une clé API OpenAI

### 1. Configuration Backend

```bash
cd backend

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env et ajouter votre clé OPENAI_API_KEY

# Démarrer le serveur (mode développement)
npm run dev

# Le serveur démarre sur http://localhost:3001
```

### 2. Configuration Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer l'application (mode développement)
npm run dev

# L'application démarre sur http://localhost:3000
```

### 3. Configuration de la clé OpenAI

Créez le fichier `backend/.env` :

```env
OPENAI_API_KEY=sk-votre-clé-api-ici
PORT=3001
VECTOR_DB_PATH=./data/vector_db.json
```

## 📖 Utilisation

### 1. Upload de Documents

1. Cliquez sur "Choisir un fichier" dans la section "Upload de Documents"
2. Sélectionnez un fichier (TXT, PDF, CSV ou JSON)
3. Cliquez sur "Uploader"
4. Le système va automatiquement :
   - Parser le fichier
   - Le découper en segments de 1000 tokens
   - Générer les embeddings
   - Stocker dans la base vectorielle

### 2. Discuter avec le Chatbot

1. Une fois des documents uploadés, posez vos questions dans le chatbot
2. Le système va :
   - Générer un embedding de votre question
   - Rechercher les segments les plus pertinents
   - Générer une réponse basée sur le contexte trouvé
3. Les sources utilisées sont affichées sous chaque réponse

### 3. Gérer les Documents

- Visualisez tous vos documents dans la section "Documents"
- Consultez les statistiques (nombre de documents, segments, tokens)
- Supprimez des documents avec le bouton 🗑️

## 🔧 API Endpoints

### Backend API (http://localhost:3001/api)

- **POST /api/upload** - Upload et traitement d'un fichier
- **POST /api/chat** - Envoyer un message au chatbot
- **GET /api/documents** - Liste tous les documents
- **DELETE /api/documents/:filename** - Supprimer un document

## 🛠️ Technologies Utilisées

### Backend
- **Node.js** + **Express** - Serveur API
- **TypeScript** - Typage statique
- **OpenAI API** - Embeddings et génération de réponses
- **pdf-parse** - Parsing de PDF
- **papaparse** - Parsing de CSV
- **tiktoken** - Comptage de tokens
- **multer** - Upload de fichiers

### Frontend
- **React** - Framework UI
- **TypeScript** - Typage statique
- **Vite** - Build tool
- **Axios** - Client HTTP

## 📊 Modèles et Paramètres

- **Embeddings** : `text-embedding-3-small` (OpenAI)
- **Chat** : `gpt-3.5-turbo` (OpenAI)
- **Taille des chunks** : 1000 tokens
- **Top-K similarité** : 5 segments les plus pertinents
- **Température** : 0.7

## 🔒 Sécurité

- Les clés API sont stockées dans des variables d'environnement
- Les fichiers uploadés sont temporaires et supprimés après traitement
- Validation des types de fichiers côté serveur

## 📝 Notes

- La base de données vectorielle est stockée localement dans `backend/data/vector_db.json`
- Les embeddings sont persistants entre les redémarrages
- Pour réinitialiser la base, supprimez le fichier `vector_db.json`

## 🐛 Dépannage

### Le serveur ne démarre pas
- Vérifiez que la clé OpenAI est bien configurée dans `.env`
- Vérifiez que le port 3001 n'est pas déjà utilisé

### Erreur lors de l'upload
- Vérifiez le format du fichier (TXT, PDF, CSV, JSON uniquement)
- Vérifiez que la clé OpenAI est valide et a du crédit

### Le chatbot ne répond pas
- Assurez-vous d'avoir uploadé au moins un document
- Vérifiez les logs du backend pour les erreurs

## 📄 Licence

MIT
