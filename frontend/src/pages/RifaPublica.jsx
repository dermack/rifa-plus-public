import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Megaphone } from "lucide-react";
import NumeroGrade from '../components/NumeroGrade';
import CheckoutPix from '../components/CheckoutPix';
import Swal from 'sweetalert2';
import { InputMask } from 'primereact/inputmask';
import withReactContent from "sweetalert2-react-content";
import { ativarRifa } from'../components/AtivarRifa';
import CreateRaffleBanner from '../components/CreateRaffleBanner';


function RifaPublica() {
  const MySwal = withReactContent(Swal);
  const { id } = useParams();
  const [rifa, setRifa] = useState(null);
  const [numeros, setNumeros] = useState([]);
  const [ganhadores, setGanhadores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [numerosSelecionados, setNumerosSelecionados] = useState([]);
  const [mostrarCheckout, setMostrarCheckout] = useState(false);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [nomeRecebedor, setNomeRecebedor] = useState('');
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('token'); 
  const cidade = 'SAO PAULO';

  
  const fetchData = async () => {
    try {
      const rifaRes = await axios.get(`${API_BASE_URL}/rifas/public/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const numerosRes = await axios.get(`${API_BASE_URL}/rifas/public/${id}/numeros`);
      setRifa(rifaRes.data);
      setNumeros(numerosRes.data);
      //Busca nome do dono da Rifa
      const ownerRes = await axios.get(`${API_BASE_URL}/rifas/${id}/owner`);
      console.log('Recebedor: ' + ownerRes.data.nome);
      setNomeRecebedor(ownerRes.data.nome);

      if (rifaRes.data.status === "Concluída") {
        const sorteioRes = await axios.get(`${API_BASE_URL}/rifas/public/${id}/sorteio`);
        setGanhadores(sorteioRes.data);
        console.log(sorteioRes.data.length);
        console.log(sorteioRes.data[0].nome_ganhador);
      }

    } catch (error) {
      console.error('Erro ao carregar rifa:', error);
    } finally {
      setLoading(false);
    }
  }
  
  
  useEffect(() => {    
    fetchData();
  }, [id]);

  const toggleNumero = (numero) => {
    setNumerosSelecionados((prev) =>
      prev.includes(numero)
        ? prev.filter((n) => n !== numero)
        : [...prev, numero]
    );
  };

  const limparReserva = () => {
    setNumerosSelecionados([]);
    setNome('');
    setTelefone('');
    setEmail('');
    setMostrarCheckout(false);
  };

  const enviarReserva = async () => {
    /* Verifica se a Rifa está ativa */
    if (rifa.status !== "Ativa") {
       Swal.fire({
          title: "Rifa não está ativa!",
          text: "Para prosseguir com finalizações, você deve ativar a rifa antes.",
          icon: "warning"
        });
      return;
    }

    /* Validação de campos */
    if (!nome || !telefone) {
       Swal.fire({
          title: 'Por favor, preencha seu nome e telefone.',
          icon: 'warning',
        });
      return;
    }


    /* Efetua a reserva no backend */
    try {
      await axios.post(`${API_BASE_URL}/numeros/reserva`, {
        rifa_id: rifa.id,
        numeros: numerosSelecionados,
        nome: nome,
        telefone: telefone.replace(/\D/g, ""),
        email: email
      });

      /* Confirmação com o QR Code de Pix */
      MySwal.fire({
        title: "Reserva realizada! Seus números ficarão reservados por 24h.",
        html: (
          <div className="max-w-md mx-auto mt-5 bg-white rounded shadow">
            <CheckoutPix
              chave={rifa.chave_pix}
              valor={valorTotal.toFixed(2)}
              nomeRecebedor={nomeRecebedor}
              cidade={cidade}
            />
          </div>
        ),
        showConfirmButton: true,
        showCloseButton: true,
        icon: "success",
        width: 500,
      });
      
      
      limparReserva();
      fetchData();
    } catch (error) {

      /* Caso já tenha sido reservado o número selecionado */
      if (error.response && error.response.status === 409) {
        const numerosIndisponiveis = error.response.data.numerosIndisponiveis;
        Swal.fire({
          title: `Os seguintes números já foram reservados: \n ${numerosIndisponiveis.join(', ')}`,
          icon: 'warning',
        });
      
      /* Outros Erros */
      } else {
        console.error('Erro ao reservar:', error);
        alert('Ocorreu um erro ao tentar reservar os números. Tente novamente.');
      }
    }
  };

  /* Início da construção */

  const valorTotal = rifa && numerosSelecionados.length * Number(rifa.valor_cota);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg font-semibold">Carregando a rifa...</p>
      </div>
    );
  }

  if (!rifa) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center">
        <h2 className="text-2xl font-bold mb-4">Rifa não encontrada</h2>
        <p>Verifique se o link está correto ou tente novamente mais tarde.</p>
      </div>
    );
  }

  if (rifa.status === "Concluída") {
    return (
      <div className="max-w-5xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
        {/* Título */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-2 text-center">
          {rifa.titulo}
        </h1>

      

        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
          {/* Ícone de confete animado */}
          <div className="relative mb-6">
            <div className="absolute inset-0 animate-ping rounded-full bg-yellow-400 opacity-30"></div>
            <div className="relative bg-yellow-400 text-white w-20 h-20 flex items-center justify-center rounded-full shadow-lg text-3xl font-bold">
              🎉
            </div>
          </div>

          {/* Mensagem principal */}
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-2">
            Rifa Encerrada!
          </h1>
          <p className="text-gray-600 text-lg mb-8">
            Obrigado a todos que participaram 💛
          </p>

          {/* Card do vencedor */}
          {ganhadores.length > 0 ? (
            <div className="flex flex-col items-center gap-8 w-full">
              {ganhadores.map((g, index) => (
                <div
                  key={index}
                  className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-md border-t-4 border-green-500 transition-transform hover:scale-[1.02]"
                >
                  {/* Cabeçalho com posição do prêmio */}
                  <h2 className="text-xl font-semibold text-gray-800 mb-1">
                    🏆 {index + 1}º Prêmio
                  </h2>

                  {/* Descrição do prêmio */}
                  <p className="text-gray-600 mb-4 italic">
                    {g.premio || "Prêmio não especificado"}
                  </p>

                  {/* Número sorteado */}
                  <h3 className="text-lg font-medium text-gray-700 mb-1">Número sorteado</h3>
                  <div className="text-5xl font-extrabold text-green-600 mb-4">
                    {g.numero_ganhador}
                  </div>

                  {/* Nome do ganhador */}
                  <p className="text-gray-500 text-sm mb-1">Vencedor(a)</p>
                  <p className="text-2xl font-semibold text-gray-900 mb-4">
                    {g.nome_ganhador}
                  </p>

                  {/* Mensagem de parabéns */}
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <p className="text-green-700 font-medium text-lg">
                      🥳 Parabéns, {g.nome_ganhador?.split(" ")[0]}!
                    </p>
                    <p className="text-green-700 text-sm mt-1">
                      Você conquistou o {index + 1}º prêmio dessa rifa!
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 col-span-full text-center">
              Algo deu errado
            </p>
          )}

          
        </div>

      </div>
    )
  }
  return (
    

    <div className="max-w-5xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      {rifa. status=== "Rascunho" && (
        <div className="mb-6 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 rounded-xl flex items-center justify-between">
          <div>
            <p className="font-bold">⚠️ Campanha não publicada</p>
            <p className="text-sm">Essa é uma pré-visualização da rifa. Para deixá-la pública você deve ativá-la.</p>
          </div>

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
      )}

      {/* Título */}
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">
        {rifa.titulo}
      </h1>

      {/* Card principal */}
      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Imagem */}
        <div className="flex justify-center">
          {rifa.imagem_url ? (
            <img
              src={`${rifa.imagem_url}`}
              alt="Prêmio da rifa"
              className="w-full max-w-sm rounded-lg shadow-md"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://rifaplus-uploads-ronie2.s3.sa-east-1.amazonaws.com/rifas/placeholder.svg";
              }}
            />
          ) : (
            <div className="w-full h-72 bg-gray-200 flex justify-center items-center rounded-lg">
              <span className="text-gray-500 text-lg">Imagem não disponível</span>
            </div>
          )}
        </div>

        {/* Infos */}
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

          {/* Valor da cota */}
          <p className="text-lg font-semibold text-indigo-700 mb-4">
            Valor da cota: R$ {Number(rifa.valor_cota).toFixed(2)}
          </p>

          {/* Sobre a Rifa */}
          <h2 className="text-xl font-bold text-gray-800 mb-2">Sobre a Rifa</h2>
          <p className="text-gray-600 mb-4 whitespace-pre-line">{rifa.descricao}</p>

          {/* Infos extras */}
          <div className="grid sm:grid-cols-2 gap-4 text-sm text-gray-700">
            <div>
              <p className="font-bold">Prêmios</p>
              <ul className="list-disc ml-5">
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
              <p>
                {/*Data do Sorteio*/}
                {rifa.data_sorteio
                  ? (() => {
                      const [ano, mes, dia] = rifa.data_sorteio.split("T")[0].split('-');
                      return `${dia}/${mes}/${ano}`;
                    })()
                  : "Não definida"}
              </p>

            </div>
          </div>
        </div>
      </div>

       {/* Lista de números */}
    <div className="mt-10">
      <h3 className="text-xl font-bold text-gray-800 text-center mb-4">
        Números disponíveis
      </h3>


      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-4 sm:p-6 rounded-xl shadow-md border border-gray-300">
          <div className={`grid grid-cols-6 gap-1
                   ${
                        rifa.quantidade_numeros > 100 
                            ? "md:grid-cols-10 lg:grid-cols-15" 
                            : "md:grid-cols-10"
                   }`
             }>
            {numeros.length > 0 ? (
              numeros.map((n) => (
                <NumeroGrade
                  key={n.numero}
                  numero={n.numero}
                  status={n.status}
                  selecionado={numerosSelecionados.includes(n.numero)}
                  onClick={() => toggleNumero(n.numero)}
                />
              ))
            ) : (
              <p className="text-gray-500 col-span-full text-center">Nenhum número disponível para esta rifa.</p>
            )}
          </div>
        </div>
      </div>

      <section>
          <CreateRaffleBanner />
        </section>
    </div>
      
      {/***** Modal de Checkout ******/}

      {mostrarCheckout && (
        <div className="fixed top-0 right-0 w-full sm:w-[420px] h-full bg-white shadow-2xl border-l border-gray-300 p-6 z-50 overflow-y-auto"
          style={{
            boxShadow: "0 30px 80px rgba(0, 0, 0, 0.5)",
          }}
        >
          <h2 className="text-2xl font-bold text-indigo-700 mb-4">Finalizar Reserva</h2>

          <p className="mb-2">
            <strong>Números selecionados:</strong> 
            <div className="flex flex-wrap justify-left gap-1 mb-3 mt-3">
              {numerosSelecionados.map((numero) => (
                <span
                  key={numero}
                  className="w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-800 font-medium rounded-md border border-gray-300 text-sm"
                >
                  {numero}
                </span>
              ))}
            </div>
          </p>
          <p className="mb-2">
            <strong>Total:</strong> R$ {valorTotal.toFixed(2)}
          </p>

          <label className="block mt-4">
            Nome:
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full border border-gray-300 bg-white rounded-r-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Seu nome"
              required
            />
          </label>
          
          <label className="block mt-4">
            Telefone:
            <InputMask 
              value={telefone || ""}
              onChange={(e) => setTelefone(e.target.value)} 
              name="telefone"
              mask="(99) 9 9999-9999" 
              placeholder="(00) 0 0000-0000"
              className="w-full border border-gray-300 bg-white rounded-r-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
              required
            />
          </label>

          <label className="block mt-4">
            E-mail:
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 bg-white rounded-r-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Seu nome"
              required
            />
          </label>

          <div className="mt-6 flex justify-between">
            <button
              className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
              onClick={limparReserva}
            >
              Cancelar
            </button>
            <button
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded"
              onClick={() => enviarReserva()}
            >
              Confirmar Reserva
            </button>
          </div>
        </div>
      )}
      
      


      <div className={`${numerosSelecionados.length > 0 ? "pb-50" : "pb-0"} transition-all text-sm text-gray-600 italic mt-8 text-center`}>
        <p>
          <strong>Observação:</strong> A responsabilidade pelo envio do prêmio é totalmente do
          criador da rifa. O pagamento da compra é feito diretamente para o mesmo.
        </p>
      </div>

      {/* Mini modal de confirmação*/}
      {numerosSelecionados.length > 0 && (
        <div
          className="fixed bottom-0 left-1/2 transform -translate-x-1/2 z-50 bg-white rounded-t-2xl w-[95%] max-w-md p-6"
          style={{
            boxShadow: "0 30px 55px rgba(0, 0, 0, 0.5)",
          }}
        >
          <div className="text-center mb-4">
            <p className="font-bold text-lg text-gray-800 mb-2">Números selecionados</p>
            
            <div className="flex flex-wrap justify-center gap-2 mb-2">
              {numerosSelecionados.map((numero) => (
                <span
                  key={numero}
                  className="w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-800 font-medium rounded-md border border-gray-300 text-sm"
                >
                  {numero}
                </span>
              ))}
            </div>

            <p className="text-sm text-gray-600 mt-1">
              Total: <span className="font-semibold text-gray-800">R$ {(valorTotal.toFixed(2))}</span>
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => setMostrarCheckout(true)}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition"
            >
              Reservar {numerosSelecionados.length} número
              {numerosSelecionados.length > 1 && "s"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RifaPublica;
