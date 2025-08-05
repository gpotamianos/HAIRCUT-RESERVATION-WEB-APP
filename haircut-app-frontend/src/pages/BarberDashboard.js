import React, { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { useParams } from 'react-router-dom';
import appointmentService from '../services/appointmentService';

const BarberDashboard = () => {
  const { uuid } = useParams();
  const [appointments, setAppointments] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchAppointments = async (startDate, endDate) => {
    try {
      setAppointments([]);
      const rawAppointments = await appointmentService.fetchAppointmentsInRange(startDate, endDate);

      const events = rawAppointments
        .filter(appt => appt.status !== 'rejected')
        .map(appt => {
          const [startTime, endTime] = appt.time.split('-').map(t => t.trim());

          return {
            id: appt.id,
            title: `${appt.userName} - ${appt.time}`,
            start: `${appt.date}T${startTime}`,
            end: `${appt.date}T${endTime}`,
            status: appt.status,
            userName: appt.userName,
            time: appt.time,
            date: appt.date,
            phone: appt.phone,
            backgroundColor: appt.status === 'accepted' ? 'green' : 'orange',
            borderColor: appt.status === 'accepted' ? 'darkgreen' : 'darkorange',
          };
        });

      setAppointments(events);
    } catch (err) {
      console.error('❌ Σφάλμα φόρτωσης ραντεβού:', err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await appointmentService.updateAppointmentStatus(id, newStatus);

      const startDate = currentDate;
      const endDate = new Date(new Date(currentDate).getTime() + 6 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];

      fetchAppointments(startDate, endDate);
    } catch (err) {
      console.error('❌ Σφάλμα κατά την ενημέρωση status:', err);
    }
  };

  const handleDatesSet = (arg) => {
    const startDate = arg.startStr.split('T')[0];
    const endDate = arg.endStr.split('T')[0];
    setCurrentDate(startDate);
    fetchAppointments(startDate, endDate);
  };

  const handleEventClick = (clickInfo) => {
    setSelectedEvent(clickInfo.event.extendedProps);
    setShowModal(true);
  };

  useEffect(() => {
    const today = new Date();
    const day = today.getDay();
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const formatDate = (d) => d.toISOString().split('T')[0];
    fetchAppointments(formatDate(monday), formatDate(sunday));
  }, []);
  
  const pendingAppointments = appointments.filter(appt => appt.status?.toLowerCase() === 'pending');

  return (
    <>
      <div className="container-fluid my-4">
        <h1 className="mb-4">📅 Ημερολόγιο Ραντεβού</h1>
        <div className="card shadow-sm w-100">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            locale="el"
            firstDay={1}
            allDaySlot={false}
            slotMinTime="09:00:00"
            slotMaxTime="22:00:00"
            events={appointments}
            height="auto"
            datesSet={handleDatesSet}
            eventClick={handleEventClick}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      <div className="container my-4">
        <h2 className="mb-4">⏳ Εκκρεμή Ραντεβού</h2>
        <div className="card p-3 shadow-sm"
          style={{ backgroundColor: '#2c2c2c', color: 'white' }} // ανθρακί χρώμα       
        >
          {pendingAppointments.length === 0 && <p>Δεν υπάρχουν εκκρεμή ραντεβού.</p>}

          {pendingAppointments.map(appt => (
            <div
              key={appt.id}
              className="mb-3 p-3 border rounded d-flex flex-column"
              style={{ backgroundColor: '#3a3a3a' }} // ελαφρώς πιο ανοιχτό για contrast
            >
              <div className="mb-2">
                <p><strong>{appt.userName}</strong> - {appt.time}</p>
                <p>{appt.phone || 'Κινητό μη διαθέσιμο'}</p>
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-success" onClick={() => handleStatusChange(appt.id, 'accepted')}>
                  ✅ Αποδοχή
                </button>
                <button className="btn btn-danger" onClick={() => handleStatusChange(appt.id, 'rejected')}>
                  ❌ Απόρριψη
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedEvent && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">📌 Λεπτομέρειες Ραντεβού</h5>
                <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <p><strong>Όνομα:</strong> {selectedEvent.userName}</p>
                <p><strong>Κινητό:</strong> {selectedEvent.phone || 'Δεν υπάρχει'}</p>
                <p><strong>Ώρα:</strong> {selectedEvent.time}</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Κλείσιμο</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BarberDashboard;
