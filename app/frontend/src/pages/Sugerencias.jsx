import React, { useState, useEffect, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import { API_URL } from '../config/config';

const Sugerencias = () => {
  const { currentUser } = useUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasFetched, setHasFetched] = useState(false);

  const fetchUsers = useCallback(async () => {
    // Evitar múltiples llamadas simultáneas
    if (loading || hasFetched) return;

    // Verificar que tenemos todos los datos necesarios
    if (!currentUser?.token) {
      console.error('No hay token de usuario');
      setError('Usuario no autenticado');
      return;
    }

    if (!currentUser?.id) {
      console.error('No hay ID de usuario');
      setError('Datos de usuario incompletos');
      return;
    }

    const timezone = currentUser.zonaHoraria || currentUser.zona_horaria;
    if (!timezone) {
      console.error('No hay zona horaria:', currentUser);
      setError('Zona horaria no disponible');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      console.log('Solicitando sugerencias para:', {
        userId: currentUser.id,
        timezone: timezone
      });

      const res = await fetch(`${API_URL}/sugerenciaUser`, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + currentUser.token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: currentUser.id,
          zonaHoraria: timezone
        })
      });

      console.log('Respuesta del servidor:', res.status, res.statusText);

      if (!res.ok) {
        const errorText = await res.text();
        console.error('Error en respuesta:', errorText);
        throw new Error(errorText || 'Error al cargar los usuarios');
      }

      const data = await res.json();
      console.log('Datos recibidos:', data);
      
      // Verificar si la respuesta es un array
      if (!Array.isArray(data)) {
        console.error('La respuesta no es un array:', data);
        setError('Formato de respuesta inválido');
        return;
      }
      
      // Inicializamos la propiedad sent en false
      const formattedData = data.map(u => ({ ...u, sent: false }));
      setUsers(formattedData);
      setHasFetched(true);
    } catch (err) {
      console.error('Error completo:', err);
      setError(err.message || 'Error al cargar los usuarios');
    } finally {
      setLoading(false);
    }
  }, [currentUser, loading, hasFetched]);

  useEffect(() => {
    if (currentUser && !hasFetched && !loading) {
      fetchUsers();
    }
  }, [currentUser, hasFetched, loading, fetchUsers]);

  const getInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };
  
  const getAvatarColor = (name) => {
    const colors = ['#315fd7', '#72b5f5', '#0c1437', '#c4d6ed'];
    if (!name) return colors[2];
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return colors[sum % colors.length];
  };

  const handleSend = async (userId) => {
    if (!currentUser?.token) {
      setError('Usuario no autenticado');
      return;
    }

    setUsers(prev =>
      prev.map(user =>
        user.id === userId ? { ...user, sent: true } : user
      )
    );

    try {
      const res = await fetch(`${API_URL}/send`, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + currentUser.token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ recipientId: userId }),
      });
      
      if (!res.ok) {
        throw new Error('Error al enviar solicitud');
      }
      
      const data = await res.json();
      console.log('Solicitud enviada:', data);
    } catch (err) {
      console.error('Error al enviar solicitud:', err);
      // Revertir el estado si hay error
      setUsers(prev =>
        prev.map(user =>
          user.id === userId ? { ...user, sent: false } : user
        )
      );
      setError('Error al enviar la solicitud');
    }
  };

  // Función para recargar las sugerencias
  const reloadSuggestions = () => {
    setError('');
    setHasFetched(false);
    setUsers([]);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#000F22] text-[#C2E8FF]">
      
      <div className="flex-1 overflow-y-auto p-6 lg:ml-0">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold">Sugerencias</h1>
          <button 
            onClick={reloadSuggestions}
            disabled={loading}
            className="px-4 py-2 bg-blue-700 rounded-lg hover:bg-blue-600 disabled:bg-blue-400 transition flex items-center"
          >
            <i className="bx bx-refresh text-xl mr-2"></i>
            {loading ? 'Buscando...' : 'Actualizar'}
          </button>
        </div>

        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <span className="ml-4">Buscando sugerencias...</span>
          </div>
        )}
        
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 mb-6">
            <p className="text-red-300">{error}</p>
            <button 
              onClick={reloadSuggestions} 
              className="mt-2 px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition"
            >
              Reintentar
            </button>
          </div>
        )}

        <div className="w-full lg:max-w-xl mx-auto">
          {users.length === 0 && !loading && !error && hasFetched ? (
            <div className="text-center py-10">
              <p className="text-[#C2E8FF]/50 text-xl mb-2">No hay usuarios sugeridos</p>
              <p className="text-[#C2E8FF]/30">Intenta actualizar o revisa más tarde</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {users.map((user) => (
                <li
                  key={user.id}
                  className="flex items-center justify-between p-4 bg-[#042254] rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-blue-500/20"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg shadow"
                      style={{ backgroundColor: getAvatarColor(user.nombre) }}
                    >
                      {getInitial(user.nombre)}
                    </div>
                    <div>
                      <p className="font-semibold capitalize">{user.nombre || 'Usuario'}</p>
                      <p className="text-[#C2E8FF]/60 text-sm">{user.email || 'Sin email'}</p>
                      {user.zona_horaria && (
                        <p className="text-[#C2E8FF]/40 text-xs">Zona: {user.zona_horaria}</p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleSend(user.id)}
                    disabled={user.sent}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      user.sent
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-gradient-to-r from-[#315fd7] to-[#72b5f5] text-white hover:from-[#72b5f5] hover:to-[#315fd7] hover:scale-105'
                    }`}
                  >
                    {user.sent ? 'Solicitado' : 'Enviar'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sugerencias;