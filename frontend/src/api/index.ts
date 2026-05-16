import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (username: string, password: string) => {
  const res = await api.post('/login', { username, password });
  return res.data;
};

export const getGroups = async () => {
  return (await api.get('/groups')).data;
};

export const vote = async (targetGroupId: number, score: number, comment: string) => {
  return (await api.post('/vote', { targetGroupId, score, comment })).data;
};

export const getStats = async () => {
  return (await api.get('/stats')).data;
};

export const getMyVotes = async () => {
  return (await api.get('/my-votes')).data;
};


// Admin APIs
export const createGroup = async (name: string, description: string, className: string) => {
  return (await api.post('/groups', { name, description, className })).data;
};

export const updateGroup = async (id: number, name: string, description: string, className: string) => {
  return (await api.put(`/groups/${id}`, { name, description, className })).data;
};

export const deleteGroup = async (id: number) => {
  return (await api.delete(`/groups/${id}`)).data;
};
