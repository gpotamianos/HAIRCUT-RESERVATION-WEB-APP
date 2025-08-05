// services/userService.js
import Api from './Api';

const userService = {
  async getUserById(userId) {
    const response = await Api.get(`/users/${userId}`);
    return response.data; // Αν είναι object τύπου { firstname, phone, ... }
  },
};

export default userService;
