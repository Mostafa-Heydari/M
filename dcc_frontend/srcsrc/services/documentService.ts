import api from './api';

export const getFolderContents = async (folderId: number | null) => {
  const url = folderId ? `/folders/${folderId}/` : '/folders/?root=true';
  const response = await api.get(url);
  return response.data;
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
