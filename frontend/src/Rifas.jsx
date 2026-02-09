import { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation ,useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'sonner';
import { useAuth } from './AuthContext';
import { PlusCircle } from 'lucide-react';


function Rifas() {
  const [rifas, setRifas] = useState([]);
  const [usuario, setUsuario] = useState({ nome: 'Usuário Exemplo' }); // depois você pode pegar o nome real via autenticação
  const token = localStorage.getItem('token'); // <-- pega o token aqui
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { state: locationState } = useLocation();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [valoresArrecadados, setValoresArrecadados] = useState({});


  async function fetchRifas() {
  try {
    const response = await axios.get(`${API_BASE_URL}/rifas`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    });

    const rifasData = response.data;
    setRifas(rifasData);

    // Executa todas as requisições dos números em paralelo
    const arrecadadosArray = await Promise.all(
      rifasData.map(async (rifa) => {
        try {
          const numerosRes = await axios.get(`${API_BASE_URL}/rifas/${rifa.id}/numeros`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          const vendidos = numerosRes.data.filter((n) => n.status === 'V').length;
          const total = vendidos * parseFloat(rifa.valor_cota);
          return total.toFixed(2);
        } catch (err) {
          console.error(`Erro ao buscar números da rifa ${rifa.id}`, err);
          return '0.00';
        }
      })
    );

    // Associa os valores arrecadados às rifas por id
    const arrecadados = {};
    rifasData.forEach((rifa, index) => {
      arrecadados[rifa.id] = arrecadadosArray[index];
    });

    setValoresArrecadados(arrecadados);

  } catch (error) {
    console.log(error);
    if (error.response && error.response.status === 401) {
      console.warn('Token expirado ou inválido. Redirecionando...');
      logout();
      navigate('/');
    } else {
      console.error('Erro ao buscar rifas:', error);        
    }
  }
}

  // Requisição para buscar os dados das rifas
  useEffect(() => {    
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setUsuario(user);
    }
    fetchRifas();
  }, []);
   
  useEffect(() => {
    if (locationState?.successMessage) {
      toast.success(locationState.successMessage);
      window.history.replaceState({}, document.title); // limpa
    }
  }, [locationState]);


  // OnClick cadatro de rifa
  function gotoCadastroRifa() {
    //Fazer validação do token de login aqui
    navigate("/form-rifa", { 
      state: { 
        modoEdicao: false
      } 
    })
  }

  const gotoGerenciarRifa = (id) => {
    navigate(`/gerenciar/${id}`);
  };

  return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Bem-vindo, {usuario.nome}!
          </h1>
          <button
            onClick={gotoCadastroRifa}
            className="mb-8 bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 transition flex items-center gap-2"
          >
            <PlusCircle size={18} />
            Criar Nova Rifa
          </button>

          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Suas Rifas
          </h2>

          {rifas.length === 0 ? (
            <p className="text-gray-500">Você ainda não criou nenhuma rifa.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rifas.map((rifa) => (
                <div
                  key={rifa.id}
                  onClick={() => gotoGerenciarRifa(rifa.id)}
                   className="relative bg-white rounded-lg shadow p-4 cursor-pointer hover:bg-blue-50 hover:shadow-lg transition-all border border-gray-200"
                >
                   

                  <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">
                    {rifa.titulo}
                  </h3>

                  {/* Badge de status */}
                  <span
                    className={`absolute top-4 right-4 px-2 py-1 rounded-full text-xs font-bold 
                              ${rifa.status === 'Ativa'
                              ? 'bg-green-100 text-green-800'
                              : rifa.status === 'Concluída'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                            }`}
                  >
                    {rifa.status === 'Ativa' ? 'Ativa'
                     : rifa.status === 'Concluída'?  'Concluída'
                     : 'Rascunho'}
                  </span>

                  <p className="text-sm text-gray-600 mb-2 truncate ml-3">
                    📦 Números: <span className="font-medium">{rifa.quantidade_numeros}</span>
                  </p>

                  <p className="text-sm text-gray-600 mb-2 truncate ml-3">
                    💸 Valor por cota: <span className="font-medium">R$ {rifa.valor_cota}</span>
                  </p>

                  <p className="text-base font-semibold text-gray-600 flex items-center gap-1 select-none ml-3">
                    💰 Arrecadado:
                    <span className="text-lg text-green-600 font-bold">
                      R${valoresArrecadados[rifa.id] || '0,00'}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
  );
}

export default Rifas;
