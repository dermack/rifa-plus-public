import { useState } from 'react';
import AuthModal from './AuthModal';
import { useAuth } from './AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserCircle, LogIn, LogOut, Bell } from 'lucide-react';

function Header() {
  //const [showModal, setShowModal] = useState(false);
  //const [modalType, setModalType] = useState('login');

  const { user, openLoginModal, isLoginModalOpen, closeLoginModal, logout } = useAuth();
  const navigate = useNavigate();

  /*const openModal = (type) => {
    setModalType(type);
    setShowModal(true);
  };*/

 return (
    <>
      {/* Header com efeito de vidro e fixo no topo */}
      <header className="bg-gradient-to-b to-[#294179] from-blue-800 border-b border-b-cyan-950 text-white h-16 flex items-center px-6 justify-between">
        <div className="max-w-6xl mx-auto flex justify-between items-center px-4 h-16 md:h-20">
          
          {/* Logo - Reduzi um pouco para dar elegância */}
          <div className="cursor-pointer pr-12" onClick={() => navigate('/dashboard')}>
            <img src="/Logo.png" className="h-10 md:h-12 w-auto object-contain mr-2" alt="Logo RifaPlus" />
          </div>

          {!user && (
            <div className="flex items-center gap-6">
              <button 
                onClick={openLoginModal}
                className="text-slate-100 hover:text-blue-400 flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-all"
              >
                <LogIn size={16} />
                Entrar
              </button>

              <button 
                onClick={() => navigate('/cadastro')} 
                className="bg-blue-600 text-white text-sm font-bold px-6 py-2 rounded-lg hover:bg-blue-500 shadow-lg transition-all"
              >
                <span className="relative z-10">Criar Conta</span>
                {/* Detalhe de linha embaixo no hover */}
                <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-blue-600 group-hover:w-full transition-all duration-300"></div>
              </button>
            </div>
          )}

          {user && (
             <div className="flex items-center gap-3">
                <div className="flex flex-col text-right sm:flex">
                  <span className="text-sm font-bold text-slate-100 leading-tight">Olá, {user?.nome}</span>
                  {user?.verified ? (
                    <span className="text-[10px] text-green-400 font-bold uppercase tracking-wider">
                      Conta Verificada
                    </span>
                  ) : (
                    <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider">
                      Verificação Pendente
                    </span>
                  )}
                </div>

                {/* Notificações com um "pingo" de cor */}
                <div className="relative p-2 text-slate-00 hover:text-white cursor-pointer transition-colors">
                  <Bell size={20} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full border-2 border-[#0f172a]"></span>
                </div>

                <div className="flex items-center gap-3 pl-4 border-l border-slate-400">
                  <button 
                    onClick={() => navigate('/perfil')}
                    className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg transition-colors border border-slate-600 shadow-sm"
                  >
                    <UserCircle size={20} className="text-blue-400" />
                  </button>
                  
                  {/* Botão Sair sutil */}
                  <button 
                    onClick={logout}
                    className="text-slate-100 hover:text-red-400 transition-colors"
                    title="Sair do sistema"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
             </div>
          )}
        </div>
      </header>

      {isLoginModalOpen && (
        <AuthModal modalType="login" closeModal={closeLoginModal} />
      )}
    </>
  );
}

export default Header;
