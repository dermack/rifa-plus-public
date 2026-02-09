import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Info } from 'lucide-react';


function PasswordReset() {
  const { token } = useParams();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [validToken, setValidToken] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const navigate = useNavigate(); 

  const [formData, setFormData] = useState({
		senha: '',
		confirmarSenha: '',
	});

  const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

  async function verifyToken() {
    try {
      const tokenRes = await axios.get(`${API_BASE_URL}/account/password/validate/${token}`);
      console.log("Resposta backend:", tokenRes.data.valid);

      setValidToken(tokenRes.data.valid);
      console.log(validToken);
    } catch (err) {
      console.log("Erro:", err.response?.data || err);
    }
  }

  useEffect(() => {
    verifyToken()
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    const senhaRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%&*]).{6,}$/;

    if (formData.senha !== formData.confirmarSenha) {
      console.log('aaaaaa');
      setErrorMessage('As senhas não coincidem!');
      return;
    }

    if (!senhaRegex.test(formData.senha)) {
      setErrorMessage("Erro ao definir senha!");
      setShowInfo(true);
      return;
    }

    const body = {token: token, senha: formData.senha};

    try {
      await axios.post(`${API_BASE_URL}/account/password/reset`, body);
      
      navigate('/',{
        state: { successMessage: "Nova senha registrada com sucesso!" }
      });
    } catch (err) {
      console.error("Erro ao atualizar senha:", err);
      alert("Erro ao atualizar senha");
    }
  }

  return (

    <div className="max-w-5xl mx-auto p-6 bg-white rounded-lg justify-center items-center mt-8">
    {!validToken && (
      <p className='text-center'>
        Token inválido ou expirado!
      </p>
    )}


    {validToken && (
      <div className="bg-white rounded-lg p-8 w-full max-w-md mx-auto text-center">
        <h2 className="text-xl font-bold mb-6 text-center text-gray-700">
          Cadastrar Nova Senha
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">

          <input
            type="password"
            placeholder="Senha"
            name="senha"
            value={formData.senha}
            onChange={handleChange}
            className="w-full border px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <input
            type="password"
            placeholder="Confirmar Senha"
            name="confirmarSenha"
            value={formData.confirmarSenha}
            onChange={handleChange}
            className="w-full border px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {errorMessage !== '' && (
						<div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-center gap-2 text-red-800 text-sm ">
							<Info className="w-5 h-5" />
							<span>
								{errorMessage}
							</span>
						</div>
					)}

          {showInfo && (
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-3 text-left">
              <p class="text-sm font-semibold text-blue-700 mb-2">Requisitos da senha:</p>
              <ul class="text-sm text-blue-700 space-y-1 list-disc list-inside">
                <li>Mínimo de 6 caracteres</li>
                <li>Pelo menos 1 letra</li>
                <li>Pelo menos 1 número</li>
                <li>Pelo menos 1 caractere especial (ex: ! @ # $ % & *)</li>
              </ul>
            </div>

          )}

          <div className="flex justify-between">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Enviar
            </button>
          </div>
        </form>

      </div>
      
    )}
    </div>
    
  );
}

export default PasswordReset;