import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { API_URL } from '../config/config';
import NavBar from '../componentes/NavBar';

const Notificacions = () => {
  const { currentUser } = useUser();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/list`, {
          headers: {
            'Authorization': 'Bearer ' + currentUser.token,
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) throw new Error('Error al cargar las notificaciones');

        const data = await res.json();
        const formattedData = data.map((notif) => {
          if (!notif.timestamp) return { ...notif, timestamp: '--:--' };
          const date = new Date(notif.timestamp);
          return {
            ...notif,
            timestamp: date.toLocaleString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };
        });

        setNotifications(formattedData);
      } catch (err) {
        setError('Error al cargar las notificaciones');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [currentUser.token]);

  const handleAccept = async (solicitud_id) => {
    try {
      await fetch(`${API_URL}/respond`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ requestId: solicitud_id, aceptada: true }),
      });
      setNotifications((prev) =>
        prev.filter((notif) => notif.solicitud_id !== solicitud_id)
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (solicitud_id) => {
    try {
      await fetch(`${API_URL}/respond`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ requestId: solicitud_id, aceptada: false }),
      });
      setNotifications((prev) =>
        prev.filter((notif) => notif.solicitud_id !== solicitud_id)
      );
    } catch (err) {
      console.error(err);
    }
  };

  const getInitial = (name) => name.charAt(0).toUpperCase();
  const getAvatarColor = (name) => {
    const colors = ['#315fd7', '#72b5f5', '#0c1437', ];
    if (!name) return colors[2]; // azul oscuro por defecto
    let sum = 0;
    for (let i = 0; i < name.length; i++) {
      sum += name.charCodeAt(i);
    }
    return colors[sum % colors.length];
  };



  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#000F22] text-[#C2E8FF]">
      {/* NavBar */}

      {/* Contenido */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <h1 className="text-4xl font-bold mb-6">Solicitudes de amistad</h1>

        {loading && <p className="text-[#C2E8FF]/70">Cargando...</p>}
        {error && <p className="text-red-500">{error}</p>}

        <div className="w-full lg:max-w-xl mx-auto">
          {notifications.length === 0 && !loading ? (
            <p className="text-[#C2E8FF]/50 text-center py-6">No hay solicitudes</p>
          ) : (
            <ul className="space-y-4">
              {notifications.map((notif) => (
                <li
                  key={notif.solicitud_id}
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-[#4F7CA9] rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg shadow"
                      style={{ backgroundColor: getAvatarColor(notif.nombre_usuario_solicita) }}
                    >
                      {getInitial(notif.nombre_usuario_solicita)}
                    </div>
                    <div>
                      <p className="font-semibold capitalize">{notif.nombre_usuario_solicita}</p>
                      <p className="text-[#C2E8FF]/60 text-sm">{notif.timestamp}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2 flex-wrap">
                    <button
                      onClick={() => handleAccept(notif.solicitud_id)}
                      className="flex items-center space-x-1 px-4 py-2 bg-[#042659] text-white rounded-lg hover:bg-[#0a356a] transition-colors mb-2 sm:mb-0"
                    >
                      <i className="bx bx-check"></i>
                      <span>Confirmar</span>
                    </button>
                    <button
                      onClick={() => handleReject(notif.solicitud_id)}
                      className="flex items-center space-x-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      <i className="bx bx-x"></i>
                      <span>Rechazar</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notificacions;
