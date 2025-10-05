import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AddMember from './AddMember';
import UpdateMember from './updatemember';
import ReminderButton from './ReminderButton';

function MemberList({ token }) {
  const [members, setMembers] = useState([]);
  const [editingMember, setEditingMember] = useState(null);

  const fetchMembers = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/members', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMembers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5001/api/members/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMembers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h1>Gym Members</h1>
      <AddMember token={token} onSuccess={fetchMembers} />
      {editingMember && <UpdateMember token={token} member={editingMember} onSuccess={() => { setEditingMember(null); fetchMembers(); }} />}
      <ul>
        {members.map(member => (
          <li key={member._id}>
            {member.name} - {member.phone} 
            <button onClick={() => setEditingMember(member)}>Edit</button>
            <button onClick={() => handleDelete(member._id)}>Delete</button>
            <ReminderButton token={token} member={member} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MemberList;
