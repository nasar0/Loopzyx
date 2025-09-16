const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const { createMessage } = require('./models/mensaje');
const pool = require('./config/db'); // Importa el pool para consultar el nombre

const app = express();
app.use(cors());
app.use(express.json());

// Rutas
app.use('/', authRoutes);

const PORT = process.env.PORT || 5000;

// --- SOCKET.IO ---
const server = require('http').createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Registro de usuarios conectados
const onlineUsers = new Set();

// Middleware para autenticación de socket
io.use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    socket.userId = socket.handshake.auth.userId;
    try {
      // Espera la consulta del nombre antes de continuar
      const res = await pool.query('SELECT nombre FROM usuarios WHERE id = $1', [socket.userId]);
      socket.userName = res.rows[0]?.nombre;
      next();
    } catch (e) {
      console.error('Error obteniendo nombre de usuario:', e);
      socket.userName = undefined;
      next();
    }
  } else {
    next(new Error('No autenticado'));
  }
});

// Importar el modelo de mensajes
const { marcarComoLeido } = require('./models/mensaje');

// Eventos de conexión
io.on('connection', (socket) => {
  // Solo añade si existe el nombre
  if (socket.userName) {
    onlineUsers.add(socket.userName);
    console.log('Usuario conectado:', socket.userName);
  } else {
    console.log('Usuario conectado sin nombre:', socket.userId);
  }

  // Unirse a una sala de chat
  socket.on('join_chat', async ({ chatId }) => {
    socket.join(`chat_${chatId}`);
    console.log(`Usuario ${socket.userId} se unió al chat ${chatId}`);

    try {
      // Marcar mensajes como leídos para este usuario en el chat
      await marcarComoLeido(chatId, socket.userId);
      // Notificar a todos en la sala que los mensajes fueron leídos
      io.to(`chat_${chatId}`).emit('messages_read', { chatId, userId: socket.userId });
    } catch (error) {
      console.error('Error al marcar mensajes como leídos al unirse:', error);
    }
  });
  
  // Manejar el evento de marcar mensajes como leídos
  socket.on('mark_messages_read', async ({ chatId, userId }) => {
    try {
      // Actualizar en la base de datos
      await marcarComoLeido(chatId, userId);
      
      // Notificar a todos en la sala del chat
      io.to(`chat_${chatId}`).emit('messages_read', { 
        chatId, 
        userId 
      });
      
      console.log(`Mensajes del chat ${chatId} marcados como leídos por el usuario ${userId}`);
    } catch (error) {
      console.error('Error al marcar mensajes como leídos:', error);
    }
  });

  // Salir de la sala
  socket.on('leave_chat', ({ chatId }) => {
    socket.leave(`chat_${chatId}`);
    console.log(`Usuario ${socket.userId} salió del chat ${chatId}`);
  });

  // Manejar envío de mensajes
  socket.on('send_message', async (messageData, callback) => {
    try {
      console.log('Mensaje recibido:', messageData);
      
      // Crear el mensaje en la base de datos
      const newMessage = await createMessage(
        messageData.chatId,
        messageData.usuario_envia,
        messageData.mensaje
      );

      // Emitir el mensaje a todos en la sala del chat
      io.to(`chat_${messageData.chatId}`).emit('new_message', newMessage);
      
      // Confirmar al remitente que el mensaje se envió correctamente
      if (typeof callback === 'function') {
        callback({ success: true, message: newMessage });
      }
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      if (typeof callback === 'function') {
        callback({ success: false, error: 'Error al enviar el mensaje' });
      }
    }
  });

  socket.on('disconnect', () => {
    if (socket.userName) {
      onlineUsers.delete(socket.userName);
      console.log('Usuario desconectado:', socket.userName);
    }
  });
});

// Nueva ruta para consultar usuarios en línea
app.get('/online-users', (req, res) => {
  res.json(Array.from(onlineUsers));
});

server.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);  
  console.log(`Socket.IO escuchando en ws://localhost:${PORT}`);
});