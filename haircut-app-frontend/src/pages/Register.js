import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Card } from 'react-bootstrap';
import logo from '../images/logo.jpg';
import authService from '../services/authService';

function Register() {
  const [form, setForm] = useState({
      firstname: '',
      lastname: '',
      email: '',
      instagramUsername: '',
      phone: '+30',
      password: '',
      confirmPassword: '',
    });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [messageType, setMessageType] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'phone') {
      if (!value.startsWith('+30')) {
        setForm({ ...form, phone: '+30' });
        return;
      }
      setForm({ ...form, phone: value });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleKeyDownPhone = (e) => {
    const cursorPos = e.target.selectionStart;
    if (
      (e.key === 'Backspace' && cursorPos <= 3) ||
      (e.key === 'Delete' && cursorPos < 3)
    ) {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (form.phone === '+30' || form.phone.length <= 3) {
      setMessageType('error');
      setMessage('Παρακαλώ συμπληρώστε σωστά το πεδίο Τηλέφωνο.');
      setLoading(false);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessageType('error');
      setMessage('Τα πεδία Password και Επιβεβαίωση Password δεν ταιριάζουν.');
      setLoading(false);
      return;
    }

    try {
      const data = await authService.register(form);
      setMessageType('success');
      setMessage('Ο λογαριασμός δημιουργήθηκε! Περιμένει έγκριση από τον κουρέα.');
      setForm({
        firstname: '',
        lastname: '',
        email: '',
        instagramUsername: '',
        phone: '+30',
        password: '',
        confirmPassword: '',
      });
    } catch (err) {
      setMessageType('error');
      setMessage(err.error || err.message || 'Σφάλμα κατά την εγγραφή.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      <div className="text-center mt-4">
        <img
          src={logo}
          alt="Fade Shave Studio Logo"
          className="rounded-circle mb-3"
          style={{
            width: '140px',
            height: '140px',
            objectFit: 'cover',
            border: '3px solid #000',
          }}
        />
        <h4 className="mt-2">Register to Enjoy a Fresh Haircut</h4>
      </div>

      <Container className="d-flex justify-content-center align-items-start mt-4">
        <Card style={{ width: '100%', maxWidth: '500px' }} className="p-4 shadow">
          <Card.Body>
            <h2 className="text-center mb-4">Εγγραφή Χρήστη</h2>
            <form onSubmit={handleSubmit}>
              <input
                name="firstname"
                placeholder="Όνομα"
                value={form.firstname}
                onChange={handleChange}
                required
                className="form-control mb-3"
              />
              <input
                name="lastname"
                placeholder="Επίθετο"
                value={form.lastname}
                onChange={handleChange}
                required
                className="form-control mb-3"
              />
              <input
                name="email"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                required
                className="form-control mb-3"
              />
              <input
                name="instagramUsername"
                placeholder="Instagram Username"
                value={form.instagramUsername}
                onChange={handleChange}
                required
                className="form-control mb-3"
              />
              <input
                name="phone"
                type="tel"
                placeholder="Τηλέφωνο"
                value={form.phone}
                onChange={handleChange}
                onKeyDown={handleKeyDownPhone}
                required
                className="form-control mb-3"
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
                className="form-control mb-3"
              />
              <input
                name="confirmPassword"
                type="password"
                placeholder="Επιβεβαίωση Password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                className="form-control mb-3"
              />
              <button type="submit" disabled={loading} className="btn btn-dark w-100">
                {loading ? 'Υποβολή...' : 'Εγγραφή'}
              </button>
            </form>
            {message && (
            <p
              className={`text-center mt-3 ${
                messageType === 'error' ? 'text-danger' : 'text-success'
              }`}
            >
              {message}
            </p>
          )}
            <p className="text-center mt-4">
              Έχετε ήδη λογαριασμό;{' '}
              <Link to="/login">Μεταβείτε στη σελίδα σύνδεσης</Link>
            </p>

          </Card.Body>
        </Card>
      </Container>
    </>
  );
}

export default Register;
