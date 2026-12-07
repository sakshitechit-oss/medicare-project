
import React, { useEffect, useState } from 'react';

function PharmacistDashboard() {
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [stockValues, setStockValues] = useState({});

  const token = localStorage.getItem('token');

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const loadMedicines = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/pharmacist/medicines',
        { headers }
      );

      const data = await response.json();

      if (data.success) {
        setMedicines(data.medicines || []);
        setStockValues(
          Object.fromEntries(
            (data.medicines || []).map(m => [m.id, m.stock])
          )
        );
      } else {
        setMessage(data.message || 'Medicines load nahi hui.');
      }
    } catch (error) {
      setMessage('Medicines load nahi hui.');
    }
  };

  const loadOrders = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/pharmacist/orders',
        { headers }
      );

      const data = await response.json();

      if (data.success) {
        setOrders(data.orders || []);
      } else {
        setMessage(data.message || 'Orders load nahi hue.');
      }
    } catch (error) {
      setMessage('Orders load nahi hue.');
    }
  };

  const updateStock = async (id) => {
    const stock = Number(stockValues[id]);

    if (!Number.isInteger(stock) || stock < 0) {
      setMessage('Please valid stock quantity enter karo.');
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/pharmacist/medicines/${id}/stock`,
        {
          method: 'PUT',
          headers: {
            ...headers,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ stock })
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage('Medicine stock successfully updated!');
        loadMedicines();
      } else {
        setMessage(data.message || 'Stock update nahi hua.');
      }
    } catch (error) {
      setMessage('Stock update nahi hua. Backend check karo.');
    }
  };

  useEffect(() => {
    loadMedicines();
    loadOrders();
  }, []);

  return (
    <div style={{
      padding: '30px',
      fontFamily: 'Arial',
      background: '#f4f8f9',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#087f8c' }}>
        MediCare Pharmacist Dashboard
      </h1>

      <p>Welcome Pharmacist! Manage medicines and orders.</p>

      {message && <p style={{ color: '#087f8c' }}>{message}</p>}

      <h2>Available Medicines</h2>
      <button onClick={loadMedicines}>Refresh Medicines</button>

      <div style={{ overflowX: 'auto' }}>
        <table width="100%" cellPadding="10"
          style={{ background: 'white', marginTop: '15px' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Medicine</th>
              <th>Price</th>
              <th>Current Stock</th>
              <th>New Stock</th>
              <th>Expiry Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {medicines.map((medicine) => (
              <tr key={medicine.id}>
                <td>{medicine.id}</td>
                <td>{medicine.name}</td>
                <td>₹{medicine.price}</td>
                <td>{medicine.stock}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    value={stockValues[medicine.id] ?? ''}
                    onChange={(e) =>
                      setStockValues({
                        ...stockValues,
                        [medicine.id]: e.target.value
                      })
                    }
                    style={{ width: '80px', padding: '6px' }}
                  />
                </td>
                <td>{medicine.expiry_date?.slice(0, 10)}</td>
                <td>
                  <button
                    onClick={() => updateStock(medicine.id)}
                    style={{
                      background: '#087f8c',
                      color: 'white',
                      border: 'none',
                      padding: '8px 12px',
                      cursor: 'pointer',
                      borderRadius: '4px'
                    }}
                  >
                    Update Stock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ marginTop: '30px' }}>Medicine Orders</h2>
      <button onClick={loadOrders}>Refresh Orders</button>

      <div style={{ overflowX: 'auto' }}>
        <table width="100%" cellPadding="10"
          style={{ background: 'white', marginTop: '15px' }}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Patient</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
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
    </div>
  );
}

export default PharmacistDashboard;
