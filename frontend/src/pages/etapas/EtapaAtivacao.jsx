import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function EtapaAtivacao({ handleAtivarRifa, rifaId }) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate(); 
  const [rifa, setRifa] = useState(null);
  

  async function fetchData() {
    try {
      const token = localStorage.getItem('token');
      const rifaRes = await axios.get(`${API_BASE_URL}/rifas/${rifaId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRifa(rifaRes.data);
    } catch (err) {
      console.error('Erro ao buscar dados da rifa:', err);
    }
  }

  useEffect(() => {
    if (rifaId) fetchData();
  }, [rifaId]);

  const gotoEditar = () => {
    navigate("/edit-rifa", { 
      state: { 
        rifaId: rifaId,
      }
    });
  };
  
  function Info({ label, value }) {
    return (
      <div>
        <h3 className="text-sm text-gray-500 font-medium">{label}</h3>
        <p className="text-base text-gray-900 font-semibold">{value || '—'}</p>
      </div>
    );
  }

  if (!rifa) return null;

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white shadow-xl rounded-xl space-y-8">
      <h2 className="text-3xl font-bold text-center">Revisar e Publicar Campanha</h2>

      {/* Imagem + título e descrição lado a lado */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Imagem da Rifa */}
        <div className="w-full md:w-[280px] flex-shrink-0">
          {rifa?.imagem_url ? (
            <img
              src={`${rifa.imagem_url}`}
              alt="Imagem da rifa"
              className="rounded-xl shadow w-full h-auto object-cover"
            />
          ) : (
            <div className="w-full h-[280px] bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
              Sem imagem
            </div>
          )}
        </div>

        {/* Título e descrição */}
        <div className="flex-1 space-y-3">
          <h3 className="text-2xl font-bold text-gray-900">{rifa.titulo}</h3>
          <p className="text-gray-700 text-base whitespace-pre-line">{rifa.descricao}</p>
        </div>
      </div>

      {/* Resto dos dados */}
      <div className=" p-4 rounded-md space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Info label="🔢 Números" value={rifa.quantidade_numeros} />
          <Info label="💸 Valor por Cota" value={`R$ ${rifa.valor_cota}`} />
          <Info label="📅 Sorteio em" value={new Date(rifa.data_sorteio).toLocaleDateString("pt-BR")} />
          <Info label="⏳ Expiração da Reserva" value={`${rifa.dias_reserva} dias`} />
        </div>
        <Info label="🔑 Chave Pix" value={rifa.chave_pix} />

        {/* Prêmios */}
        {rifa.premios?.length > 0 && (
          <div>
            <h3 className="font-semibold text-gray-700 mb-1">🏆 Prêmios:</h3>
            <ul className="list-disc list-inside pl-2 text-gray-800">
              {rifa.premios.map((premio, index) => (
                <li key={index}>
                  <strong>{index + 1}º Lugar</strong> - {premio}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Aviso */}
      <div className="bg-yellow-100 text-yellow-800 p-4 rounded-lg border border-yellow-300">
        <p className="font-semibold">⚠️ Atenção:</p>
        <ul className="list-disc list-inside mt-2 ml-2">
          <li>Ao publicar, sua campanha ficará visível ao público.</li>
          <li>Algumas informações não poderão mais ser alteradas.</li>
        </ul>
      </div>
      


      {/* Botão Publicar */}
      <div>
        <button
          onClick={gotoEditar}
          className="w-full bg-red-300 hover:bg-red-600 text-white text-lg font-semibold py-4 rounded-xl transition mb-2"
        >
          ✏️ Editar Campanha
        </button>
        <button
          onClick={handleAtivarRifa}
          className="w-full bg-green-600 hover:bg-green-700 text-white text-lg font-semibold py-4 rounded-xl transition"
        >
          📢 Publicar Campanha
        </button>
      </div>
    </div>
  );
}

// Componente de exibição de campo
function Info({ label, value }) {
  return (
    <div>
      <h3 className="text-sm text-gray-500 font-medium">{label}</h3>
      <p className="text-base text-gray-900">{value || '—'}</p>
    </div>
  );
}
