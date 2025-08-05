//   Admin.js
import React, { useState } from 'react';
import Header from '../components/Header';
import { useNavigate, useParams } from 'react-router-dom';

import {
  Container,
  Button,
  Modal,
  Spinner,
  Card,
} from 'react-bootstrap';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  isSameMonth,
  isSameDay,
  startOfDay,
  parse,
} from 'date-fns';
import adminService from '../services/adminService';
import appointmentService from '../services/appointmentService';

const Admin = () => {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');
  const [createdSlots, setCreatedSlots] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const navigate = useNavigate();
  const { uuid } = useParams();

  React.useEffect(() => {
  }, [uuid]);
  
  const handleCreateSlots = async () => {
    if (!date || !startTime || !endTime) {
      setMessage('⚠️ Συμπλήρωσε όλα τα πεδία.');
      return;
    }

    try {
      const data = await adminService.createSlots({ date, startTime, endTime });

      setMessage(data.message || '✅ Τα slots δημιουργήθηκαν με επιτυχία!');
      setCreatedSlots(data.ranges || []);
    } catch (err) {
      setMessage(`❌ ${err.message || 'Σφάλμα κατά την επικοινωνία με τον server.'}`);
      setCreatedSlots([]);
    }
  };

  const handleOpenModal = () => {
    setShowModal(true);
    setSelectedDate(null);
    setSlots([]);
    setSelectedSlots([]);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedDate(null);
    setSelectedSlots([]);
    setSlots([]);
  };

  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handlePrevMonth = () => {
    const prevMonth = addMonths(currentMonth, -1);
    if (prevMonth >= startOfMonth(new Date())) setCurrentMonth(prevMonth);
  };

  const onDateClick = (day) => {
    setSelectedDate(day);
    fetchSlotsForDate(day);
    setSelectedSlots([]);
  };

  const fetchSlotsForDate = async (date) => {
    if (!date) {
      console.warn('⛔ Δεν δόθηκε ημερομηνία');
      return;
    }

    setLoadingSlots(true);
    try {
      const res = await appointmentService.fetchSlots(date);
      console.log('📦 Slots από API:', res);
      setSlots(Array.isArray(res.slots) ? res.slots : []);
    } catch (err) {
      console.error('❌ Σφάλμα fetch:', err);
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const toggleSlotSelection = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot.id)
        ? prev.filter((id) => id !== slot.id)
        : [...prev, slot.id]
    );
  };

  const handleDeleteSlots = async () => {
    if (selectedSlots.length === 0 || !selectedDate) return;

    try {
      await adminService.deleteSlots(selectedSlots);
      setMessage('✅ Επιλεγμένα slots διαγράφηκαν.');
      setSelectedSlots([]);
      fetchSlotsForDate(selectedDate);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.message || '❌ Σφάλμα επικοινωνίας με τον server.');
    }
  };

  const renderHeader = () => (
    <div className="d-flex justify-content-between align-items-center mb-2">
      <Button variant="secondary" onClick={handlePrevMonth}>◀</Button>
      <h4 className="mb-0 text-center w-100">{format(currentMonth, 'MMMM yyyy')}</h4>
      <Button variant="secondary" onClick={handleNextMonth}>▶</Button>
    </div>
  );

  const renderDays = () => {
    const startDate = startOfWeek(currentMonth, { weekStartsOn: 1 });
    return (
      <div className="d-flex">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="text-center fw-bold" style={{ flex: 1 }}>
            {format(addDays(startDate, i), 'EEE')}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const today = startOfDay(new Date());

    const rows = [];
    let day = startDate;
    while (day <= endDate) {
      const days = Array.from({ length: 7 }).map(() => {
        const cloneDay = day;
        const isDisabled = !isSameMonth(day, monthStart) || startOfDay(day) < today;
        const isSelected = selectedDate && isSameDay(day, selectedDate);

        const cell = (
          <div
            key={day}
            onClick={() => !isDisabled && onDateClick(cloneDay)}
            className="border m-1 rounded text-center"
            style={{
              flex: 1,
              padding: '10px',
              cursor: isDisabled ? 'default' : 'pointer',
              backgroundColor: isSelected ? '#0d6efd' : '',
              color: isDisabled ? '#ccc' : isSelected ? 'white' : 'black',
            }}
          >
            {format(day, 'd')}
          </div>
        );
        day = addDays(day, 1);
        return cell;
      });
      rows.push(<div className="d-flex" key={day}>{days}</div>);
    }
    return <div>{rows}</div>;
  };

  const renderSlots = () => {
    if (loadingSlots) return <Spinner animation="border" />;

    if (!selectedDate) return <p>Επίλεξε ημερομηνία.</p>;
    if (slots.length === 0) return <p>Δεν υπάρχουν διαθέσιμα slots.</p>;

    return (
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        {slots.map((slot) => {
          const selected = selectedSlots.includes(slot.id);
          const [startStr, endStr] = slot.time.split('-');
          const startTime = format(parse(startStr.trim(), 'HH:mm', new Date()), 'HH:mm');
          const endTime = format(parse(endStr.trim(), 'HH:mm', new Date()), 'HH:mm');
          const time = format(parse(startStr.trim(), 'HH:mm', new Date()), 'HH:mm');

          return (
            <div
              key={slot.id}
              onClick={() => toggleSlotSelection(slot)}
              style={{
                padding: '8px 15px',
                borderRadius: '20px',
                cursor: 'pointer',
                backgroundColor: selected ? '#dc3545' : '#0d6efd',
                color: 'white',
              }}
            >
              {startTime} - {endTime}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Header
        rightLinks={[
          { label: 'Δημιουργία Slots', href: '/admin' },
          { label: 'Τα Ραντεβού μου', href: '/admin/appointments' },
        ]}
      />

      <Container className="mt-4 text-center">
        <Card className="p-4 mx-auto" style={{ maxWidth: '600px' }}>
          <h2 className="mb-3">Δημιουργία Διαθέσιμων Slots</h2>

          <label>Ημερομηνία:</label>
          <input className="form-control mb-2" type="date" value={date} onChange={(e) => setDate(e.target.value)} />

          <label>Ώρα Έναρξης:</label>
          <input className="form-control mb-2" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />

          <label>Ώρα Λήξης:</label>
          <input className="form-control mb-2" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />

          <Button onClick={handleCreateSlots} className="mt-2">Δημιουργία Slots</Button>

            {message && <p className="mt-3 fw-bold">{message}</p>}

            <hr />
            <Button variant="dark" onClick={handleOpenModal}>Διαχείριση Slots</Button>
            <Button
            variant="primary"
            className="mt-3"
            onClick={() => navigate(`/admin/${uuid}/appointments`)}
          >
            Εμφάνισε Ραντεβού
          </Button>
        </Card>
      </Container>

      <Modal show={showModal} onHide={handleCloseModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Διαχείριση Slots</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Card className="p-3">
            {renderHeader()}
            {renderDays()}
            {renderCells()}
            <hr />
            <h5>Slots για {selectedDate ? format(selectedDate, 'dd/MM/yyyy') : '...'}</h5>
            {renderSlots()}

            <div className="mt-3 text-end">
              <Button
                variant="danger"
                disabled={selectedSlots.length === 0}
                onClick={handleDeleteSlots}
              >
                Διαγραφή Επιλεγμένων
              </Button>
            </div>
          </Card>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Admin;
