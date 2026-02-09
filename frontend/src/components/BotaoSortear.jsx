import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import Confetti from "react-confetti";
import axios from "axios";
import Modal from "./ModalSorteio";



export default function BotaoSortear({ rifaId, dataSorteio, onSorteioSucesso }) {
  const [animar, setAnimar] = useState(false);
  const [contando, setContando] = useState(false);
  const [tempo, setTempo] = useState(5);
  const [ganhadores, setGanhadores] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [sortearBackend, setSortearBackend] = useState(false);
  const [open, setOpen] = useState(false); // controla modal
  
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate(); 
  const { logout } = useAuth();

  // Efeito de "sacudir" do botão
  useEffect(() => {
    if (new Date(dataSorteio) <= new Date()) {
      const intervalo = setInterval(() => {
        setAnimar(true);
        setTimeout(() => setAnimar(false), 600);
      }, 3000);

      return () => clearInterval(intervalo);
    }
  }, [dataSorteio]);

  // Contagem regressiva
  useEffect(() => {
    if (contando && tempo > 0) {
      const timer = setTimeout(() => setTempo((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    } else if (contando && tempo === 0) {
      setContando(false);
      setSortearBackend(true);
    }
  }, [contando, tempo]);

  // Chamada ao backend
  useEffect(() => {
    const sortear = async () => {
      const token = localStorage.getItem('token'); 
      console.log(token);

      try {
        const response = await axios.post(`${API_BASE_URL}/rifas/${rifaId}/sortear`, {}, {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setGanhadores(response.data.ganhadores || []);

        if (onSorteioSucesso) {
          onSorteioSucesso(response.data);
        }

        setTimeout(() => setShowConfetti(true), 500); // confete só depois de mostrar resultado
      } catch (error) {
        if (error.response && error.response.status === 401) {
          console.warn('Token expirado ou inválido. Redirecionando...');
          logout();
          navigate('/');
        } else {
          console.error('Erro ao buscar rifas:', error);        
        }
      } finally {
        setSortearBackend(false);
      }
    };

    if (sortearBackend) {
      sortear();
    }
  }, [sortearBackend, rifaId, onSorteioSucesso]);

  const handleSortear = () => {
    setOpen(true); // abre modal
    setContando(true);
    setTempo(5);
    setGanhadores([]);
    setShowConfetti(false);
  };

  return (
    <div className="text-center">
      <motion.button
        onClick={handleSortear}
        whileHover={{ scale: 1.1 }}
        animate={
          animar
            ? { rotate: [0, -10, 10, -10, 10, 0] }
            : {}
        }
        transition={{ duration: 0.6 }}
        className="px-6 py-3 bg-green-600 text-white rounded shadow-lg font-semibold"
        disabled={contando}
      >
        🎲 Sortear
      </motion.button>

      <Modal open={open} onClose={() => setOpen(false)}>
        {/* Contagem */}
       {contando && (
        <motion.div
          key={tempo} // força animação a cada mudança do número
          className="text-8xl mt-6 font-extrabold text-black drop-shadow-lg"
          initial={{ scale: 0, rotate: -180, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 10 }}
          style={{
            textShadow: "0 0 30px rgba(0, 128, 255, 0.7)"
          }}
        >
          {tempo}
        </motion.div>
      )}

        {/* Ganhador */}
        {ganhadores && ganhadores.length > 0 && (
          <motion.div
            className="mt-6 p-4 bg-green-100 rounded-xl shadow-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-xl font-semibold">🎉 Ganhadores!</p>
            {ganhadores.map((g, i) => (
              <div key={i} className="mt-3 p-2 bg-white rounded-lg shadow">
                <p className="text-lg">Nome: {g.comprador}</p>
                <p className="text-lg">Número: {g.numero}</p>
                <p className="text-lg font-medium">Prêmio: {g.premio}</p>
              </div>
            ))}
          </motion.div>
        )}

        {showConfetti && <Confetti numberOfPieces={200} recycle={true} />}
      </Modal>
    </div>
  );
}
