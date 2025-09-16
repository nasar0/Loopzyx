import React, { useEffect, useState, useRef } from 'react';
import { API_URL } from '../config/config';
import { useUser } from '../context/UserContext';
import { useSocket } from '../context/SocketContext'; // <-- importar contexto socket

const Chat = ({ chatId, friendName = "", eliminarAmigo }) => {
  if (!chatId) return <p className="p-4">No se proporcionó un ID de chat</p>;

  // Estado de mensajes (sin cache local)
  const [messages, setMessages] = useState([]);
  const [isOnline, setIsOnline] = useState(false);

  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const { currentUser } = useUser();
  const socket = useSocket();
  const messagesEndRef = useRef(null);
  const [userFriend, setUserFriend] = useState(friendName);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Función para marcar mensajes como leídos
  const markMessagesAsRead = async () => {
    try {
      await fetch(`${API_URL}/message/read/${chatId}`, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + currentUser.token,
          'Content-Type': 'application/json'
        }
      });
      // Actualizar el estado local para marcar los mensajes como leídos
      setMessages(prevMessages =>
        prevMessages.map(msg => ({
          ...msg,
          leido: msg.usuario_envia !== currentUser.id ? true : msg.leido
        }))
      );
    } catch (error) {
      console.error('Error al marcar mensajes como leídos:', error);
    }
  };

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/message/${chatId}`, {
          headers: {
            'Authorization': 'Bearer ' + currentUser.token,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) throw new Error('Error al cargar mensajes');

        const data = await response.json();

        const mensajesFormateados = data.map((msg) => {
          const date = msg.timestamp ? new Date(msg.timestamp) : null;

          return {
            ...msg,
            hora: date
              ? date.toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              })
              : '--:--',
            fecha: date
              ? date.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })
              : '--/--/----'
          };
        });

        setMessages(mensajesFormateados);

        // Si hay mensajes, emite el evento para marcarlos como leídos
        if (mensajesFormateados.length > 0) {
          socket.emit('mark_messages_read', {
            chatId,
            userId: currentUser.id
          });
        }

      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [chatId, currentUser.token]);

  // 2️⃣ Suscribirse a mensajes nuevos y actualizaciones de estado via Socket.IO
  useEffect(() => {
    if (!socket || !chatId) return;

    // Unirse a la sala del chat
    socket.emit('join_chat', { chatId });

    // Suscribirse a actualizaciones de estado de mensajes leídos
    const handleMessagesRead = ({ chatId: updatedChatId, userId }) => {
      if (updatedChatId === chatId) {
        setMessages(prevMessages =>
          prevMessages.map(msg => ({
            ...msg,
            // Si el mensaje fue enviado por otro usuario, márcalo como leído
            leido: msg.usuario_envia !== userId ? true : msg.leido
          }))
        );
      }
    };

    // Escuchar evento de mensajes leídos
    socket.on('messages_read', handleMessagesRead);

    // Función que se ejecuta al recibir un mensaje nuevo
    const handleNewMessage = (msg) => {
      // Ignorar mensajes que no pertenecen a este chat
      const incomingChatId = msg.chat_id ?? msg.chatId;
      if (incomingChatId !== chatId) return;
      let raw = msg.timestamp;
      if (raw && typeof raw === 'string' && !raw.endsWith('Z')) {
        raw += 'Z';
      }
      const date = msg.timestamp ? new Date(msg.timestamp) : new Date();

      const formatted = {
        ...msg,
        hora: date.toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }),
        fecha: date.toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        })
      };
      setMessages(prev => [...prev, formatted]);

      // Si el mensaje lo envió otra persona y el usuario está viendo este chat, márcalo como leído
      if (msg.usuario_envia !== currentUser.id) {
        socket.emit('mark_messages_read', { chatId, userId: currentUser.id });
      }
    };

    socket.on('new_message', handleNewMessage);

    // Cleanup al desmontar
    return () => {
      if (socket) {
        socket.off('new_message', handleNewMessage);
        socket.off('messages_read', handleMessagesRead);
        socket.emit('leave_chat', { chatId });
      }
    };
  }, [socket, chatId]);

  // 3️⃣ Auto-scroll al último mensaje
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 4️⃣ Enviar mensaje
  const handleSendMessage = (e) => {
    e?.preventDefault();

    if (!newMessage.trim()) {
      console.error('El mensaje está vacío');
      return;
    }

    if (!socket || !socket.connected) {
      console.error('Socket no está conectado');
      // Intenta reconectar el socket
      socket?.connect();
      return;
    }

    const messageData = {
      chatId,
      mensaje: newMessage,
      usuario_envia: currentUser.id
    };

    console.log('Enviando mensaje:', messageData);

    // Limpiar el input inmediatamente para mejor experiencia de usuario
    setNewMessage('');

    // Enviar el mensaje a través del socket
    socket.emit('send_message', messageData, (response) => {
      console.log('Respuesta del servidor:', response);
      if (!response?.success) {
        // Si hay un error al enviar, mostramos el mensaje de nuevo en el input
        setNewMessage(messageData.mensaje);
        console.error('Error al enviar el mensaje:', response?.error);
      }
    });
  };
  // Actualizar nombre de amigo si cambia desde props
  useEffect(() => {
    if (friendName) {
      setUserFriend(friendName);
    }
  }, [friendName]);

  useEffect(() => {
    messages.forEach(element => {
      if (element.usuario_envia !== currentUser.id) {
        setUserFriend(element.nombre)
      }
    });

  }, [messages])

  useEffect(() => {
    // Consulta si el amigo está en línea cada 10 segundos
    const fetchOnline = async () => {
      try {
        const res = await fetch(`${API_URL}/online-users`);
        if (res.ok) {
          const data = await res.json();
          setIsOnline(data.includes(userFriend));
        }
      } catch (e) {}
    };
    if (userFriend) fetchOnline();
    const interval = setInterval(fetchOnline, 10000);
    return () => clearInterval(interval);
  }, [userFriend]);

  // Función para eliminar amigo (solo muestra confirmación)
  const handleDeleteFriend = () => {
    setMenuOpen(false);
    setConfirmDelete(true);
  };

  if (loading) return <p className="p-4 bg-[#000F22]">Cargando mensajes...</p>;
  console.log(messages)
  // Show loading state while userFriend is being set
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-[#4F7CA9]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  // Ensure userFriend is defined before rendering
  const displayInitial = userFriend ? userFriend.charAt(0).toUpperCase() : '?';
  const displayName = userFriend || 'Usuario';

  return (
    <div className="flex flex-col h-full bg-[#4F7CA9]">
      {/* Lista de mensajes */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 hidden lg:flex" style={{ backgroundColor: "#042254" }}>
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#C2E8FF]">
            {displayInitial}
          </div>
          <div className="text-lg font-semibold leading-none text-[#C2E8FF] capitalize flex items-center gap-2">
            {displayName}
            <span
              className={`ml-2 w-3 h-3 rounded-full ${
                isOnline ? "bg-green-400" : "bg-gray-400"
              }`}
              title={isOnline ? "En línea" : "Offline"}
              style={{ display: "inline-block" }}
            ></span>
          </div>
        </div>
        {/* Menú de 3 puntos */}
        <div className="relative">
          <button
            className="text-[#C2E8FF] text-2xl px-2 py-1 rounded-full hover:bg-[#315fd7]/30"
            onClick={() => setMenuOpen((v) => !v)}
            title="Opciones"
          >
            &#8942;
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-[#042254] border border-[#315fd7]/30 rounded-lg shadow-lg z-30">
              <button
                className="w-full text-left px-4 py-2 text-[#C2E8FF] hover:bg-[#315fd7]/20"
                onClick={handleDeleteFriend}
              >
                Eliminar amigo
              </button>
            </div>
          )}
        </div>
      </div>
      {/* Confirmación eliminar amigo */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#042254] p-6 rounded-xl shadow-xl border border-[#315fd7]/30 text-center">
            <p className="text-lg text-[#C2E8FF] mb-4">¿Estás seguro de que quieres eliminar a <span className="font-bold">{userFriend}</span>?</p>
            <div className="flex gap-4 justify-center">
              <button
                className="px-4 py-2 rounded bg-[#315fd7] text-white font-bold hover:bg-[#72b5f5]"
                onClick={() => setConfirmDelete(false)}
              >
                Cancelar
              </button>
              <button
                className="px-4 py-2 rounded bg-red-600 text-white font-bold hover:bg-red-700"
                onClick={() => {
                  setConfirmDelete(false);
                  if (typeof eliminarAmigo === "function") {
                    eliminarAmigo(userFriend);
                  }
                }}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-gray-300">
        {messages.length === 0 ? (
          <p className="text-center text-[#C2E8FF] p-4">No hay mensajes todavía</p>
        ) : (
          messages.map((msg) => {
            const isMine = msg.usuario_envia === currentUser.id;

            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className="relative p-3 rounded-2xl max-w-xs break-words shadow-md transition-transform animate-fadeIn border"
                  style={{
                    backgroundColor: isMine ? "#C2E8FF" : "#052355",
                    color: isMine ? "#000F22" : "#C2E8FF",
                    borderColor: "rgba(255,255,255,0.15)",
                  }}
                >
                  <p>{msg.mensaje}</p>
                  {/* Fecha, hora y ticks */}
                  <div className="flex items-center gap-2 text-xs mt-1 opacity-70 justify-end">
                    <span>{msg.hora}</span>
                    <span>{msg.fecha}</span>
                    {isMine && (
                      <span>
                        {msg.leido ? (
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M7 13l3 3 7-7"
                              stroke="#052355"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M3 13l3 3 7-7"
                              stroke="#052355"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M3 13l3 3 7-7"
                              stroke="#052355"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div className="h-16 lg:h-0" ref={messagesEndRef} />
      </div>

      {/* Input de nuevo mensaje */}
      <form
        onSubmit={handleSendMessage}
        className="fixed lg:relative bottom-0 left-0 right-0 p-4 border-t border-white/10"
        style={{ backgroundColor: "#042254" }}
      >
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none placeholder-white/40"
            placeholder="Escribe un mensaje"
            style={{ color: "#C2E8FF" }}
          />
          <button
            type="submit"
            className="inline-flex items-center text-[#C2E8FF] gap-2 px-4 py-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 active:scale-[0.98] transition"
            title="Enviar"
          >
            <i class='bx bx-send'></i>
            <span className="text-sm">Enviar</span>
          </button>
        </div>
      </form>
    </div>
  );
};
export default Chat;
