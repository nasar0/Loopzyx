import React, { useState, useEffect } from 'react';
import Chat from '../componentes/Chat';
import Amigos from '../componentes/Amigos';
import NavBar from '../componentes/NavBar';
import { API_URL } from '../config/config'; // Añade esto para la consulta online
import { useUser } from '../context/UserContext';

const Home = () => {
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [selectedFriendName, setSelectedFriendName] = useState('');
  const [isOnline, setIsOnline] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { currentUser } = useUser();
  const [chats, setChats] = useState([]); // para buscar el id del amigo
  const [existNotificacion, setExistNotificacion] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`${API_URL}/list`, {
          headers: {
            'Authorization': 'Bearer ' + currentUser.token,
            'Content-Type': 'application/json',
          },
        });
        if (res.ok) {
          const data = await res.json();
          // Si hay al menos 1 solicitud pendiente, activa la notificación
          setExistNotificacion(data.length > 0);
        }
      } catch (err) {
        console.error("Error al cargar notificaciones:", err);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // refresca cada 15s
    return () => clearInterval(interval);
  }, [currentUser.token]);
  
  // Consulta si el amigo está en línea cada 10 segundos (solo móvil)
  useEffect(() => {
    const fetchOnline = async () => {
      try {
        const res = await fetch(`${API_URL}/online-users`);
        if (res.ok) {
          const data = await res.json();
          setIsOnline(data.includes(selectedFriendName));
        }
      } catch (e) { }
    };
    if (selectedFriendName) fetchOnline();
    const interval = setInterval(fetchOnline, 10000);
    return () => clearInterval(interval);
  }, [selectedFriendName]);

  // Carga los chats para obtener los ids de los amigos
  const fetchChats = async () => {
    try {
      const response = await fetch(`${API_URL}/chats`, {
        headers: {
          'Authorization': 'Bearer ' + currentUser.token,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        setChats(data);
      }
    } catch (e) { }
  };

  // Función para eliminar amigo (puedes adaptarla a tu lógica real)
  const eliminarAmigo = async (nombreAmigo) => {
    // Busca el chat por nombre
    const chat = chats.find(c => c.nombre_amigo === nombreAmigo);
    console.log('Chat encontrado para eliminar:', chat, 'Usuario actual:', currentUser.id);
    if (!chat) {
      alert('No se encontró el amigo');
      return;
    }
    // Determina el id real del amigo
    let amigoId = null;
    if (chat.usuario1_id && chat.usuario1_id !== currentUser.id) amigoId = chat.usuario1_id;
    else if (chat.usuario2_id && chat.usuario2_id !== currentUser.id) amigoId = chat.usuario2_id;

    if (!amigoId) {
      alert(`No se pudo determinar el id del amigo.`);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/friends/delete`, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + currentUser.token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ usuario2_id: amigoId })
      });
      const data = await res.json();
      if (data.success) {
        alert('Amigo eliminado correctamente');
        setSelectedChatId(null);
        setSelectedFriendName('');
        // Filtra el array local para que no aparezca el amigo eliminado
        setChats(prev => prev.filter(c => c.nombre_amigo !== nombreAmigo));
      } else {
        alert('Error al eliminar amigo');
      }
    } catch (e) {
      alert('Error de red al eliminar amigo');
    }
  };

  // This useEffect is now only for fetching chats on component mount or when
  // chatId or token changes.
  useEffect(() => {
    fetchChats();
  }, [currentUser.token]);

  // selecionar un chat
  const handleSelectChat = (id, name) => {
    localStorage.setItem('selectedChatId', id);
    setSelectedChatId(id);
    setSelectedFriendName(name);
  };
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Móvil */}
      <div className="flex flex-col lg:hidden w-full h-full">
        {!selectedChatId ? (
          <div className="flex h-full">
            <div className="flex-1">
              <Amigos
                chats={chats}
                setChats={setChats}
                onSelectChat={(id, name) => {
                  handleSelectChat(id, name);
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 relative">
            {/* Header estilo chat fijo */}
            <div className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-4 border-b border-white/10 z-20" style={{ backgroundColor: "#042254" }}>
              <div className="flex items-center gap-3">
                <button
                  className="mr-2 text-[#C2E8FF] font-bold px-2 py-1 rounded hover:bg-[#315fd7]/30"
                  onClick={() => {
                    setSelectedChatId(null);
                    localStorage.removeItem('selectedChatId');
                  }}
                  title="Atrás"
                >
                  ←
                </button>
                <div className="h-8 w-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#C2E8FF]">
                  {selectedFriendName.charAt(0).toUpperCase()}
                </div>
                <div className="text-lg font-semibold leading-none text-[#C2E8FF] capitalize flex items-center gap-2">
                  {selectedFriendName}
                  <span
                    className={`ml-2 w-3 h-3 rounded-full border-2 border-white ${isOnline ? "bg-green-400" : "bg-gray-400"}`}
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
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmDelete(true);
                      }}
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
                  <p className="text-lg text-[#C2E8FF] mb-4">¿Estás seguro de que quieres eliminar a <span className="font-bold">{selectedFriendName}</span>?</p>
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
                        // Aquí iría la lógica real de eliminar amigo
                        alert(`Amigo ${selectedFriendName} eliminado`);
                      }}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            )}
            {/* El chat debe tener margen superior para no quedar debajo del header fijo */}
            <div className="h-full pt-16">
              <Chat
                key={selectedChatId}
                chatId={selectedChatId}
                friendName={selectedFriendName}
                eliminarAmigo={eliminarAmigo}
              />
            </div>
          </div>
        )}
      </div>

      {/* Escritorio: 3 columnas */}
      <div className="hidden lg:flex flex-1 h-full">

        {/* Amigos 43% */}
        <div className="w-[25rem]">
          <Amigos
            chats={chats}
            setChats={setChats}
            onSelectChat={(id, name) => {
              setSelectedChatId(id);
              setSelectedFriendName(name);
            }}
          />
        </div>

        {/* Chat 43% */}
        <div className="w-full">
          {selectedChatId ? (
            <Chat
              key={selectedChatId}
              chatId={selectedChatId}
              friendName={selectedFriendName}
              eliminarAmigo={eliminarAmigo}
            />
          ) : (
            <div className="h-full flex items-center text-[#C2E8FF]/50 bg-[#000F22] justify-center">
              Selecciona una conversación
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
