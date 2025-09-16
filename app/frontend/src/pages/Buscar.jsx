import React, { useState } from 'react';
import { API_URL } from '../config/config';
import { useUser } from '../context/UserContext';
import NavBar from '../componentes/NavBar';

const Buscar = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useUser();

  const handleChange = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (term.length > 1) {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/search?searchTerm=${term}`, {
          headers: {
            'Authorization': 'Bearer ' + currentUser.token,
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const users = await response.json();
          const usersWithSent = users.map(u => ({ ...u, sent: false }));
          setResults(usersWithSent);
        } else {
          setResults([]);
        }
      } catch (error) {
        setResults([]);
      }
      setLoading(false);
    } else {
      setResults([]);
    }
  };


  const obtenerInicial = (nombre) => nombre.charAt(0).toUpperCase();

  const generarColor = (nombre) => {
    const colors = ['#315fd7', '#72b5f5', '#0c1437', '#c4d6ed'];
    if (!nombre) return colors[2]; // azul oscuro por defecto
    let sum = 0;
    for (let i = 0; i < nombre.length; i++) {
      sum += nombre.charCodeAt(i);
    }
    return colors[sum % colors.length];
  };

  const handleSend = (userId) => {
    setResults(prev =>
      prev.map(user =>
        user.id === userId ? { ...user, sent: true } : user
      )
    );

    fetch(`${API_URL}/send`, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + currentUser.token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ recipientId: userId }),
    })
      .then(response => response.json())
      .then(data => console.log('Solicitud enviada:', data))
      .catch(error => console.error('Error al enviar solicitud:', error));
  };


  return (
    <div className="flex h-screen bg-[#000F22] text-[#C2E8FF]">

      {/* Contenido principal */}
      <div className="flex-1 p-6">
        <div className="w-full max-w-md mx-auto">
          <div className="relative mb-4">
            <i className="bx bx-search absolute left-3 top-1/2 transform -translate-y-1/2 text-[#C2E8FF]/60 text-xl"></i>
            <input
              type="text"
              value={searchTerm}
              onChange={handleChange}
              placeholder="Buscar usuario..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#C2E8FF] focus:outline-none focus:ring-2 focus:ring-[#315fd7] shadow-md placeholder-[#C2E8FF]/60 bg-[#042254] text-[#C2E8FF] transition"
            />
          </div>

          {loading && <p className="text-[#C2E8FF]/70 mt-2 text-sm italic">Buscando...</p>}

          {results.length > 0 ? (
            <ul className="mt-2 max-h-64 overflow-y-auto border border-[#C2E8FF]/20 rounded-2xl shadow-md bg-[#4F7CA9]">
              {results.map(user => (
                <li
                  key={user.id}
                  className="px-4 py-3 flex items-center justify-between rounded-lg mb-1 hover:bg-[#5482B3]/20 transition"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow"
                      style={{ backgroundColor: generarColor(user.nombre), color: '#C2E8FF' }}
                    >
                      {obtenerInicial(user.nombre)}
                    </div>
                    <span className="font-medium">{user.nombre}</span>
                  </div>

                  <button
                    onClick={() => handleSend(user.id)}
                    disabled={user.solicitado || user.sent}
                    className={`px-3 py-1 rounded-full text-sm font-semibold transition ${
                      user.solicitado || user.sent 
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-gradient-to-r from-[#315fd7] to-[#72b5f5] text-white hover:from-[#72b5f5] hover:to-[#315fd7] hover:scale-105'
                    }`}
                  >
                    {user.solicitado || user.sent ? 'Solicitado' : 'Enviar'}
                  </button>

                </li>
              ))}
            </ul>
          ) : (
            searchTerm.length > 1 && !loading && (
              <p className="text-[#C2E8FF]/70 mt-2 text-sm italic">No se encontraron usuarios</p>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default Buscar;
