import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography } from '@mui/material';
import axios from 'axios';

export default function Dashboard() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('http://localhost:5001/api/members', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setMembers(res.data));
  }, []);

  const total = members.length;
  const active = members.filter(m => new Date(m.endDate) > new Date()).length;
  const overdue = members.filter(m => new Date(m.endDate) <= new Date()).length;
  const revenue = members.reduce((sum, m) => sum + (m.monthlyAmount || 0), 0);

  const stats = [
    { label: 'Total Members', value: total, color: '#3f51b5' },
    { label: 'Active Members', value: active, color: '#4caf50' },
    { label: 'Overdue Payments', value: overdue, color: '#f44336' },
    { label: 'Monthly Revenue', value: `$${revenue}`, color: '#ff9800' }
  ];

  return (
    <Grid container spacing={3}>
      {stats.map(({ label, value, color }) => (
        <Grid item xs={12} sm={6} md={3} key={label}>
          <Paper elevation={4} sx={{ p: 3, textAlign: 'center', bgcolor: color, color: 'white', borderRadius: 2 }}>
            <Typography variant="h5">{label}</Typography>
            <Typography variant="h3" sx={{ mt: 1 }}>{value}</Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}
