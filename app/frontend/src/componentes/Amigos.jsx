import React, { useEffect, useState } from 'react';
import { API_URL } from '../config/config';
import { useUser } from '../context/UserContext';

const Amigos = ({ chats, setChats, onSelectChat }) => {
  const [filteredChats, setFilteredChats] = useState(chats);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { currentUser } = useUser();
  
  useEffect(() => {
    setFilteredChats(chats);
  }, [chats]);
  useEffect(() => {
    const fetchChat = async () => {
      try {
        const response = await fetch(`${API_URL}/chats`, {
          headers: {
            'Authorization': 'Bearer ' + currentUser.token,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) throw new Error('Error al cargar los chats');

        const data = await response.json();

        const chatsFormateados = data.map(chat => {
          const date = new Date(chat.mensaje_timestamp);
          return {
            ...chat,
            hora: date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
            usuario1_id: chat.usuario1_id, // <-- asegúrate que estos campos llegan del backend
            usuario2_id: chat.usuario2_id
          };
        });

        setChats(chatsFormateados);
        setFilteredChats(chatsFormateados);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChat();
  }, []);

  // Consultar usuarios online cada 10 segundos
  useEffect(() => {
    const fetchOnline = async () => {
      try {
        const res = await fetch(`${API_URL}/online-users`);
        if (res.ok) {
          const data = await res.json();
          setOnlineUsers(data);
        }
      } catch (e) {}
    };
    fetchOnline();
    const interval = setInterval(fetchOnline, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    setFilteredChats(
      term === ''
        ? chats
        : chats.filter(chat => chat.nombre_amigo.toLowerCase().includes(term))
    );
  };

  const obtenerInicial = (nombre) => nombre.charAt(0).toUpperCase();

  const generarColor = (nombre) => {
    const colors = ['#315fd7', '#72b5f5', '#0c1437', ];
    if (!name) return colors[2]; // azul oscuro por defecto
    let sum = 0;
    for (let i = 0; i < name.length; i++) {
      sum += name.charCodeAt(i);
    }
    return colors[sum % colors.length];
  };

  const ultimoMensaje = (mensaje) => {
    if (!mensaje) return '';
    return mensaje.length > 20 ? mensaje.slice(0, 20) + '...' : mensaje;
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#000F22]">
        <p className="text-[#C2E8FF]">Loading Chats...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#042254] border-r-[1px] border-[#c2e8ff]/20 flex flex-col">
      {/* Header con buscador */}
      <div className="sticky top-0 z-10 bg-[#042254] p-4 shadow-md shadow-white/5">
        <h2 className="text-xl font-bold text-[#c2e8ff] mb-3">Chats</h2>
        <div className="relative w-full">
          {/* Combina los estilos del segundo div */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
            {/* Este es tu SVG original, con las clases corregidas para funcionar dentro del nuevo div */}
            <svg
              className="w-5 h-5 text-[#72b5f5]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>

            {/* Este es tu input original, con las clases corregidas para que coincidan con los estilos del segundo input */}
            <input
              type="text"
              placeholder="Buscar conversación..."
              value={searchTerm}
              onChange={handleSearch}
              className="bg-transparent outline-none placeholder-white/40 text-sm w-full"
              style={{ color: "#C2E8FF" }}
            />
          </div>
        </div>
      </div>

      {/* Lista de chats */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
        {filteredChats.length === 0 ? (
          <div className="text-center py-8 text-[#c2e8ff]/50">
            {searchTerm ? 'No se encontraron chats' : 'No tienes chats'}
          </div>
        ) : (
          filteredChats.map((chat, index) => (
            <div
              key={index}
              onClick={() => onSelectChat(chat.chat_id, chat.nombre_amigo)}
              className="flex items-center p-4 cursor-pointer hover:bg-white/10 border-b border-[#c2e8ff]/20 transition-transform transition-colors duration-300 ease-in-out"
            >
              {/* Avatar */}
              <div
                className="flex-shrink-0 w-12 h-12 rounded-full flex items-center border border-[#c2e8ff]/20 justify-center text-[#c2e8ff] font-bold text-lg mr-4 shadow-sm relative"
                style={{ backgroundColor: generarColor(chat.nombre_amigo) }}
              >
                {obtenerInicial(chat.nombre_amigo)}
                {/* Indicador de estado online */}
                {onlineUsers.includes(chat.nombre_amigo) && (
                  <span className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-green-400"></span>
                )}
              </div>

              {/* Contenido */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-[#7291B9] capitalize font-semibold truncate">
                    {chat.nombre_amigo}
                  </h3>
                  <span className="text-xs text-[#7291B9]">{chat.hora}</span>
                </div>
                <p className="text-sm text-[#7291B9] truncate">
                  {ultimoMensaje(chat.ultimo_mensaje)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Amigos;
