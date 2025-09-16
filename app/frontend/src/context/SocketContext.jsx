import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useUser } from './UserContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { currentUser } = useUser();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (currentUser?.token && currentUser?.id) {
      console.log('Inicializando socket...');
      const newSocket = io('http://localhost:5000', {
        auth: {
          token: currentUser.token,
          userId: currentUser.id
        },
        withCredentials: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      });

      // Manejar eventos de conexión
      newSocket.on('connect', () => {
        console.log('Socket conectado con ID:', newSocket.id);
      });

      newSocket.on('disconnect', (reason) => {
        console.log('Socket desconectado:', reason);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Error de conexión del socket:', error);
      });

      setSocket(newSocket);

      return () => {
        console.log('Desconectando socket...');
        newSocket.disconnect();
      };
    }
  }, [currentUser?.token, currentUser?.id]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};