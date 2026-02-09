import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Info } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("loading"); 
  // "loading" | "valid" | "invalid"

  const [email, setEmail] = useState("");
  const [usuario, setUsuario] = useState({ });
  const [resendMessage, setResendMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [hasRun, setHasRun] = useState(false);

  // Valida token ao abrir a página
  useEffect(() => {
    async function validateToken() {

      if (hasRun) return;
  
      try {
        const response = await axios.post(`${API_BASE_URL}/account/verify-email`, {
          token,
        });

        console.log('Rodandooooo');
        console.log(hasRun);

        setHasRun(true);

        if (response.data.success) {
          setStatus("valid");
        } else {
          setStatus("invalid");
          setErrorMessage("Link inválido ou expirado.");
        }
      } catch (error) {
        setStatus("invalid");

        if (error.response?.data?.error) {
          setErrorMessage(error.response.data.error);
        } else {
          setErrorMessage("Erro ao validar e-mail.");
        }
      }
    }

    validateToken();
  }, [token]);

  // Reenviar email de verificação
  async function handleResend() {
    setResendMessage("");
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(formData.email)) {
      setErrorMessage("Informe um e-mail válido.");
      return;
    }
    
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUsuario(JSON.parse(storedUser));

    try {
      const response = await axios.post(`${API_BASE_URL}/account/resend-verify`, {
        email: usuario.email, 
      });

      if (response.data.success) {
        setResendMessage(response.data.message);
      } else {
        setResendMessage("Não foi possível reenviar o link.");
      }
    } catch (error) {
      if (error.response?.data?.error) {
        setResendMessage(error.response.data.error);
      } else {
        setResendMessage("Erro ao reenviar link. Tente novamente.");
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md text-center">

        {/* Loading */}
        {status === "loading" && (
          <p className="text-gray-600 text-lg">Validando link...</p>
        )}

        {/* Sucesso */}
        {status === "valid" && (
          <>
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center gap-2 text-green-800 text-sm">
              <Info className="w-5 h-5" />
              <div>
                Email confirmado com sucesso! <br />
                Sua conta está pronta para ser utilizada.
              </div>
            </div>

            <button
              onClick={() => navigate("/dashboard")}
              className="mt-6 w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-700"
            >
              Ir para o painel
            </button>
          </>
        )}

        {/* Token inválido */}
        {status === "invalid" && (
          <>
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-center gap-2 text-red-800 text-sm">
              <Info className="w-5 h-5" />
              <span>{errorMessage}</span>
            </div>

            <p className="text-gray-600 mb-6 mt-4">
              Parece que este link não é mais válido.  
              Digite seu e-mail abaixo para enviarmos um novo link de verificação.
            </p>

            <div className="space-y-4 text-left">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Seu e-mail"
                className="w-full border px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                onClick={handleResend}
                className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-700"
              >
                Reenviar link
              </button>
            </div>

            {resendMessage && (

              <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center gap-2 text-green-800 text-sm mt-4">
                <Info className="w-5 h-5" />
                <div>
                  {resendMessage}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;
