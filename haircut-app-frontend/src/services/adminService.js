// src/services/adminService.js
import Api from './Api';
import { format } from 'date-fns';

const adminService = {

  async createSlots({ date, startTime, endTime }) {
    try {
      const response = await Api.post('/admin/create-slots', {
        date: format(new Date(date), 'yyyy-MM-dd'),
        startTime,
        endTime,
      });
      return response.data;
    } catch (error) {
      throw error?.response?.data || { message: 'Σφάλμα κατά τη δημιουργία slots' };
    }
  },

  async fetchSlots(date) {
    try {
        const response = await Api.get(`/slots?date=${format(date, 'yyyy-MM-dd')}`);
        return response.data.slots;
    } catch (error) {
        throw error?.response?.data || { message: 'Σφάλμα κατά το fetch των slots' };
    }
  },

  async deleteSlots(ids) {
    try {
        const response = await Api.post('/slots/delete', { ids });
        return response.data;
    } catch (error) {
        throw error?.response?.data || { message: '❌ Σφάλμα κατά τη διαγραφή.' };
    }
  },

};

export default adminService;
