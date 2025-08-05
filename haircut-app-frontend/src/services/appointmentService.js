import Api from './Api';
import { format } from 'date-fns';

const appointmentService = {
  async fetchSlots(date) {
  try {
    const response = await Api.get(`/slots?date=${format(date, 'yyyy-MM-dd')}`);
    return response.data; // ✅ Επιστρέφει { slots: [...] }
  } catch (error) {
    throw error?.response?.data || { message: 'Σφάλμα κατά το fetch των slots' };
  }
},

  async generateSlots(date) {
    const formattedDate = format(date, 'yyyy-MM-dd');
    try {
      const response = await Api.post('/slots/generate', { date: formattedDate });
      return { success: true, alreadyExists: false };
    } catch (err) {
      if (err.response && err.response.status === 400) {
        const errorMessage = err.response.data?.error || '';
        const alreadyExists = errorMessage.includes('υπάρχουν ήδη');
        return { success: false, alreadyExists };
      }
      throw err;
    }
  },

  async bookAppointment({ date, time, user_id, name, phone }) {
    const formattedDate = format(date, 'yyyy-MM-dd');
    const response = await Api.post('/appointments/book-appointment', {
      date: formattedDate,
      time,
      user_id,
      name,
      phone,
    });
    return response.data;
  },

  async fetchAppointmentsInRange(startDate, endDate) {
    try {
      const response = await Api.get('/admin/appointments', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      throw error?.response?.data || { message: '❌ Σφάλμα φόρτωσης ραντεβού.' };
    }
  },

  async updateAppointmentStatus(id, status) {
    try {
      const response = await Api.patch(`/admin/appointments/${id}`, { status });
      return response.data;
    } catch (error) {
      throw error?.response?.data || { message: '❌ Σφάλμα κατά την ενημέρωση του status.' };
    }
  }
};

export default appointmentService;
