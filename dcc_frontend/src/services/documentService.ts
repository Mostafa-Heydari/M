import api from './api';

export const getFolders = async () => {
  const response = await api.get('/folders/');
  return response.data;
};

export const getDocuments = async () => {
  const response = await api.get('/documents/');
  return response.data;
};
