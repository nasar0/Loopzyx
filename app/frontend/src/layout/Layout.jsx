import React from "react";
import { API_URL } from "../config/config";
import { Outlet, useLocation } from 'react-router-dom';
import NavBar from "../componentes/NavBar";
import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';

const Layout = () => {
  const { currentUser } = useUser();
  const [notifications, setNotifications] = useState([]);
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  if (!currentUser || !currentUser.token) return <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
      <p className="text-xl text-gray-600">Página no encontrada</p>
    </div>
  </div>;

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
            setNotifications(data);
        }
        } catch (err) {
        console.error("Error al cargar notificaciones:", err);
        }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15); // refresca cada 15s
    return () => clearInterval(interval);
  }, [currentUser.token]);
  
  return (
    <div className="flex h-screen">
      {/* Barra lateral - Hidden on mobile when on home page */}
      {(!isHomePage || window.innerWidth >= 768) && (
        <div className="flex-shrink-0 lg:border-r lg:border-gray-200">
          <NavBar existNotificacion={notifications.length > 0} />
        </div>
      )}

      {/* Contenido dinámico (según la ruta) */}
      <div className="flex-1  lg:overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
