import { useState, useEffect } from 'react';
import { useLocation  } from 'react-router-dom';
import React from 'react';
import EtapaBasica from './etapas/EtapaBasica';
import EtapaDetalhes from './etapas/EtapaDetalhes';
import EtapaAtivacao from './etapas/EtapaAtivacao';
import { useNavigate } from 'react-router-dom';
import { ativarRifa } from'../components/AtivarRifa';



const etapas = ["Dados Básicos", "Detalhes", "Ativação"];

export default function CadastroRifa() {

  const token = localStorage.getItem('token'); 
  const location = useLocation();
  const [etapaAtual, setEtapaAtual] = useState(0); // Inicializa com 0 e depois ajusta se for edição
  const [rifaId, setRifaId] = useState(null);
  const navigate = useNavigate(); 
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    if (location.state?.modoEdicao) {
      setModoEdicao(true);
      setEtapaAtual(1); // pula pra etapa de detalhes
    }
    if (location.state?.rifaId) {
      setRifaId(location.state.rifaId);
    }
  }, [location.state]);

 

  const [formData, setFormData] = useState({
    titulo: '',
    valor_cota: '',
    telefone: '',
    descricao: '',
    premios: [],
    imagem: null,
    chave_pix: '',
    dias_reserva: '',
    data_sorteio: '',
  });

  const avancar = () => setEtapaAtual((prev) => Math.min(prev + 1, etapas.length - 1));
  const voltar = () => setEtapaAtual((prev) => Math.max(prev - 1, 0));


  const handleNext = async() => {
    const form = document.getElementById("formBasico");
    if (!form.checkValidity()) {
      form.reportValidity(); // mostra as mensagens nativas de erro
      return;
    }
    setEtapaAtual(1);  
  }

  const handleCriarCampanha = async () => {
    const formDataToSend = new FormData();
    formDataToSend.append("titulo", formData.titulo);
    formDataToSend.append("valor_cota", formData.valor_cota);
    formDataToSend.append("quantidade_numeros", formData.quantidade_numeros);
    formDataToSend.append("telefone", formData.telefone.replace(/\D/g, ""));
    formDataToSend.append("descricao", formData.descricao);
    formDataToSend.append("chave_pix", formData.chave_pix);
    formDataToSend.append("data_sorteio", formData.data_sorteio);
    formDataToSend.append("dias_reserva", formData.dias_reserva);
    

    if (formData.imagem) {
      formDataToSend.append("imagem", formData.imagem); // aqui é o arquivo!
    }

    // Se for um array de prêmios, transforma em JSON
    formDataToSend.append("premios", JSON.stringify(formData.premios));

    try {
      const res = await fetch(`${API_BASE_URL}/rifas`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      if (!res.ok) throw new Error("Erro ao criar rifa");

      const data = await res.json();
      setRifaId(data.id);
      
      // Cria o commit usado para fazer o sorteio
      await fetch(`${API_BASE_URL}/rifas/${data.id}/commit`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      avancar();

    } catch (error) {
      console.error("Erro ao criar rifa:", error);
      alert("Erro ao criar a rifa.");
    }
  };

  const handleAtivarRifa = async () => {

    if (!rifaId) return;
      
    try {
      ativarRifa(rifaId, token); 
      navigate(`/rifa/${rifaId}`);
    } catch (err) {
      console.error("Erro ao ativar a rifa:", err);
      alert("Erro ao ativar a rifa");
    }
  };

  const etapas = [
    { titulo: 'Dados Básicos', cor: 'bg-green-500', concluida: true },
    { titulo: 'Detalhes', cor: 'bg-green-500', concluida: true },
    { titulo: 'Ativação', cor: 'bg-blue-500', concluida: false },
  ];

  const renderEtapa = () => {
    switch (etapaAtual) {
      case 0:
        return <EtapaBasica formData={formData} setFormData={setFormData} />;
      case 1:
        return <EtapaDetalhes rifaId={rifaId} formData={formData} setFormData={setFormData} onVoltar={voltar} onContinue={avancar} />;
      case 2:
        return <EtapaAtivacao handleAtivarRifa={handleAtivarRifa} rifaId={rifaId}/>;
      case 3:
        return <EdicaoRifa avancar={avancar} rifaId={rifaId}/>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Barra de progresso */}
        <div className="flex items-center justify-center gap-x-2 px-4 py-6">
          {etapas.map((etapa, index) => (
            <React.Fragment key={index}>
              <div className="flex flex-col items-center space-y-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    index < etapaAtual
                      ? 'bg-green-500'
                      : 'bg-blue-500'
                  }`}
                >
                  {index + 1}
                </div>
                <span className="text-sm">{typeof etapa === 'string' ? etapa : etapa.titulo}</span>
              </div>

              {index < etapas.length - 1 && (
                <div
                  className={`h-1 w-15 rounded-full ${
                    index < etapaAtual - 1
                      ? 'bg-green-500'
                      : index === etapaAtual - 1
                      ? 'bg-blue-500'
                      : 'bg-gray-300'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>


        {/* Conteúdo da etapa atual */}
        {renderEtapa()}

        {/* Botões de navegação (somente nas etapas 0 e 1) */}
        {etapaAtual < 2 && (
          <div className="flex justify-between mt-6">
            {etapaAtual > 0 && (
              <button
                onClick={voltar}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400 transition"
              >
                Voltar
              </button>
            )}
            {etapaAtual === 0 && (
              <button
                onClick={() => handleNext()}
                className="ml-auto bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Prosseguir
              </button>
            )}
            {etapaAtual === 1 && (
              <button
                onClick={() => handleCriarCampanha()}
                className="ml-auto bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Criar Campanha
              </button>
            )}
            
          </div>
        )}
      </div>
    </div>
  );
}
