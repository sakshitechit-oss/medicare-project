
import React, { useEffect, useState } from 'react';

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [message, setMessage] = useState('');

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [notes, setNotes] = useState('');
  const [medicineId, setMedicineId] = useState('');
  const [dosage, setDosage] = useState('');
  const [duration, setDuration] = useState('');
  const [quantity, setQuantity] = useState(1);

  const token = localStorage.getItem('token');

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const loadAppointments = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/doctor/appointments',
        { headers }
      );

      const data = await response.json();

      if (data.success) {
        setAppointments(data.appointments || []);
      } else {
        setMessage(data.message || 'Appointments load nahi hue');
      }
    } catch (error) {
      setMessage('Appointments load nahi hue.');
    }
  };

  const loadMedicines = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/medicines'
      );

      const data = await response.json();

      if (data.success) {
        setMedicines(data.medicines || []);
      } else {
        setMedicines([]);
      }
    } catch (error) {
      setMessage('Medicines load nahi hui.');
    }
  };

  const createPrescription = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!selectedAppointment || !medicineId) {
      setMessage('Appointment aur medicine select karo.');
      return;
    }

    try {
      const response = await fetch(
        'http://localhost:5000/api/doctor/prescriptions',
        {
          method: 'POST',
          headers: {
            ...headers,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            appointment_id: selectedAppointment.appointment_id,
            patient_id: selectedAppointment.patient_id,
            notes,
            medicines: [
              {
                medicine_id: Number(medicineId),
                dosage,
                duration,
                quantity: Number(quantity)
              }
            ]
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage('Prescription successfully created!');
        setSelectedAppointment(null);
        setNotes('');
        setMedicineId('');
        setDosage('');
        setDuration('');
        setQuantity(1);
      } else {
        setMessage(data.message || 'Prescription create nahi hui.');
      }
    } catch (error) {
      setMessage('Server se connection nahi ho pa raha hai.');
    }
  };

  useEffect(() => {
    loadAppointments();
    loadMedicines();
  }, []);

  return (
    <div style={{
      padding: '30px',
      fontFamily: 'Arial',
      background: '#f4f8f9',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#087f8c' }}>
        MediCare Doctor Dashboard
      </h1>

      <p>Welcome Doctor! Manage your appointments here.</p>

      <h2>My Appointments</h2>

      <button onClick={loadAppointments}>
        Refresh Appointments
      </button>

      {appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table width="100%" cellPadding="12"
            style={{
              background: 'white',
              marginTop: '20px',
              borderCollapse: 'collapse'
            }}>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.appointment_id}>
                  <td>{appointment.patient_name}</td>
                  <td>{appointment.appointment_date?.slice(0, 10)}</td>
                  <td>{appointment.appointment_time}</td>
                  <td>{appointment.status}</td>
                  <td>
                    <button
                      onClick={() => setSelectedAppointment(appointment)}
                      style={{
                        background: '#087f8c',
                        color: 'white',
                        padding: '8px 12px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Create Prescription
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedAppointment && (
        <div style={{
          background: 'white',
          padding: '25px',
          marginTop: '30px',
          borderRadius: '10px',
          maxWidth: '600px'
        }}>
          <h2>Create Prescription</h2>

          <p>
            Patient: <strong>
              {selectedAppointment.patient_name}
            </strong>
          </p>

          <form onSubmit={createPrescription}>
            <label>Doctor Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter prescription notes"
              style={{
                width: '100%',
                padding: '10px',
                margin: '10px 0',
                boxSizing: 'border-box'
              }}
            />

            <label>Select Medicine</label>
            <select
              value={medicineId}
              onChange={(e) => setMedicineId(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px',
                margin: '10px 0'
              }}
            >
              <option value="">Select Medicine</option>
              {medicines.map((medicine) => (
                <option key={medicine.id} value={medicine.id}>
                  {medicine.name}
                </option>
              ))}
            </select>

            <label>Dosage</label>
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="Example: 1 tablet twice daily"
              required
              style={{
                width: '100%',
                padding: '10px',
                margin: '10px 0',
                boxSizing: 'border-box'
              }}
            />

            <label>Duration</label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Example: 5 days"
              required
              style={{
                width: '100%',
                padding: '10px',
                margin: '10px 0',
                boxSizing: 'border-box'
              }}
            />

            <label>Quantity</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px',
                margin: '10px 0',
                boxSizing: 'border-box'
              }}
            />

            <button
              type="submit"
              style={{
                background: '#087f8c',
                color: 'white',
                padding: '12px 20px',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              Save Prescription
            </button>

            <button
              type="button"
              onClick={() => setSelectedAppointment(null)}
              style={{
                padding: '12px 20px',
                marginLeft: '10px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {message && (
        <p style={{ color: '#087f8c', marginTop: '20px' }}>
          {message}
        </p>
      )}
    </div>
  );
}

export default DoctorDashboard;
