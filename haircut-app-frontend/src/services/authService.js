//   services/authService.js
import Api from './Api';

const authService = {
  async login({ instagramUsername, password }) {
  const response = await Api.post('/auth/login', { instagramUsername, password });
  return response.data;
},

  async register(formData) {
    const response = await Api.post('/auth/register', formData);
    return response.data;
  }
};

export default authService;
