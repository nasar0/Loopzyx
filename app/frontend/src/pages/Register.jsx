import React, { useState } from 'react';
import { API_URL } from '../config/config';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();


    if (name === '' || email === '' || password === '') {
    setError('Todos los campos son obligatorios');
    return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Introduce un email válido');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: name, email, password }),
      });
      const data = await response.json();

      if (data.user) {
        // Registro exitoso
        navigate('/');
      } else if (data.message) {
        setError(data.message);
      } else {
        setError('Error desconocido');
      }
    } catch (err) {
      console.error(err);
      setError('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#000F22] p-4">
      <div className="bg-[#042254] p-10 rounded-3xl shadow-2xl w-full max-w-md border-2 border-[#4F7CA9]">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#315fd7] to-[#72b5f5] flex items-center justify-center">
              <span className="text-white text-2xl font-bold">R</span>
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-[#C2E8FF] mb-2">Loopzyx</h1>
          <p className="text-[#4F7CA9] font-medium">Crea tu cuenta</p>
        </div>
  
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-red-500 text-center">{error}</p>}
  
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre"
            required
            className="w-full px-5 py-4 rounded-xl border-2 border-[#5482B3] bg-[#000F22] text-[#C2E8FF] placeholder-[#C2E8FF]/50 focus:border-[#72b5f5] focus:outline-none transition-all duration-300"
          />
  
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="w-full px-5 py-4 rounded-xl border-2 border-[#5482B3] bg-[#000F22] text-[#C2E8FF] placeholder-[#C2E8FF]/50 focus:border-[#72b5f5] focus:outline-none transition-all duration-300"
          />
  
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="*********"
            required
            className="w-full px-5 py-4 rounded-xl border-2 border-[#5482B3] bg-[#000F22] text-[#C2E8FF] placeholder-[#C2E8FF]/50 focus:border-[#72b5f5] focus:outline-none transition-all duration-300"
          />
  
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#315fd7] to-[#72b5f5] text-white py-4 px-4 rounded-xl font-bold text-lg hover:from-[#72b5f5] hover:to-[#315fd7] shadow-md hover:shadow-lg transition-all duration-500"
          >
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </button>
        </form>
  
        <div className="mt-8 text-center">
          <p className="text-sm text-[#C2E8FF]">
            ¿Ya tienes una cuenta?{' '}
            <Link
              to="/"
              className="font-bold text-[#315fd7] hover:text-[#72b5f5] transition-colors duration-300"
            >
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
