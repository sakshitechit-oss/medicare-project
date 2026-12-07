
import React, { useEffect, useState } from 'react';

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const headers = {
    Authorization: `Bearer ${token}`
  };

  useEffect(() => {
    loadDashboard();
    loadUsers();
    loadOrders();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/dashboard', {
        headers
      });
      const data = await response.json();

      if (data.success) setDashboard(data.dashboard);
      else setError(data.message);
    } catch (err) {
      setError('Dashboard load nahi hua');
    }
  };

  const loadUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/users', {
        headers
      });
      const data = await response.json();

      if (data.success) setUsers(data.users);
    } catch (err) {
      setError('Users load nahi hue');
    }
  };

  const loadOrders = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/orders', {
        headers
      });
      const data = await response.json();

      if (data.success) setOrders(data.orders);
    } catch (err) {
      setError('Orders load nahi hue');
    }
  };

  const cardStyle = {
    background: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px #ddd'
  };

  return (
    <div style={{
      padding: '30px',
      fontFamily: 'Arial',
      background: '#f4f8f9',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#087f8c' }}>MediCare Admin Dashboard</h1>
      <p>Welcome Admin! Manage MediCare system.</p>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h2>System Overview</h2>

      {dashboard ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
          gap: '15px'
        }}>
          {Object.entries(dashboard).map(([key, value]) => (
            <div key={key} style={cardStyle}>
              <h3>{key.toUpperCase()}</h3>
              <h2>{value}</h2>
            </div>
          ))}
        </div>
      ) : <p>Loading dashboard...</p>}

      <h2>All Users</h2>
      <div style={cardStyle}>
        {users.length === 0 ? <p>No users found.</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table width="100%" cellPadding="10">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <h2>All Medicine Orders</h2>
      <div style={cardStyle}>
        {orders.length === 0 ? <p>No orders found.</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table width="100%" cellPadding="10">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Patient</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.patient_name}</td>
                    <td>₹{order.total_amount}</td>
                    <td>{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
