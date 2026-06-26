import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Tabs, Tab, Card, CardContent, Chip, CircularProgress } from '@mui/material';

const log = (stack, level, pkg, message) => {
  console.log(`[${level.toUpperCase()}] [${stack}] [${pkg}] ${message}`);
};

function App() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    log('frontend', 'info', 'App', 'Fetching notifications');
    fetch('http://4.224.186.213/evaluation-service/notifications', {
      headers: { 'Authorization': 'Bearer xxkJnk' }
    })
      .then(res => res.json())
      .then(data => {
        log('frontend', 'info', 'App', 'Data received: ' + JSON.stringify(data).slice(0,100));
        const list = Array.isArray(data) ? data : Array.isArray(data.notifications) ? data.notifications : Array.isArray(data.data) ? data.data : [];
        setNotifications(list);
        setLoading(false);
      })
      .catch(err => {
        log('frontend', 'error', 'App', 'Failed: ' + err.message);
        setLoading(false);
      });
  }, []);

  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.type === filter);
  const priority = [...notifications].sort((a, b) => {
    const w = { Placement: 3, Result: 2, Event: 1 };
    return (w[b.type] || 0) - (w[a.type] || 0);
  }).slice(0, 10);

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Campus Notifications</Typography>
      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="All Notifications" />
        <Tab label="Priority Inbox" />
      </Tabs>
      {loading ? <CircularProgress /> : (
        <>
          {tab === 0 && (
            <Box>
              {['all', 'Event', 'Result', 'Placement'].map(t => (
                <Chip key={t} label={t} onClick={() => setFilter(t)} sx={{ mr: 1, mb: 2 }} color={filter === t ? 'primary' : 'default'} />
              ))}
              {filtered.length === 0 ? <Typography>No notifications found</Typography> : filtered.map((n, i) => (
                <Card key={i} sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6">{n.title}</Typography>
                    <Typography>{n.message}</Typography>
                    <Chip label={n.type} size="small" sx={{ mt: 1 }} />
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
          {tab === 1 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>Top 10 Priority Notifications</Typography>
              {priority.map((n, i) => (
                <Card key={i} sx={{ mb: 2, borderLeft: '4px solid #1976d2' }}>
                  <CardContent>
                    <Typography variant="h6">{n.title}</Typography>
                    <Typography>{n.message}</Typography>
                    <Chip label={n.type} size="small" sx={{ mt: 1 }} />
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </>
      )}
    </Container>
  );
}

export default App;
