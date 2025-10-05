import React from 'react';
import axios from 'axios';

function ReminderButton({ token, member }) {
  const sendReminder = async () => {
    try {
      await axios.post(`http://localhost:5001/api/reminders/${member._id}`, 
        { templateName: 'reminder_3days' }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Reminder sent to ${member.name}`);
    } catch (err) {
      console.error(err);
      alert('Failed to send reminder');
    }
  };

  return <button onClick={sendReminder}>Send Reminder</button>;
}

export default ReminderButton;
