import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';
import { Rocket, ShieldCheck, Zap, Target, ArrowRight } from 'lucide-react';


function App() {

  // Busca todas as rifas registradas
  const { state: locationState } = useLocation();
  const { openLoginModal } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (locationState?.successMessage) {
      toast.success(locationState.successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [locationState]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      
      {/* --- HERO SECTION --- */}
      <section className="relative bg-[#0f172a] py-20 px-6 overflow-hidden">
        {/* Decorativo ao fundo */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]"></div>
        
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <span className="inline-block bg-blue-500/10 text-blue-400 text-xs font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full border border-blue-500/20 mb-6">
            Plataforma 100% Auditável
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            Sua plataforma de <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">RIFAS online</span> simples e segura.
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Crie, divulgue e gerencie seus sorteios de forma automatizada. Receba via Pix direto na sua conta.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button 
              onClick={() => navigate('/cadastro')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
            >
              Criar minha Rifa <ArrowRight size={20} />
            </button>
            <button 
              onClick={openLoginModal}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-8 py-4 rounded-xl transition-all"
            >
              Acesse sua Conta
            </button>
          </div>
        </div>
      </section>

      {/* --- CARDS DE FUNCIONALIDADES --- */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-800">Como funciona o RifaPlus?</h2>
          <div className="w-20 h-1 bg-blue-600 mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: <Rocket className="text-blue-500" />, title: "Criação", desc: "Cadastre título, imagem e valores em minutos." },
            { icon: <Zap className="text-yellow-500" />, title: "Divulgação", desc: "Link exclusivo para compartilhar no WhatsApp e redes." },
            { icon: <ShieldCheck className="text-green-500" />, title: "Pagamento", desc: "Interessados pagam via Pix direto para você." },
            { icon: <Target className="text-purple-500" />, title: "Sorteio", desc: "Sistema auditável com sorteio automático." },
          ].map((item, index) => (
            <div key={index} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="bg-slate-50 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                {item.icon}
              </div>
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --- SEÇÃO DE SEGURANÇA (BANNER) --- */}
      <section className="bg-slate-900 mx-6 rounded-3xl p-10 md:p-20 text-center text-white mb-20">
        <h2 className="text-3xl font-bold mb-6">🔒 Segurança e Transparência</h2>
        <p className="text-slate-400 max-w-2xl mx-auto mb-8">
          Todas as ações são registradas. Os sorteios são auditáveis e automáticos, garantindo que o processo seja justo para todos os participantes.
        </p>
        <div className="flex flex-wrap justify-center gap-8 opacity-50">
          <span className="font-bold tracking-widest text-sm uppercase italic">Ideal para ONGs</span>
          <span className="font-bold tracking-widest text-sm uppercase italic">Eventos</span>
          <span className="font-bold tracking-widest text-sm uppercase italic">Comércios</span>
        </div>
      </section>

      {/* --- DISCLAIMER --- */}
      <footer className="max-w-4xl mx-auto px-6 pb-20">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-start gap-4">
          <div className="bg-amber-100 p-2 rounded-lg">
             <Zap className="text-amber-600" size={24} />
          </div>
          <div>
            <h4 className="font-bold text-amber-900 mb-1 text-sm uppercase tracking-wider">Aviso de Responsabilidade</h4>
            <p className="text-amber-800 text-sm leading-relaxed">
              O pagamento é feito diretamente ao criador. A <strong>RifaPlus</strong> é apenas a plataforma de gestão. A responsabilidade pela entrega do prêmio é 100% do organizador.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
