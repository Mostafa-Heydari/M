import React, { useEffect, useState } from 'react';
import { getFolderContents } from '../services/documentService';
import { logout } from '../services/authService';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  Divider,
  Breadcrumbs,
  Link,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';

interface Document {
  id: number;
  name: string;
}

interface Folder {
  id: number;
  name: string;
}

const DashboardPage: React.FC = () => {
  const { folderId } = useParams();
  const navigate = useNavigate();
  const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getFolderContents(folderId ? parseInt(folderId) : null);
        setCurrentFolder(data);
        setFolders(data.subfolders || []);
        setDocuments(data.documents || []);
      } catch (err) {
        setError('Failed to fetch data');
      }
    };

    fetchData();
  }, [folderId]);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Document Control Center
          </Typography>
          <Button color="inherit" onClick={handleLogout}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Breadcrumbs aria-label="breadcrumb">
          <Link underline="hover" color="inherit" href="/dashboard">
            Home
          </Link>
          {currentFolder && <Typography color="text.primary">{currentFolder.name}</Typography>}
        </Breadcrumbs>
        {error && <Typography color="error">{error}</Typography>}
        <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
          Folders
        </Typography>
        <List>
          {folders.map((folder) => (
            <ListItem button key={folder.id} onClick={() => navigate(`/dashboard/folder/${folder.id}`)}>
              <ListItemText primary={folder.name} />
            </ListItem>
          ))}
        </List>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h5" gutterBottom>
          Documents
        </Typography>
        <List>
          {documents.map((document) => (
            <ListItem key={document.id}>
              <ListItemText primary={document.name} />
            </ListItem>
          ))}
        </List>
      </Container>
    </Box>
  );
};

export default DashboardPage;
