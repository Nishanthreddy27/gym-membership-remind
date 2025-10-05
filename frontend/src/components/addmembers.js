import React, { useState } from 'react';
import axios from 'axios';

function AddMember({ token, onSuccess }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5001/api/members', 
        { name, phone, startDate, endDate }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setName(''); setPhone(''); setStartDate(''); setEndDate('');
      onSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add Member</h3>
      <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
      <input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} required />
      <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
      <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
      <button type="submit">Add</button>
    </form>
  );
}

export default AddMember;
