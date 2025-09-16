import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_URL } from '../config/config';

const NavBar = ({ existNotificacion = false }) => {
  const { logout, currentUser, setCurrentUser } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(() => {
    const saved = localStorage.getItem('sidebarOpen');
    return saved === null ? true : JSON.parse(saved);
  });

  const buttons = [
    { icon: 'bx-home', label: 'Home', path: '/home' },
    { icon: 'bx-search', label: 'Buscar', path: '/search' },
    { icon: 'bx-bell', label: 'Notificaciones', path: '/notifications', existNotificacion },
    { icon: 'bx-cog', label: 'Configuración', path: '/config' },
    { icon: 'bx-user', label: 'Sugerencias', path: '/sugerencias' },
  ];

  // --- Tutorial ---
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);
  const tutorialTexts = [
    '🏠 Home: Aquí ves todos tus chats activos.',
    '🔍 Buscar: Encuentra amigos y contactos por nombre.',
    '🔔 Notificaciones: Recibe las solicitudes de amistad.',
    '⚙️ Configuración: Ajusta tus preferencias.',
    '👤 Sugerencias: Muestra amigos de tu zona horaria.',
  ];

  useEffect(() => {
    localStorage.setItem('sidebarOpen', JSON.stringify(isOpen));
  }, [isOpen]);

  // Mostrar tutorial solo si no se ha visto
  useEffect(() => {
    const fetchTutorial = async () => {
      try {
        const response = await fetch(`${API_URL}/tutorialUser`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' , 'Authorization': `Bearer ${currentUser.token}`},
        });
        const data = await response.json();
        setCurrentUser({ ...currentUser, tutorial: data.tutorial });
      } catch (error) {
        console.error('Error al obtener el tutorial', error);
      }
    };
    fetchTutorial();
    if (!currentUser) return;
    if (!currentUser.tutorial) {
      setShowTutorial(true);
    }
  }, [currentUser]);

  const finalizarTutorial = async () => {
    setShowTutorial(false);

    try {
      await fetch(`${API_URL}/tutorial`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' , 'Authorization': `Bearer ${currentUser.token}`},
      });
      // Crear una nueva referencia para forzar la actualización
      setCurrentUser({ ...currentUser, tutorial: true });
    } catch (err) {
      console.error('Error al marcar tutorial como visto', err);
    }
  };

  const siguienteTutorial = () => {
    if (tutorialStep < tutorialTexts.length - 1) {
      setTutorialStep(tutorialStep + 1);
    } else {
      finalizarTutorial();
    }
  };

  if (window.innerWidth < 1024 && localStorage.getItem('selectedChatId') !== null) {
    return '';
  }

  return (
    <>
      {/* Sidebar desktop - z-index condicional basado en showTutorial */}
      <div className={`hidden lg:flex h-screen bg-gradient-to-b from-[#042254] to-[#0a3a7a] flex-col border-r border-blue-300/20 py-6 shadow-xl overflow-hidden transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'} ${showTutorial ? 'reñative z-50' : ''}`}>
        {/* Logo + Toggle */}
        <div className="flex items-center justify-center w-full mb-10 relative px-4">
          <div 
            className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold text-xl shadow-lg cursor-pointer transition-transform hover:scale-110"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <span className="text-white text-xl select-none transform transition-transform hover:scale-125">←</span>
            ) : (
              <span className="text-white text-xl select-none transform transition-transform hover:scale-125">L</span>
            )}
          </div>
          {isOpen && (
            <h1 className="ml-3 text-white font-bold text-xl whitespace-nowrap">Loopzyx</h1>
          )}
        </div>

        {/* Botones */}
        <div className="flex flex-col flex-1 px-3">
          {buttons.map((btn, index) => {
            const isActive = location.pathname === btn.path;
            return (
              <div
                key={btn.label}
                className={`flex items-center w-full text-white text-lg py-3 px-4 rounded-xl transition-all duration-300 mb-2 cursor-pointer group
                ${tutorialStep === index && showTutorial 
                  ? 'bg-yellow-400 text-blue-900 shadow-lg' 
                  : isActive 
                    ? 'bg-blue-500 shadow-md' 
                    : 'hover:bg-blue-400/30 hover:shadow-md'}`}
                onClick={() => navigate(btn.path)}
              >
                <i className={`bx ${btn.icon} text-2xl ${isActive ? 'bx-tada' : 'group-hover:scale-110'}`}></i>
                {isOpen && <span className="ml-4 whitespace-nowrap font-medium">{btn.label}</span>}
                {btn.label === 'Notificaciones' && existNotificacion && (
                  <span className="ml-auto w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                )}
              </div>
            );
          })}
        </div>

        {/* Logout */}
        <div className="flex flex-col mb-4 px-3">
          <div 
            className="flex items-center w-full text-white text-lg py-3 px-4 rounded-xl hover:bg-blue-400/30 transition-all duration-300 cursor-pointer group"
            onClick={logout}
          >
            <i className="bx bx-door-open text-2xl group-hover:scale-110 transition-transform"></i>
            {isOpen && <span className="ml-4 whitespace-nowrap font-medium">Salir</span>}
          </div>
        </div>
      </div>

      {/* Downbar mobile - z-index condicional basado en showTutorial */}
      <div className={`fixed bottom-0 left-0 w-full bg-gradient-to-t from-[#042254] to-[#0a3a7a] border-t border-blue-300/20 flex justify-around items-center py-3 shadow-lg lg:hidden ${showTutorial ? 'z-40' : 'z-50'}`}>
        {buttons.map((btn, index) => {
          const isActive = location.pathname === btn.path;
          return (
            <div
              key={btn.label}
              className={`relative flex flex-col items-center cursor-pointer p-2 rounded-xl transition-all duration-200 ${tutorialStep === index && showTutorial 
                ? 'bg-yellow-400 text-blue-900' 
                : isActive 
                  ? 'bg-blue-500/30' 
                  : 'hover:bg-blue-400/20'}`}
              onClick={() => navigate(btn.path)}
            >
              <i className={`bx ${btn.icon} text-2xl text-white ${isActive ? 'bx-tada' : ''}`}></i>
              <span className="text-xs text-white mt-1">{btn.label}</span>
              {btn.label === 'Notificaciones' && existNotificacion && (
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
            </div>
          );
        })}
        {/* Logout */}
        <div 
          className="relative flex flex-col items-center cursor-pointer p-2 rounded-xl hover:bg-blue-400/20 transition-all duration-200"
          onClick={logout}
        >
          <i className="bx bx-door-open text-2xl text-white"></i>
          <span className="text-xs text-white mt-1">Salir</span>
        </div>
      </div>

      {/* Tutorial overlay - con z-index más alto */}
      {showTutorial && (
        <div className="fixed inset-0  z-50 flex items-center justify-center bg-black/10 p-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 rounded-2xl shadow-2xl max-w-md text-center border border-blue-300/30">
            <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">💡</span>
            </div>
            <p className="mb-6 text-lg font-medium">{tutorialTexts[tutorialStep]}</p>
            <div className="flex justify-between items-center">
              <span className="text-sm text-blue-200">{tutorialStep + 1}/{tutorialTexts.length}</span>
              <button 
                onClick={siguienteTutorial} 
                className="bg-white text-blue-600 px-5 py-2 rounded-xl hover:bg-gray-100 transition-all font-medium shadow-md hover:shadow-lg"
              >
                {tutorialStep < tutorialTexts.length - 1 ? 'Siguiente ➡️' : 'Comenzar 🚀'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default NavBar;