import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, ArrowRight } from 'lucide-react'; // Ou qualquer biblioteca de ícones

const CreateRaffleBanner = () => {
  const navigate = useNavigate();

  function goToLogin() {
    navigate("/cadastro");
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-400 p-8 md:p-12 shadow-2xl m-6">
      {/* Elementos Decorativos de Fundo */}
      <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-3xl"></div>
      <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-indigo-900/20 blur-3xl"></div>

      <div className="relative z-10 flex flex-col items-center justify-between gap-8 md:flex-row">
        <div className="max-w-xl text-center md:text-left">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md">
            <Rocket size={14} />
            Sua vez de lucrar
          </span>
          
          <h2 className="mt-4 text-3xl font-extrabold text-white md:text-4xl lg:text-5xl">
            Crie sua própria rifa em <span className="text-yellow-300">segundos.</span>
          </h2>
          
          <p className="mt-4 text-lg text-indigo-100">
            Arrecade fundos, realize sorteios e gerencie tudo em um só lugar. 
            Rápido, seguro e 100% digital.
          </p>
        </div>

        <div className="shrink-0">
          <button 
            onClick={() => goToLogin('login')}  
            className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-white px-8 py-4 text-lg font-bold text-indigo-600 transition-all hover:bg-yellow-300 hover:text-indigo-900 active:scale-95 shadow-lg"
          >
            Criar Minha Rifa
            <ArrowRight className="transition-transform group-hover:translate-x-1" size={20} />
          </button>
        </div>
      </div>
    </div>

   
  );
};

export default CreateRaffleBanner;