//    Homepage.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Button,
  Row,
  Col,
  Card,
  Modal,
  Spinner,
} from 'react-bootstrap';
import Header from '../components/Header';
import {
  addMonths,
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  startOfDay, parse, format as formatTime
} from 'date-fns';
import appointmentService from '../services/appointmentService';
import userService from '../services/userService';

function HomePage() {
  const { id: userId } = useParams();

  const haircutImages = [
  require('../images/haircut1.jpg'),
  require('../images/haircut2.jpg'),
  require('../images/haircut3.jpg'),
  require('../images/haircut4.jpg'),
  require('../images/haircut5.jpg'),
  require('../images/haircut6.jpg')
];
   
  const [showModal, setShowModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [userInfo, setUserInfo] = useState({ name: '', phone: '' });
  const [bookingLoading, setBookingLoading] = useState(false);

  const fetchSlots = async (date) => {
    setLoadingSlots(true);
    try {
      const slots = await appointmentService.fetchSlots(date);
      setSlots(slots);
    } catch (error) {
      console.error('❌ Σφάλμα κατά το fetch των slots:', error);
      setSlots([]);
    }
    setLoadingSlots(false);
  };

  const fetchAndGenerate = useCallback(async (date) => {
    if (!date) return;

    try {
      const result = await appointmentService.generateSlots(date);

      if (result.alreadyExists) {
        console.warn("⚠️ Τα slots υπάρχουν ήδη. Φορτώνω τα υπάρχοντα...");
      }

      const slots = await appointmentService.fetchSlots(date);
      setSlots(slots);

    } catch (err) {
      console.error('❌ Σφάλμα κατά τη δημιουργία slots:', err);
    }
  }, []);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const data = await userService.getUserById(userId);
        setUserInfo({ name: data.firstname, phone: data.phone });
      } catch (error) {
        console.error('❌ Σφάλμα κατά την ανάκτηση στοιχείων χρήστη:', error);
      }
    };

    if (userId) {
      fetchUserInfo();
    }
  }, [userId]);

  const handleOpenModal = async () => {
    if (!userInfo.name) {
      alert("⏳ Περιμένουμε να φορτωθούν τα στοιχεία χρήστη. Προσπάθησε ξανά σε λίγο.");
      return;
    }

    setShowModal(true);

    if (selectedDate) {
      await fetchAndGenerate(selectedDate);
    }

    setSelectedSlot(null);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedDate(null);   // ✅ Reset ημερομηνίας
    setSelectedSlot(null);   // (προαιρετικά) reset του slot
    setSlots([]); 
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
    setSelectedDate(null);
    setSlots([]);
    setSelectedSlot(null);
    setBookingMessage('');
  };

  const handlePrevMonth = () => {
    const prevMonth = addMonths(currentMonth, -1);
    if (prevMonth < startOfMonth(new Date())) return;
    setCurrentMonth(prevMonth);
    setSelectedDate(null);
    setSlots([]);
    setSelectedSlot(null);
    setBookingMessage('');
  };

  const renderHeader = () => (
    <div className="d-flex justify-content-between align-items-center mb-2 px-2">
      <button
        onClick={handlePrevMonth}
        style={{
          backgroundColor: 'none',
          border: 'none',
          borderRadius: '4px',
          fontSize: '2.0rem',
          cursor: 'pointer',
          padding: '2px 6px',
          width: '32px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-label="Previous month"
      >
        ◀
      </button>

      <h5 className="mb-0 text-center flex-grow-1">{format(currentMonth, 'MMMM yyyy')}</h5>

      <button
        onClick={handleNextMonth}
        style={{
          backgroundColor: 'none',
          border: 'none',
          borderRadius: '4px',
          fontSize: '2.0rem',
          cursor: 'pointer',
          padding: '2px 6px',
          width: '32px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-label="Next month"
      >
        ▶
      </button>
    </div>
  );

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentMonth, { weekStartsOn: 1 });
    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center fw-bold" style={{ flex: 1 }}>
          {format(addDays(startDate, i), 'EEE')}
        </div>
      );
    }
    return <div className="d-flex">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const today = startOfDay(new Date());

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        const isDisabled =
          !isSameMonth(day, monthStart) || startOfDay(day) < today;
        const isSelected = selectedDate && isSameDay(day, selectedDate);

        days.push(
          <div
            key={day}
            className="border m-1 rounded text-center"
            style={{
              flex: 1,
              padding: '10px',
              cursor: isDisabled ? 'default' : 'pointer',
              backgroundColor: isSelected ? '#0d6efd' : '',
              color: isDisabled ? '#ccc' : isSelected ? 'white' : 'black',
            }}
            onClick={() => !isDisabled && onDateClick(cloneDay)}
          >
            {format(day, 'd')}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="d-flex" key={day}>
          {days}
        </div>
      );
      days = [];
    }
    return <div>{rows}</div>;
  };

  const onDateClick = (day) => {
    setSelectedDate(day);
    fetchSlotsForDate(day);
    setSelectedSlot(null);
    setBookingMessage('');
  };

  const fetchSlotsForDate = async (date) => {
    if (!date) {
      console.warn('No date provided to fetchSlotsForDate');
      setSlots([]);
      setLoadingSlots(false);
      return;
    }

    setLoadingSlots(true);
    setSlots([]);

    try {
      const data = await appointmentService.fetchSlots(date);
      if (data && data.slots) {
        setSlots(data.slots);
      } else {
        console.warn('Empty or malformed data:', data);
        setSlots([]);
      }
    } catch (error) {
      console.error('❌ Fetch error:', error);
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const onSlotClick = (slot) => {
    if (!slot.available) return;
    setSelectedSlot(slot);
    setBookingMessage('');
  };

  const bookAppointment = async () => {
    if (!selectedDate || !selectedSlot || !userId) return;

    setBookingLoading(true);
    try {
      const data = await appointmentService.bookAppointment({
        date: selectedDate,
        time: selectedSlot.time,
        user_id: userId,
        name: userInfo.name,
        phone: userInfo.phone,
      });

      setBookingMessage('✅ Το Slot κλείστηκε με επιτυχία! Αναμένεται επιβεβαίωση από τον κουρέα.');
      setSelectedSlot(null);
      fetchSlotsForDate(selectedDate);
    } catch (error) {
      console.error('❌ Σφάλμα κατά το booking:', error);
      setBookingMessage(error?.response?.data?.error || '❌ Πρόβλημα κατά το κλείσιμο ραντεβού.');
    } finally {
      setBookingLoading(false);
    }
  };

  const renderSlots = () => {
    if (loadingSlots) return <Spinner animation="border" />;

    if (!selectedDate)
      return <p>Επίλεξε μια ημερομηνία για να δεις διαθέσιμα slots.</p>;

    if (slots.length === 0)
      return <p>Δεν υπάρχουν διαθέσιμα slots για αυτήν την ημέρα.</p>;

    return (
      <div className="d-flex flex-wrap gap-2">
        {slots.map((slot) => {
          const isSelected = selectedSlot?.id === slot.id;
          const isAvailable = Boolean(slot.available); // ✅ Εδώ η αλλαγή

          const [startStr, endStr] = slot.time.split('-').map((s) => s.trim());
          const start = parse(startStr, 'HH:mm', new Date());
          const end = parse(endStr, 'HH:mm', new Date());
          const timeRange = `${formatTime(start, 'HH:mm')} - ${formatTime(end, 'HH:mm')}`;

          return (
            <div
              key={slot.id}
              onClick={() => {
                if (isAvailable) onSlotClick(slot);
              }}
              style={{
                padding: '8px 15px',
                borderRadius: '20px',
                cursor: isAvailable ? 'pointer' : 'not-allowed',
                backgroundColor: isAvailable
                  ? isSelected
                    ? '#198754'
                    : '#28a745'
                  : '#cccccc',
                color: isAvailable ? 'white' : '#666',
                opacity: isAvailable ? 1 : 0.6,
                pointerEvents: isAvailable ? 'auto' : 'none',
                userSelect: 'none',
              }}
              title={isAvailable ? 'Διαθέσιμο' : 'Κλεισμένο'}
            >
              <div>
                <strong>{timeRange}</strong>
              </div>
              {!isAvailable && ' (Κλεισμένο)'}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Header />
      <Container className="mt-5">
        <div className="text-center mb-5" style={{ maxWidth: '400px', margin: '0 auto' }}>
          <Button
            onClick={handleOpenModal}
            variant="dark"
            className="w-100"
            style={{
              borderRadius: '50px',
              padding: '15px 30px',
              fontSize: '1.2rem',
            }}
          >
            Κλείσε άμεσα ραντεβού
          </Button>
        </div>

        <Row className="justify-content-center">
          {haircutImages.map((img, index) => (
            <Col key={index} xs={12} sm={6} md={4} className="mb-4">
              <Card className="shadow-sm">
                <Card.Img
                  variant="top"
                  src={img}
                  alt={`Haircut ${index + 1}`}
                  className="img-fluid"
                  style={{ height: '250px', objectFit: 'cover' }}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* ✅ Modal για ραντεβού (χωρίς αλλαγές εδώ) */}
      <Modal show={showModal} onHide={handleCloseModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Κλείσε Ραντεβού</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {renderHeader()}
          {renderDays()}
          {renderCells()}

          <hr />
          <h5 className="mt-3">
            Διαθέσιμα Slots για{' '}
            {selectedDate ? format(selectedDate, 'dd/MM/yyyy') : '...'}
          </h5>
          {renderSlots()}

          <div className="mt-3 text-end">
            <Button
              variant="primary"
              disabled={!selectedSlot || bookingLoading}
              onClick={bookAppointment}
            >
              {bookingLoading ? (
                <>
                  <Spinner size="sm" animation="border" className="me-2" />
                  Κλείσιμο...
                </>
              ) : (
                'Κλείσε Ραντεβού'
              )}
            </Button>
          </div>

          {bookingMessage && <p className="mt-3">{bookingMessage}</p>}
        </Modal.Body>
      </Modal>
    </>
  );
}

export default HomePage;
