
import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000';

function Dashboard() {
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [labBookings, setLabBookings] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  const [showDoctors, setShowDoctors] = useState(false);
  const [showMedicines, setShowMedicines] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showAppointments, setShowAppointments] = useState(false);
  const [showLabTests, setShowLabTests] = useState(false);
  const [showLabForm, setShowLabForm] = useState(false);
  const [showLabBookings, setShowLabBookings] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showMyOrders, setShowMyOrders] = useState(false);
  const [showPrescriptions, setShowPrescriptions] = useState(false);

  const [doctorId, setDoctorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');

  const [labTestId, setLabTestId] = useState('');
  const [labBookingDate, setLabBookingDate] = useState('');

  const [medicineId, setMedicineId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await fetch(`${API}/api/doctors`);
      const data = await response.json();
      setDoctors(data.doctors || []);
      setShowDoctors(true);
    } catch (error) {
      alert('Doctors load nahi ho paaye');
    }
  };

  const fetchMedicines = async () => {
    try {
      const response = await fetch(`${API}/api/medicines`);
      const data = await response.json();

      if (data.success) {
        setMedicines(data.medicines || []);
        setShowMedicines(true);
        return true;
      }

      alert(data.message || 'Medicines load nahi hui');
      return false;
    } catch (error) {
      alert('Medicines load nahi ho paayi');
      return false;
    }
  };

  const fetchLabTests = async () => {
    try {
      const response = await fetch(`${API}/api/lab-tests`);
      const data = await response.json();
      setLabTests(data.labTests || []);
      setShowLabTests(true);
    } catch (error) {
      alert('Lab tests load nahi hue');
    }
  };

  const bookAppointment = async () => {
    if (!doctorId || !appointmentDate || !appointmentTime) {
      alert('Doctor, date aur time select karo');
      return;
    }

    try {
      const response = await fetch(`${API}/api/appointments/book`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          doctor_id: doctorId,
          appointment_date: appointmentDate,
          appointment_time: appointmentTime
        })
      });

      const data = await response.json();

      if (data.success) {
        alert('Appointment booked successfully!');
        setShowAppointmentForm(false);
        fetchAppointments();
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Appointment book nahi hui');
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await fetch(`${API}/api/appointments/my`, {
        headers
      });

      const data = await response.json();

      if (data.success) {
        setAppointments(data.appointments || []);
        setShowAppointments(true);
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Appointments load nahi hui');
    }
  };

  const bookLabTest = async () => {
    if (!labTestId || !labBookingDate) {
      alert('Lab test aur date select karo');
      return;
    }

    try {
      const response = await fetch(`${API}/api/lab-bookings/book`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          lab_test_id: labTestId,
          booking_date: labBookingDate
        })
      });

      const data = await response.json();

      if (data.success) {
        alert('Lab test booked successfully!');
        setShowLabForm(false);
        fetchMyLabBookings();
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Lab booking nahi hui');
    }
  };

  const fetchMyLabBookings = async () => {
    try {
      const response = await fetch(`${API}/api/lab-bookings/my`, {
        headers
      });

      const data = await response.json();

      if (data.success) {
        setLabBookings(data.bookings || []);
        setShowLabBookings(true);
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Lab bookings load nahi hui');
    }
  };

  const openOrderForm = async () => {
    setShowOrderForm(true);
    await fetchMedicines();
  };

  const placeOrder = async () => {
    if (!medicineId || !Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      alert('Medicine aur valid quantity select karo');
      return;
    }

    try {
      const response = await fetch(`${API}/api/orders/place`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          medicine_id: Number(medicineId),
          quantity: Number(quantity)
        })
      });

      const data = await response.json();

      if (data.success) {
        alert(
          `Order successfully placed!\nOrder ID: ${data.orderId}\nTotal: ₹${data.totalAmount}`
        );
        setShowOrderForm(false);
        setMedicineId('');
        setQuantity(1);
        fetchMedicines();
        fetchMyOrders();
      } else {
        alert(data.message || 'Order place nahi hua');
      }
    } catch (error) {
      alert('Order place nahi ho paaya');
    }
  };

  const fetchMyOrders = async () => {
    try {
      const response = await fetch(`${API}/api/orders/my`, {
        headers
      });

      const data = await response.json();

      if (data.success) {
        setMyOrders(data.orders || []);
        setShowMyOrders(true);
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Orders load nahi ho paaye');
    }
  };

  // MY PRESCRIPTIONS
  const fetchMyPrescriptions = async () => {
    try {
      const response = await fetch(
        `${API}/api/patient-prescriptions/my`,
        { headers }
      );

      const data = await response.json();

      if (data.success) {
        setPrescriptions(data.prescriptions || []);
        setShowPrescriptions(true);
      } else {
        alert(data.message || 'Prescriptions load nahi hui');
      }
    } catch (error) {
      alert('Prescriptions load nahi ho paayi');
    }
  };

  const cardStyle = {
    background: 'white',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px #ddd',
    marginBottom: '20px'
  };

  const buttonStyle = {
    background: '#087f8c',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '5px',
    cursor: 'pointer',
    margin: '5px'
  };

  const inputStyle = {
    padding: '10px',
    margin: '8px 0',
    width: '100%',
    maxWidth: '350px',
    display: 'block',
    border: '1px solid #ccc',
    borderRadius: '5px'
  };

  return (
    <div style={{
      padding: '30px',
      fontFamily: 'Arial',
      background: '#f4f8f9',
      minHeight: '100vh'
    }}>

      <h1 style={{ color: '#087f8c' }}>
        MediCare Patient Dashboard
      </h1>

      <p>Welcome to MediCare! Manage your healthcare here.</p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '20px'
      }}>

        <div style={cardStyle}>
          <h2>🩺 Find Doctors</h2>
          <p>Search and explore doctors.</p>
          <button style={buttonStyle} onClick={fetchDoctors}>
            Find Doctors
          </button>
        </div>

        <div style={cardStyle}>
          <h2>📅 Appointments</h2>
          <p>Manage your appointments.</p>
          <button
            style={buttonStyle}
            onClick={() => setShowAppointmentForm(!showAppointmentForm)}
          >
            Book Appointment
          </button>
          <button style={buttonStyle} onClick={fetchAppointments}>
            My Appointments
          </button>
        </div>

        <div style={cardStyle}>
          <h2>💊 Medicines</h2>
          <p>Explore and order medicines.</p>
          <button style={buttonStyle} onClick={fetchMedicines}>
            View Medicines
          </button>
          <button style={buttonStyle} onClick={openOrderForm}>
            Order Medicine
          </button>
        </div>

        <div style={cardStyle}>
          <h2>🧪 Lab Tests</h2>
          <p>Explore and book laboratory tests.</p>
          <button style={buttonStyle} onClick={fetchLabTests}>
            View Lab Tests
          </button>
          <button
            style={buttonStyle}
            onClick={() => {
              fetchLabTests();
              setShowLabForm(true);
            }}
          >
            Book Lab Test
          </button>
          <button style={buttonStyle} onClick={fetchMyLabBookings}>
            My Lab Bookings
          </button>
        </div>

        <div style={cardStyle}>
          <h2>📦 My Orders</h2>
          <p>View your medicine orders.</p>
          <button style={buttonStyle} onClick={fetchMyOrders}>
            View My Orders
          </button>
        </div>

        <div style={cardStyle}>
          <h2>📋 My Prescriptions</h2>
          <p>View medicines prescribed by your doctor.</p>
          <button style={buttonStyle} onClick={fetchMyPrescriptions}>
            View My Prescriptions
          </button>
        </div>

      </div>

      {showDoctors && (
        <div style={cardStyle}>
          <h2>Available Doctors</h2>
          {doctors.length === 0 ? (
            <p>No doctors available.</p>
          ) : doctors.map(doctor => (
            <div key={doctor.id} style={{ borderBottom: '1px solid #ddd', padding: '10px' }}>
              <h3>👨‍⚕️ {doctor.name}</h3>
              <p>Specialization: {doctor.specialization}</p>
              <p>Qualification: {doctor.qualification}</p>
              <p>Experience: {doctor.experience} years</p>
              <p>Consultation Fee: ₹{doctor.consultation_fee}</p>
            </div>
          ))}
        </div>
      )}

      {showAppointmentForm && (
        <div style={cardStyle}>
          <h2>Book Appointment</h2>

          <select
            style={inputStyle}
            value={doctorId}
            onChange={e => setDoctorId(e.target.value)}
          >
            <option value="">Select Doctor</option>
            {doctors.map(doctor => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} - {doctor.specialization}
              </option>
            ))}
          </select>

          <input
            style={inputStyle}
            type="date"
            value={appointmentDate}
            onChange={e => setAppointmentDate(e.target.value)}
          />

          <input
            style={inputStyle}
            type="time"
            value={appointmentTime}
            onChange={e => setAppointmentTime(e.target.value)}
          />

          <button style={buttonStyle} onClick={bookAppointment}>
            Confirm Appointment
          </button>
        </div>
      )}

      {showAppointments && (
        <div style={cardStyle}>
          <h2>My Appointments</h2>

          {appointments.length === 0 ? (
            <p>No appointments found.</p>
          ) : appointments.map((appointment, index) => (
            <div key={index} style={{ borderBottom: '1px solid #ddd', padding: '10px' }}>
              <h3>Dr. {appointment.doctor_name}</h3>
              <p>Specialization: {appointment.specialization}</p>
              <p>Date: {String(appointment.appointment_date).slice(0, 10)}</p>
              <p>Time: {appointment.appointment_time}</p>
              <p>Status: {appointment.status}</p>
            </div>
          ))}
        </div>
      )}

      {showMedicines && (
        <div style={cardStyle}>
          <h2>Available Medicines</h2>

          {medicines.length === 0 ? (
            <p>No medicines available.</p>
          ) : medicines.map(medicine => (
            <div key={medicine.id} style={{ borderBottom: '1px solid #ddd', padding: '10px' }}>
              <h3>💊 {medicine.name}</h3>
              <p>Price: ₹{medicine.price}</p>
              <p>Available Stock: {medicine.stock}</p>
              <p>Expiry Date: {String(medicine.expiry_date).slice(0, 10)}</p>
            </div>
          ))}
        </div>
      )}

      {showOrderForm && (
        <div style={cardStyle}>
          <h2>Order Medicine</h2>

          <select
            style={inputStyle}
            value={medicineId}
            onChange={e => setMedicineId(e.target.value)}
          >
            <option value="">Select Medicine</option>
            {medicines.map(medicine => (
              <option
                key={medicine.id}
                value={medicine.id}
                disabled={medicine.stock <= 0}
              >
                {medicine.name} - ₹{medicine.price} (Stock: {medicine.stock})
              </option>
            ))}
          </select>

          <input
            style={inputStyle}
            type="number"
            min="1"
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
            placeholder="Enter Quantity"
          />

          <button style={buttonStyle} onClick={placeOrder}>
            Confirm Order
          </button>
        </div>
      )}

      {showMyOrders && (
        <div style={cardStyle}>
          <h2>📦 My Orders</h2>

          {myOrders.length === 0 ? (
            <p>Abhi koi order nahi hai.</p>
          ) : myOrders.map((order, index) => (
            <div key={index} style={{ borderBottom: '1px solid #ddd', padding: '10px' }}>
              <h3>Order #{order.order_id}</h3>
              <p>Medicine: {order.medicine_name}</p>
              <p>Quantity: {order.quantity}</p>
              <p>Price: ₹{order.price}</p>
              <p>Total Amount: ₹{order.total_amount}</p>
              <p>Status: {order.status}</p>
            </div>
          ))}
        </div>
      )}

      {showLabTests && (
        <div style={cardStyle}>
          <h2>Available Lab Tests</h2>

          {labTests.length === 0 ? (
            <p>No lab tests available.</p>
          ) : labTests.map(test => (
            <div key={test.id} style={{ borderBottom: '1px solid #ddd', padding: '10px' }}>
              <h3>🧪 {test.test_name}</h3>
              <p>Price: ₹{test.price}</p>
            </div>
          ))}
        </div>
      )}

      {showLabForm && (
        <div style={cardStyle}>
          <h2>Book Lab Test</h2>

          <select
            style={inputStyle}
            value={labTestId}
            onChange={e => setLabTestId(e.target.value)}
          >
            <option value="">Select Lab Test</option>
            {labTests.map(test => (
              <option key={test.id} value={test.id}>
                {test.test_name} - ₹{test.price}
              </option>
            ))}
          </select>

          <input
            style={inputStyle}
            type="date"
            value={labBookingDate}
            onChange={e => setLabBookingDate(e.target.value)}
          />

          <button style={buttonStyle} onClick={bookLabTest}>
            Confirm Lab Booking
          </button>
        </div>
      )}

      {showLabBookings && (
        <div style={cardStyle}>
          <h2>My Lab Bookings</h2>

          {labBookings.length === 0 ? (
            <p>No lab bookings found.</p>
          ) : labBookings.map((booking, index) => (
            <div key={index} style={{ borderBottom: '1px solid #ddd', padding: '10px' }}>
              <h3>{booking.test_name}</h3>
              <p>Price: ₹{booking.price}</p>
              <p>Date: {String(booking.booking_date).slice(0, 10)}</p>
              <p>Status: {booking.status}</p>
            </div>
          ))}
        </div>
      )}

      {showPrescriptions && (
        <div style={cardStyle}>
          <h2>📋 My Prescriptions</h2>

          {prescriptions.length === 0 ? (
            <p>Abhi koi prescription nahi hai.</p>
          ) : prescriptions.map((prescription, index) => (
            <div
              key={`${prescription.prescription_id}-${index}`}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '12px'
              }}
            >
              <h3>Prescription #{prescription.prescription_id}</h3>
              <p>Doctor: {prescription.doctor_name}</p>
              <p>Medicine: {prescription.medicine_name}</p>
              <p>Dosage: {prescription.dosage}</p>
              <p>Duration: {prescription.duration}</p>
              <p>Quantity: {prescription.quantity}</p>
              <p>Notes: {prescription.notes || 'No notes'}</p>
              <p>
                Date: {prescription.created_at
                  ? String(prescription.created_at).slice(0, 10)
                  : 'Not available'}
              </p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default Dashboard;
