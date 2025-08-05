import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Card } from 'react-bootstrap';
import { v4 as uuidv4 } from 'uuid';
import logo from '../images/logo.jpg';
import authService from '../services/authService';

function Login() {
  const [form, setForm] = useState({ instagramUsername: '', password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      const data = await authService.login(form);

      if (data.isAdmin) {
        setMessage('✅ Καλώς ήρθατε διαχειριστή!');
        const uuid = uuidv4();
        localStorage.setItem('admin_uuid', uuid);
        localStorage.setItem('token', data.token);         // 🔐 Αποθήκευση JWT token
        localStorage.setItem('admin', true);                // ✅ Μπορείς να κρατήσεις και το flag
        localStorage.setItem('username', data.username);    // Optional
        navigate(`/admin/${uuid}`);
      } else if (data.status==="approved") {
        const uuid = uuidv4();
        localStorage.setItem('user_uuid', uuid);
        localStorage.setItem('user_id', data.user_id);
        localStorage.setItem('username', data.username || form.instagramUsername);
        setMessage('✅ Επιτυχής σύνδεση!');
        navigate(`/homepage/${data.user_id}/${uuid}`);
      } else if (data.status==="pending"){
        setMessage('❌ Ο λογαριασμός σας δεν έχει εγκριθεί ακόμα.');
      }
    } catch (err) {
      setMessage(err.message || '❌ Πρόβλημα σύνδεσης με τον server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="text-center mt-5">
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
        <h4 className="fw-bold">Welcome to FADE SHAVE STUDIO</h4>
      </div>

      <Container className="d-flex justify-content-center align-items-start mt-4">
        <Card style={{ width: '100%', maxWidth: '400px' }} className="p-4 shadow">
          <Card.Body className="text-center">
            <h2 className="mb-4">Σύνδεση</h2>

            <form onSubmit={handleSubmit}>
              <input
                name="instagramUsername"
                placeholder="Username"
                value={form.instagramUsername}
                onChange={handleChange}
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
              <button type="submit" disabled={loading} className="btn btn-dark w-100">
                {loading ? 'Σύνδεση...' : 'Σύνδεση'}
              </button>
            </form>

            {message && <p className="text-danger text-center mt-3">{message}</p>}

            <p className="text-center mt-4">
              Δεν έχετε λογαριασμό;{' '}
              <Link to="/register">Εγγραφή εδώ</Link>
            </p>
          </Card.Body>
        </Card>
      </Container>
    </>
  );
}

export default Login;
