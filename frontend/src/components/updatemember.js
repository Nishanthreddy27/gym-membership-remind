import React, { useState } from 'react';
import axios from 'axios';

function UpdateMember({ token, member, onSuccess }) {
  const [name, setName] = useState(member.name);
  const [phone, setPhone] = useState(member.phone);
  const [startDate, setStartDate] = useState(member.startDate.slice(0,10));
  const [endDate, setEndDate] = useState(member.endDate.slice(0,10));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5001/api/members/${member._id}`, 
        { name, phone, startDate, endDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Update Member</h3>
      <input value={name} onChange={e => setName(e.target.value)} />
      <input value={phone} onChange={e => setPhone(e.target.value)} />
      <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
      <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
      <button type="submit">Update</button>
    </form>
  );
}

export default UpdateMember;
