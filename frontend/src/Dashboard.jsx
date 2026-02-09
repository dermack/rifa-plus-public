import { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';
import { Card, Text, Table } from '@mantine/core';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PlusCircle, Mail } from 'lucide-react';

function Dashboard() {
  const [rifas, setRifas] = useState([]);
  const [usuario, setUsuario] = useState({ nome: '' });
  const [userInfo, setUserInfo] = useState({});
  const [valoresArrecadados, setValoresArrecadados] = useState({});
  const [periodo, setPeriodo] = useState('mes');
  const [topParticipantes, setTopParticipantes] = useState([]);
  const [graficoData, setGraficoData] = useState([]);
  const token = localStorage.getItem('token');
  const navigate = useNavigate();
  const { logout, updateUser } = useAuth();
  const { state: locationState } = useLocation();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [cooldown, setCooldown] = useState(false);
  const [verified, setVerified] = useState(true);
  const [label, setLabel] = useState("Reenviar e-mail");
  const [data, setData] = useState([
    { label: 'Rifas criadas', value: 0 },
    { label: 'Números vendidos', value: 0 },
    { label: 'Total arrecadado', value: 0, highlight: true },
  ]);

  async function fetchRifas() {
    try {
      const response = await axios.get(`${API_BASE_URL}/rifas`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const rifasData = response.data;
      setRifas(rifasData);

      // Arrecadação por rifa
      const arrecadadosArray = await Promise.all(
        rifasData.map(async (rifa) => {
          try {
            const numerosRes = await axios.get(`${API_BASE_URL}/rifas/${rifa.id}/numeros`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            const vendidos = numerosRes.data.filter((n) => n.status === 'V').length;
            const total = vendidos * parseFloat(rifa.valor_cota);
            return { id: rifa.id, total, vendidos };
          } catch (err) {
            console.error(`Erro ao buscar números da rifa ${rifa.id}`, err);
            return { id: rifa.id, total: 0, vendidos: 0 };
          }
        })
      );

      const arrecadados = {};
      arrecadadosArray.forEach((item) => {
        arrecadados[item.id] = item.total.toFixed(2);
      });
      setValoresArrecadados(arrecadados);
      
      // KPIs
      const totalVendidos = arrecadadosArray.reduce((acc, r) => acc + r.vendidos, 0);
      const totalArrecadado = arrecadadosArray.reduce((acc, r) => acc + r.total, 0);

      setData([
        { label: 'Rifas criadas', value: rifasData.length },
        { label: 'Números vendidos', value: totalVendidos },
        { label: 'Total arrecadado', value: `R$ ${totalArrecadado.toFixed(2)}`, highlight: true },
      ]);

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

  // Busca dados do usuário
  async function fetchUser() {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUserInfo(response.data);
      updateUser({ verified: response.data.verified });
      setVerified(response.data.verified);

    } catch (error) {
      console.log(error);
    }
  }

  // Busca resumo geral de vendas
  async function fetchGraficoData(periodoSelecionado) {
    try {
      const response = await axios.get(`${API_BASE_URL}/rifas/vendas`, {
        params: { periodo: periodoSelecionado }, // o backend deveria aceitar esse filtro
        headers: { Authorization: `Bearer ${token}` },
      });

      setGraficoData(response.data);
    } catch (err) {
      console.error("Erro ao buscar dados do gráfico", err);
    }
  }

  // Busca os Participantes que mais compraram
  async function fetchTopBuyers() {
    try {
      const response = await axios.get(`${API_BASE_URL}/rifas/buyers`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTopParticipantes(response.data);
    } catch (err) {
      console.error("Erro ao buscar top buyers", err);
    }
  }

  async function reenviarEmail() {
    try {
      const response = await axios.post(`${API_BASE_URL}/account/resend-verify`, {
          userID: userInfo.id,
          nome: userInfo.nome,
          email: userInfo.email,          
      });

      if (response.data.success) {
        toast.success("E-mail reenviado com sucesso!");
      }

    } catch (error) {
      console.error("Erro ao reenviar e-mail de confirmação", error);
    }
  }

  // Click Reenviar Email
  const handleClick = async () => {
    setCooldown(true);
    setLabel("Enviando...");

    // chama sua função de envio
    await reenviarEmail(userInfo.email);

   

    // volta ao normal após 60s
    setTimeout(() => {
      setCooldown(false);
      setLabel("Reenviar e-mail");
    }, 60000);
  };

  function gotoCadastroRifa() {
    //Fazer validação do token de login aqui
    navigate("/form-rifa", { 
      state: { 
        modoEdicao: false
      } 
    })
  }

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUsuario(JSON.parse(storedUser));
    fetchRifas();
    fetchTopBuyers();
    fetchUser();
  }, []);

  useEffect(() => {
    if (locationState?.successMessage) {
      toast.success(locationState.successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [locationState]);

  useEffect(() => {
    fetchGraficoData(periodo);
  }, [periodo]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {!verified && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 text-blue-700 rounded-xl flex items-center justify-between">
            <div>
              <p className="font-bold">⚠️ Atenção: seu e-mail ainda não foi verificado.</p>
              <p className="text-sm">Abra sua caixa de entrada e finalize a ativação da conta. Se não aparecer, dê uma olhada no spam.</p>
            </div>

            <div className="flex">
              <button
                onClick={handleClick}
                disabled={cooldown}
                className={`ml-4 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-800 
                text-white font-semibold rounded-xl shadow-md 
                flex items-center gap-2 transform transition-all duration-200
                ${cooldown ? "opacity-60 cursor-not-allowed" : "hover:shadow-lg hover:scale-[1.02]"}`}
              >
                <Mail size={20} />
                <span>{label}</span>
              </button>
            </div>
          </div>
        )}

        <h1 className="text-2xl font-bold text-gray-800 mb-6">Bem-vindo, {usuario.nome}!</h1>
        <button
          onClick={gotoCadastroRifa}
          className="mb-8 bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 transition flex items-center gap-2"
        >
          <PlusCircle size={18} />
          Criar Nova Rifa
        </button>

        {/* KPIs e Gráfico */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

          {/* Card de resumo de Rifas*/}
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={600} size="xl" mb="lg">
              Resumo
            </Text>
            <Table
              horizontalSpacing="md"
              verticalSpacing="md"
              highlightOnHover
              withTableBorder={false}
              withColumnBorders={false}
              striped={false}
              style={{ border: 'none', fontSize: '1.1rem' }}
            >
              <tbody>
                {data.map((row, index) => (
                  <tr
                    key={index}
                    style={{
                      borderBottom: index === data.length - 1 ? 'none' : '1px solid #f3f3f3',
                    }}
                  >
                    <td style={{ fontWeight: 500, border: 'none', padding: '10px 0' }}>
                      {row.label}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        color: row.highlight ? '#16a34a' : '#444', // verde só no total
                        fontWeight: row.highlight ? 700 : 500,
                        border: 'none',
                        padding: '10px 0',
                        fontSize: '1.2rem',
                      }}
                    >
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>

          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-semibold text-gray-500">Arrecadação</h2>
              <select
                value={periodo}
                onChange={(e) => setPeriodo(e.target.value)}
                className="border rounded px-2 py-1 text-sm"
              >
                <option value="semana">1 semana</option>
                <option value="mes">1 mês</option>
                <option value="ano">1 ano</option>
              </select>

            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={graficoData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={"label"} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="valor" stroke="#2563eb" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rifas e Top Participantes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-sm font-semibold text-gray-500 mb-3">Rifas e Bilhetes</h2>
            <ul className="divide-y">
              {rifas.slice(0,6).map((rifa) => (
                <li key={rifa.id} className="flex justify-between items-center py-3">
                  <span className="font-medium text-gray-700">{rifa.titulo}</span>
                  <span className="text-gray-600">{valoresArrecadados[rifa.id] ? valoresArrecadados[rifa.id] / parseFloat(rifa.valor_cota) : 0} bilhetes</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${rifa.status === 'Ativa' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                    {rifa.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-sm font-semibold text-gray-500 mb-3">Top Participantes</h2>
            <ul className="divide-y">
              {topParticipantes.map((p, i) => (
                <li key={i} className="flex justify-between items-center py-3">
                  <div>
                    <p className="font-medium text-gray-800">{p.nome}</p>
                    <p className="text-xs text-gray-500">{p.email}</p>
                  </div>
                  <span className="font-semibold text-gray-700">{p.bilhetes} bilhetes</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
