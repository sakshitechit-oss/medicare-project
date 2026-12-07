
import { useState } from 'react';
import Dashboard from './Dashboard.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import DoctorDashboard from './DoctorDashboard.jsx';
import PharmacistDashboard from './PharmacistDashboard.jsx';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        setUser(data.user);
        setLoggedIn(true);
      } else {
        setMessage(data.message || 'Login failed');
      }
    } catch (error) {
      setMessage('Server se connection nahi ho pa raha hai.');
    }
  };

  // ADMIN DASHBOARD
  if (loggedIn && user?.role === 'admin') {
    return <AdminDashboard />;
  }

  // DOCTOR DASHBOARD
  if (loggedIn && user?.role === 'doctor') {
    return <DoctorDashboard />;
  }

  // PHARMACIST DASHBOARD
  if (loggedIn && user?.role === 'pharmacist') {
    return <PharmacistDashboard />;
  }

  // PATIENT DASHBOARD
  if (loggedIn && user?.role === 'patient') {
    return <Dashboard />;
  }

  // OTHER ROLES
  if (loggedIn) {
    return (
      <div style={{ padding: '30px', fontFamily: 'Arial' }}>
        <h2>Welcome {user?.name}</h2>
        <p>{user?.role} dashboard abhi ready nahi hai.</p>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '400px',
      margin: '60px auto',
      padding: '25px',
      border: '1px solid #ddd',
      borderRadius: '10px',
      fontFamily: 'Arial'
    }}>
      <h2 style={{ color: '#087f8c' }}>MediCare Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '15px',
            boxSizing: 'border-box'
          }}
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '15px',
            boxSizing: 'border-box'
          }}
        />

        <button
          type="submit"
          style={{
            width: '100%',
            padding: '12px',
            background: '#087f8c',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Login
        </button>
      </form>

      <p style={{ color: 'red' }}>{message}</p>
    </div>
  );
}

export default Login;
