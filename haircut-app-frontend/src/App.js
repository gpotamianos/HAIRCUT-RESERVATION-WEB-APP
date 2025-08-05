import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Homepage from './pages/Homepage';
import Login from './pages/Login';
import Register from './pages/Register';
import Admin from './pages/Admin';
import Header from './components/Header';
import BarberDashboard from './pages/BarberDashboard';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/App.css';  // Αν χρειαστείς custom styling
import './styles/index.css';

function App() {
  return (
    <BrowserRouter>
      <Header />
      <div className="content-wrapper" style={{ padding: '20px', marginTop: '80px' }}>
        <Routes>
          <Route path="/homepage/:id/:uuid" element={<Homepage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/:uuid" element={<Admin />} />
          <Route path="/admin/:uuid/appointments" element={<BarberDashboard />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
