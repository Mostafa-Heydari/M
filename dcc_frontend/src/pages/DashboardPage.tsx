import React, { useEffect, useState } from 'react';
import { getFolders, getDocuments } from '../services/documentService';

interface Document {
  id: number;
  name: string;
}

interface Folder {
  id: number;
  name: string;
}

const DashboardPage: React.FC = () => {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const foldersData = await getFolders();
        setFolders(foldersData);
        const documentsData = await getDocuments();
        setDocuments(documentsData);
      } catch (err) {
        setError('Failed to fetch data');
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <h1>Dashboard</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h2>Folders</h2>
      <ul>
        {folders.map((folder) => (
          <li key={folder.id}>{folder.name}</li>
        ))}
      </ul>
      <h2>Documents</h2>
      <ul>
        {documents.map((document) => (
          <li key={document.id}>{document.name}</li>
        ))}
      </ul>
    </div>
  );
};

export default DashboardPage;
