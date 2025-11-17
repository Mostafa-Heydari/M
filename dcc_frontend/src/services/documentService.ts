import api from './api';

export const getFolderContents = async (folderId: number | null) => {
  if (folderId) {
    const response = await api.get(`/folders/${folderId}/`);
    return response.data;
  } else {
    // This is a simplified root folder implementation.
    // In a real app, you might have a dedicated endpoint for root folders
    // or handle this differently based on your data model.
    const foldersResponse = await api.get('/folders/?parent__isnull=true');
    const documentsResponse = await api.get('/documents/?folder__isnull=true');
    return {
      subfolders: foldersResponse.data,
      documents: documentsResponse.data,
    };
  }
};

export const uploadFile = async (file: File, folderId: number | null) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', file.name);
  if (folderId) {
    formData.append('folder', folderId.toString());
  }

  const response = await api.post('/documents/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const searchDocuments = async (query: string) => {
  const response = await api.get(`/documents/?search=${query}`);
  return response.data;
};
