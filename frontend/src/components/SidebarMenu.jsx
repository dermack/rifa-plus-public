import { useState } from 'react';
import { Menu, X, Home, PlusCircle, Users, Settings, Ticket, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom'; // Se você estiver usando React Router
import { useAuth } from '../AuthContext';

export default function SidebarLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate(); 

  const navItems = [
    { name: 'Home', icon: <Home size={18} />, path: '/Dashboard' },
    { name: 'Minhas Rifas', icon: <Ticket size={18} />, path: '/minhas-rifas' },
    { name: 'Criar Rifa', icon: <PlusCircle size={18} />, path: '/form-rifa' },
    { name: 'Compradores', icon: <Users size={18} />, path: '/compradores' },
    { name: 'Configurações', icon: <Settings size={18} />, path: '/config' },
  ];

  function handleLogout() {
    logout(); // sua função de logout existente
    navigate('/');
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar - desktop */}
      <aside className="hidden md:flex w-64 bg-gray-900 text-white flex-col">
        <div className="p-4 text-2xl font-bold border-b border-gray-700">
          Plataforma
        </div>
        <nav className="flex flex-col p-4 gap-2">
          {navItems.map(({ name, icon, path }) => (
            <Link
              to={path}
              key={name}
              className="flex items-center gap-2 p-2 rounded hover:bg-gray-700 transition"
            >
              {icon}
              <span>{name}</span>
            </Link>
          ))}

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700 transition text-left mt-4"
          >
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </nav>
      </aside>

      {/* Topbar - mobile */}
      <header className="md:hidden fixed top-0 left-0 right-0 bg-gray-900 text-white h-14 flex items-center justify-between px-4 z-20 shadow">
        <div className="text-lg font-semibold">Plataforma</div>
        <button onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Sidebar - mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed top-14 left-0 w-64 bg-gray-900 text-white z-30 h-full shadow-lg">
          <nav className="flex flex-col p-4 gap-2">
            {navItems.map(({ name, icon, path }) => (
              <Link
                to={path}
                key={name}
                className="flex items-center gap-2 p-2 rounded hover:bg-gray-700 transition"
                onClick={() => setMobileOpen(false)}
              >
                {icon}
                <span>{name}</span>
              </Link>
            ))}

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700 transition text-left mt-4"
          >
            <LogOut size={18} />
            <span>Sair</span>
          </button>
          </nav>
        </div>
      )}

      {/* Conteúdo principal */}
      <main className="flex-1 p-4 mt-14 md:mt-0 bg-gray-100 min-h-screen">
        {children}
      </main>
    </div>
  );
}
