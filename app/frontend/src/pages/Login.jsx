import React, { useState } from 'react';
import { API_URL } from '../config/config';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setCurrentUser } = useUser();

  const setZonaHoraria = (id) => {
    const zonaHoraria = Intl.DateTimeFormat().resolvedOptions().timeZone; 
    fetch(`${API_URL}/set-zona-horaria`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({zonaHoraria: zonaHoraria, id: id }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.message) {
          setError(data.message);
        } else {
          setError('');
        }
      })
      .catch((err) => console.error('Error:', err));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1️⃣ Login
      const loginRes = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const loginData = await loginRes.json();
  
      if (loginData.message) {
        setError(loginData.message);
        return;
      }
  
      const user = loginData.user;
      const token = loginData.token; // ✅ Aquí está el token real
  
      // 2️⃣ Comprobar verificación
      if (typeof user.codigo_verificacion !== "undefined" && user.codigo_verificacion !== null) {
        navigate('/verificar', { state: { email } });
        return;
      }
  
      // 3️⃣ Enviar zona horaria
      const zonaHoraria = Intl.DateTimeFormat().resolvedOptions().timeZone;
      await fetch(`${API_URL}/set-zona-horaria`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // ✅ usar token del login
        },
        body: JSON.stringify({ id: user.id, zonaHoraria }),
      });
  
      // 4️⃣ Traer usuario actualizado
      const userRes = await fetch(`${API_URL}/user/${user.id}`, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // ✅ usar token del login
        },
      });
      const updatedUser = await userRes.json();
  
      // 5️⃣ Guardar en contexto y navegar
      setCurrentUser({ ...updatedUser, token }); // ✅ guardar token
      console.log(localStorage.getItem('currentUser'));
  
      setError('');
      navigate('/home');
  
    } catch (err) {
      console.error('Error:', err);
      setError('Error en el login');
    }
  };
  
  


  return (
    <div className="min-h-screen flex items-center justify-center bg-[#000F22] p-4">
      <div className="bg-[#042254] p-10 rounded-3xl shadow-2xl w-full max-w-md border-2 border-[#4F7CA9]">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#315fd7] to-[#72b5f5] flex items-center justify-center">
              <span className="text-white text-2xl font-bold">L</span>
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-[#C2E8FF] mb-2">Loopzyx</h1>
          <p className="text-[#4F7CA9] font-medium">Ingresa a tu cuenta</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-red-500 text-center">{error}</p>}

          <div className="space-y-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="w-full px-5 py-4 rounded-xl border-2 border-[#5482B3] bg-[#000F22] text-[#C2E8FF] placeholder-[#C2E8FF]/50 focus:border-[#72b5f5] focus:outline-none transition-all duration-300"
            />
          </div>

          <div className="space-y-2">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="*********"
              required
              className="w-full px-5 py-4 rounded-xl border-2 border-[#5482B3] bg-[#000F22] text-[#C2E8FF] placeholder-[#C2E8FF]/50 focus:border-[#72b5f5] focus:outline-none transition-all duration-300"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#315fd7] to-[#72b5f5] text-white py-4 px-4 rounded-xl font-bold text-lg hover:from-[#72b5f5] hover:to-[#315fd7] shadow-md hover:shadow-lg transition-all duration-500"
          >
            Iniciar Sesión
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-[#C2E8FF]">
            ¿No tienes una cuenta?{' '}
            <Link
              to="/register"
              className="font-bold text-[#315fd7] hover:text-[#72b5f5] transition-colors duration-300"
            >
              Regístrate ahora
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
