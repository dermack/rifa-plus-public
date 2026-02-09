import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Megaphone, Pencil, Trash, Dices, Eye } from "lucide-react";
import { useAuth } from '../AuthContext';
import { confirmDialog } from '../components/confirmDialog';
import CardReserva from '../components/CardReserva';
import BotaoSortear from '../components/BotaoSortear';
import { ativarRifa } from'../components/AtivarRifa';
import { Copy } from "lucide-react";
import { toast } from 'sonner';


function GerenciarRifa() {
  const { id } = useParams();
  const [rifa, setRifa] = useState(null);
  const [numeros, setNumeros] = useState([]);
  const navigate = useNavigate(); 
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [mostrarPagos, setMostrarPagos] = useState(false);
  const reservasAgrupadas = agruparPorComprador(numeros);
  const { state: locationState } = useLocation();
  const token = localStorage.getItem('token'); 
  const { logout } = useAuth();
  const [copiado, setCopiado] = useState(false);
  const FRONT_BASE_URL = import.meta.env.VITE_FRONTEND_URL;
  const [linkPublico, setLinkPublico] = useState(null);
  const [nVendidos, setNVendidos] = useState(0);
  
  

  async function fetchData() {
    try {
      const token = localStorage.getItem('token');
      const rifaRes = await axios.get(`${API_BASE_URL}/rifas/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const numerosRes = await axios.get(`${API_BASE_URL}/rifas/${id}/numeros`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRifa(rifaRes.data);
      setNumeros(numerosRes.data);
      setLinkPublico(`${FRONT_BASE_URL}/rifa/${id}`);
    } catch (err) {
      console.error('Erro ao buscar dados da rifa:', err);
      logout();
      navigate('/');
    }
  }

  const confirmaExclusão = async () => {
    const confirmado = await confirmDialog({
      title: 'Excluir Rifa?',
      text: 'Essa ação não poderá ser desfeita!',
    });

    if (confirmado) {
      deleteRifa();
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (locationState?.successMessage) {
      toast.success(locationState.successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [locationState]);

  useEffect(() => {  
    if (numeros.length > 0) {
      setNVendidos(numeros.filter(n => n.status === "V").length);
    }
  }, [numeros]);


  function agruparPorComprador(lista) {
    const agrupado = {};
    for (const item of lista) {
      if (mostrarPagos) {
        if (item.status !== 'R' && item.status !== 'V') continue; // mostra reservados e pagos
      } else {
        if (item.status !== 'R') continue; // mostra somente reservados
      }
      const chave = item.email_comprador || 'Desconhecido';
      if (!agrupado[chave]) agrupado[chave] = [];
      agrupado[chave].push(item);
    }
    return agrupado;
  }  

  function verificaStatus(lista) {
    const Reservado = lista.some(item => item.status === 'R');
    return Reservado ? 'R' : 'V';
  }

  // Faz a confirmação de pagamento dos números
  const  confirmarCompra = async (email_comprador, lista, rifa) => {
    
    if (verificaStatus(lista) === 'R'){
      try {
        const response = await fetch(`${API_BASE_URL}/numeros/confirma`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({status: 'V', email: email_comprador, rifaID: rifa.id, dados: lista }),
        });
        const data = await response.json();
        await  fetchData();      
      } catch (error) {
        console.error('Erro ao confirmar:', error);
      }
    }    
  };

  // Faz a confirmação de pagamento dos números
  const  cancelaCompra = async (email_comprador, rifa, lista) => {

    if (verificaStatus(lista) === 'R'){

      const confirm = await confirmDialog({
        title: 'Cancela Reserva?',
        text: 'Não esqueça de verificar se recebeu o pagamento antes de cancelar!',
      });
      
      if(confirm) {
        try {
          const response = await fetch(`${API_BASE_URL}/numeros/cancelaReserva`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({status: 'D', email: email_comprador, rifaID: rifa.id, dados: lista }),
          });
          const data = await response.json();

          if (response.ok) {
            navigate(`/gerenciar/${id}`,{
              state: { successMessage: "Reserva cancelada com sucesso!" }
            });
          }
          await  fetchData();      
        } catch (error) {
          console.error('Erro ao Cancelar:', error);
        }
      }
    }    
  };
    
  const handleCopy = () => {
    navigator.clipboard.writeText(linkPublico);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const deleteRifa = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/rifas/${id}` ,{
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        navigate('/dashboard',{
          state: { successMessage: "Rifa excluída com sucesso!" }
        });
      } else {
        console.error(data.message);
        // tratar erro, mostrar alerta, etc
      }
    } catch (error) {
      console.error('Erro ao confirmar:', error);
    }
  }


  if (!rifa) return <p className="p-8">Carregando...</p>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="max-w-6xl mx-auto p-6">
        {rifa.status === "Rascunho" && (
          <div className="mb-6 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 rounded-xl flex items-center justify-between">
            <div>
              <p className="font-bold">⚠️ Campanha não publicada</p>
              <p className="text-sm">Sua rifa ainda não está ativa. Ative-a para liberar ao público.</p>
            </div>

            <div className="flex">
              {/* Botão Preview */}
              <button
                onClick={() => navigate(`/rifa/${rifa.id}`)}
                className="w-12 h-12 bg-gradient-to-r from-gray-100 to-gray-200 border border-gray-300 rounded-xl flex items-center justify-center 
                          text-gray-700 hover:bg-gray-400 hover:text-gray-900 shadow-lg hover:scale-[1.07] transition-all duration-200"
                title="Visualizar página pública"
              >
                <Eye size={20} />
              </button>

              <button
                onClick={() => ativarRifa(rifa.id, token, fetchData)}
                className="ml-4 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 
                text-white font-semibold rounded-xl shadow-md hover:shadow-lg 
                flex items-center gap-2 transform hover:scale-[1.02] 
                transition-all duration-200"
              >
                <Megaphone size={20} />
                <span>Ativar Rifa</span>
              </button>
            </div>
          </div>
        )}

        {/*----------------------- Link da Campanha  ----------------------- */}
        {rifa.status === "Ativa" && (
          <div className="mb-6 pl-4 p-2 bg-gradient-to-r from-green-100 to-white border-l-4 border-green-500 text-green-700 rounded-xl flex items-center justify-between shadow-lg">
            <div >
              <p className="font-bold">Link da sua campanha</p>
              <p className="text-sm">Clique em copiar e compartilhe este link para começar a vender</p>
            </div>
          
            <div className="flex gap-2">

              <button
                onClick={() => navigate(`/rifa/${rifa.id}`)}
                className="w-12 h-12 bg-gradient-to-r from-gray-100 to-gray-200 border border-gray-300 rounded-xl flex items-center justify-center 
                          text-gray-700 hover:bg-gray-400 hover:text-gray-900 shadow-lg hover:scale-[1.07] transition-all duration-200"
                title="Visualizar página pública"
              >
                <Eye size={20} />
              </button>
              
              <button
                onClick={handleCopy}
                className="bg-green-600 hover:bg-green-700 text-white px-4 rounded-md font-medium flex items-center gap-2 transition shadow-lg"
              >
                <Copy size={16} />
                {copiado ? "Copiado!" : "Copiar Link"}
              </button>
            </div>
            
          </div>
        )}

        {/*----------------------- Ganhador Rifa  ----------------------- */}
        {rifa.status === "Concluída" && (
          <div className="mb-6 pl-4 p-2 bg-gradient-to-r from-blue-100 to-white border-l-4 border-blue-500 text-blue-700 rounded-xl flex items-center justify-between shadow-lg">
            <div >
              <p className="font-bold">Sua rifa foi concluída</p>
              <p className="text-sm">Veja levou o prêmio</p>
            </div>
          
            <div className="flex gap-2 text-left">
              <p className="font-bold">blablabla</p>
            </div>
            
          </div>
        )}

        <h1 className="text-4xl font-bold mb-8 text-center">{rifa.titulo}</h1>
        
        {/*------------------------------- Informações ---------------------------------*/ }
        <div className="bg-white rounded-2xl shadow-md p-6 grid grid-cols-[1fr_1.4fr] gap-4">          
          <div className="flex flex-col flex-1">
            <div className="bg-white p-4 mb-2 rounded">
              {/* Imagem */}
              <div className="flex justify-center">
                {rifa.imagem_url ? (
                  <img
                    src={`${rifa.imagem_url}`}
                    alt="Prêmio da rifa"
                    className="w-auto max-w-sm max-h-128 rounded-lg shadow-md"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://rifaplus-uploads-ronie2.s3.sa-east-1.amazonaws.com/rifas/placeholder.svg";
                    }}
                  />
                ) : (
                  <img
                    src="https://rifaplus-uploads-ronie2.s3.sa-east-1.amazonaws.com/rifas/placeholder.svg"
                    className="w-auto max-w-sm max-h-128 rounded-lg shadow-md"
                  />
                  
                )}
              </div>
            </div>
            <div className="bg-white p-2 rounded ">
              {/* Botões de ação */}
              <div className="flex flex-wrap gap-3 justify-center items-center">
                <button 
                  onClick={() =>
                    navigate("/edit-rifa", { 
                    state: { 
                      rifaId: id
                    } })}
                  className="bg-blue-700 text-white px-6 h-12 rounded hover:bg-blue-900 transition flex items-center gap-2"
                >
                  <Pencil size={20} />
                  <span>Editar </span>
                </button>

                {nVendidos === 0 && (

                  <button
                    className="bg-red-700 text-white px-6 h-12 rounded hover:bg-red-900 transition flex items-center gap-2"
                    onClick={() => confirmaExclusão()}
                  >
                    <Trash size={20} />
                    <span>Excluir </span>
                  </button>
                )}

                {rifa.status === "Ativa" && nVendidos > 0 && (
                    <div >
                      <BotaoSortear 
                        rifaId={rifa.id} 
                        dataSorteio={rifa.data_sorteio}
                        onSorteioSucesso={(resultado) => {
                          // Exibe no console ou salva no estado
                          console.log("Ganhadores:", resultado);
                        }} />
                    </div>
                  )}
                
              </div>
              
            </div>
          </div>

          <div className="bg-white ml-2 flex-1 rounded">
            <div>
              {/* Barra de progresso */}
              <p className="text-gray-600 mb-1 ml-1">
                {numeros.filter((n) => n.status === "D").length} de{" "}
                {rifa.quantidade_numeros} disponíveis
              </p>
              <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                <div
                  className="bg-indigo-600 h-4 rounded-full"
                  style={{
                    width: `${
                      ((rifa.quantidade_numeros - numeros.filter((n) => n.status === "D").length) /
                        rifa.quantidade_numeros) *
                      100
                    }%`,
                  }}
                ></div>
              </div>

              {/* Sobre a Rifa */}
              <h2 className="text-xl font-bold text-gray-800 mb-2">Descrição</h2>
              <p className="text-gray-600 mb-4">{rifa.descricao}</p>

              

              {/* Valor da cota */}
              <p className="text-lg font-semibold text-indigo-700 mb-4">
                Valor da cota: R$ {Number(rifa.valor_cota).toFixed(2)}
              </p>

              <p className="mb-2">
                <strong className="text-gray-700">Quantidade de Números:</strong> {rifa.quantidade_numeros}
              </p>
              <p className="mb-2">
                <strong className="text-gray-700">Chave Pix:</strong> {rifa.chave_pix}
              </p>
              

              {/* Infos extras */}
              <div className="grid sm:grid-cols-2 gap-4 text-sm text-gray-700">
                {/* Prêmios */}
                <div className="mb-6">
                  <h2 className="font-semibold text-lg text-gray-800 mb-2">Prêmios</h2>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    {rifa.premios?.length > 0 ? (
                      rifa.premios.map((premio, index) => (
                        <li key={index}>{premio}</li>
                      ))
                    ) : (
                      <li>Nenhum prêmio cadastrado.</li>
                    )}
                  </ul>
                </div>

                <div>
                  <p className="font-bold">Data do Sorteio</p>
                  <p>{new Date(rifa.data_sorteio).toLocaleDateString("pt-BR")}</p>

                </div>
              </div>

              
            </div>
          </div>
        </div>
      </div>


      <label className="flex items-center gap-2 cursor-pointer pb-4 pl-4">
        <span className="text-[16px] font-bold text-gray-700">Mostrar Pagos</span>
        <div className="relative">
          <input
            type="checkbox"
            checked={mostrarPagos}
            onChange={() => setMostrarPagos(!mostrarPagos)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-green-500 transition-all duration-200"></div>
          <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 peer-checked:translate-x-5 shadow-md"></div>
        </div>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(reservasAgrupadas).map(([email, lista], index) => (
          <CardReserva
            key={index}
            email={email}
            lista={lista}
            rifa={rifa}
            numeros={numeros}
            onConfirm={() => confirmarCompra(email, lista, rifa)}
            onCancel={() => cancelaCompra(email, rifa, lista)}
          />
        ))}
      </div>
    </div>
  );
}

export default GerenciarRifa;
