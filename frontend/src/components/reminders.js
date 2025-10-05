import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Reminders() {
  const [members, setMembers] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    axios.get('http://localhost:5000/api/members', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setMembers(res.data));
  }, []);

  async function sendReminder(id) {
    try {
      await axios.post(`http://localhost:5000/api/reminders/${id}`, { templateName: 'reminder_manual' },
        { headers: { Authorization: `Bearer ${token}` } });
      alert('Reminder sent successfully');
    } catch (err) {
      alert('Error sending reminder');
    }
  }

  return (
    <div style={{ maxWidth: '700px', margin: '20px auto' }}>
      <h2>Send Manual Reminders</h2>
      <table>
        <thead>
          <tr><th>Name</th><th>Phone</th><th>Action</th></tr>
        </thead>
        <tbody>
          {members.map(m => (
            <tr key={m._id}>
              <td>{m.name}</td>
              <td>{m.phone}</td>
              <td><button onClick={() => sendReminder(m._id)}>Send Reminder</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
