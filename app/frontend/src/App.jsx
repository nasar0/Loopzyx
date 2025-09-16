import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Login from './pages/Login';
import Chat from './componentes/Chat';
import Amigos from './componentes/Amigos';
import { UserProvider } from './context/UserContext';
import { SocketProvider } from './context/SocketContext';
import Register from './pages/Register';
import Buscar from './pages/Buscar';
import Notificacions from './pages/Notificacions';
import Config from './pages/Config';
import Layout from './layout/Layout'; // <--- nuevo Layout
import Home from './pages/Home';
import Verificar from './pages/Verificar';
import Sugerencias from './pages/Sugerencias';
// Simple 404 component
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
      <p className="text-xl text-gray-600">Página no encontrada</p>
    </div>
  </div>
);

function App() {
  return (
    
    <UserProvider>
      <SocketProvider>
        <Router>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verificar" element={<Verificar />} />
            {/* Rutas privadas con NavBar */}
            <Route element={<Layout />}>
              <Route path="/home" element={<Home />} />
              <Route path="/chats" element={<Amigos />} />
              <Route path="/chat/:chatId" element={<Chat />} />
              <Route path="/search" element={<Buscar />} />
              <Route path="/notifications" element={<Notificacions />} />
              <Route path="/config" element={<Config />} />
              <Route path="/sugerencias" element={<Sugerencias />} />
            </Route>
            {/* Catch all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </SocketProvider>
    </UserProvider>
  );
}

export default App;
