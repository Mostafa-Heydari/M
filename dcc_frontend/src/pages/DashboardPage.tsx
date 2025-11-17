import React, { useEffect, useState } from 'react';
import { getFolderContents, uploadFile, searchDocuments } from '../services/documentService';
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
import FileUpload from '../components/FileUpload';
import Search from '../components/Search';

interface Document {
  id: number;
  name: string;
}

interface Folder {
  id: number;
  name: string;
  subfolders?: Folder[];
  documents?: Document[];
}

const DashboardPage: React.FC = () => {
  const { folderId } = useParams();
  const navigate = useNavigate();
  const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);
  const [searchResults, setSearchResults] = useState<Document[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const numericFolderId = folderId ? parseInt(folderId) : null;
      const data = await getFolderContents(numericFolderId);
      setCurrentFolder(data);
      setSearchResults(null); // Clear search results when navigating
    } catch (err) {
      setError('Failed to fetch data');
    }
  };

  useEffect(() => {
    fetchData();
  }, [folderId]);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const handleFileUpload = async (file: File) => {
    try {
      await uploadFile(file, folderId ? parseInt(folderId) : null);
      fetchData();
    } catch (err) {
      setError('File upload failed');
    }
  };

  const handleSearch = async (query: string) => {
    try {
      const results = await searchDocuments(query);
      setSearchResults(results);
    } catch (err) {
      setError('Search failed');
    }
  };

  const displayDocuments = searchResults || currentFolder?.documents;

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
          <Link underline="hover" color="inherit" href="/dashboard" onClick={() => navigate('/dashboard')}>
            Home
          </Link>
          {currentFolder && !searchResults && <Typography color="text.primary">{currentFolder.name}</Typography>}
          {searchResults && <Typography color="text.primary">Search Results</Typography>}
        </Breadcrumbs>
        {error && <Typography color="error">{error}</Typography>}
        <Box sx={{ my: 2 }}>
          <Search onSearch={handleSearch} />
        </Box>
        <Box sx={{ my: 2 }}>
          <FileUpload onUpload={handleFileUpload} />
        </Box>
        {!searchResults && (
          <>
            <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
              Folders
            </Typography>
            <List>
              {currentFolder?.subfolders?.map((folder) => (
                <ListItem button key={folder.id} onClick={() => navigate(`/dashboard/folder/${folder.id}`)}>
                  <ListItemText primary={folder.name} />
                </ListItem>
              ))}
            </List>
            <Divider sx={{ my: 2 }} />
          </>
        )}
        <Typography variant="h5" gutterBottom>
          Documents
        </Typography>
        <List>
          {displayDocuments?.map((document) => (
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
