import { useState } from "react";
import axios from "axios";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const res = await axios.post(`${API_BASE_URL}/account/password/request`, {
        email,
      });
      console.log(res.data);

      setSuccess("Se o e-mail existir, enviamos o link de recuperação.");
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao enviar e-mail.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-700 mb-6 text-center">
          Recuperar Senha
        </h2>

        {success && (
          <p className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded mb-4">
            {success}
          </p>
        )}

        {error && (
          <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail
            </label>
            <input
              type="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading ? "Enviando..." : "Enviar link de recuperação"}
          </button>
        </form>

        <div className="text-center mt-4">
          <a
            href="/"
            className="text-sm text-blue-600 hover:underline hover:text-blue-700"
          >
            Voltar ao login
          </a>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
