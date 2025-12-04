
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, { cors: { origin: '*' } });

app.use(express.static('public'));

io.on('connection', (socket) => {
  console.log('connected', socket.id);
  socket.on('joinRoom', (data)=>{
    socket.data.name = data.name || 'Guest';
    socket.emit('chatMessage', { name: 'System', text: 'أهلا '+socket.data.name });
  });

  socket.on('addDecoration', (dec)=>{
    socket.broadcast.emit('addDecoration', dec);
  });

  socket.on('clearDecorations', ()=>{
    io.emit('clearDecorations');
  });

  socket.on('chatMessage', (msg)=>{
    io.emit('chatMessage', msg);
  });

  socket.on('pointsUpdate', (p)=>{
    io.emit('pointsUpdate', p);
  });

  socket.on('timerEnded', ()=>{
    io.emit('chatMessage', { name: 'System', text: 'الوقت انتهى!' });
  });

  socket.on('disconnect', ()=> console.log('disconnect', socket.id));
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, ()=> console.log('Server running on port', PORT));
