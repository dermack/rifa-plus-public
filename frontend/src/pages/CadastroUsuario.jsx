import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // Adicionado Link
import axios from 'axios';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../AuthContext';
import { Info, User, Mail, Lock, ArrowLeft } from 'lucide-react'; // Ícones extras

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function CadastroUsuario() {
    const [formData, setFormData] = useState({
        nome: '',
        email: '',
        senha: '',
        confirmarSenha: '',
    });

    const { login, openLoginModal } = useAuth();
    const [errorMessage, setErrorMessage] = useState("");
    const [showInfo, setShowInfo] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const senhaRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%&*]).{6,}$/;
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        if (!emailRegex.test(formData.email)) {
            setErrorMessage("Informe um e-mail válido.");
            return;
        }

        if (!senhaRegex.test(formData.senha)) {
            setErrorMessage("Formato de senha inválida!");
            setShowInfo(true);
            return;
        }

        if (formData.senha !== formData.confirmarSenha) {
            setErrorMessage('As senhas não coincidem!');
            return;
        }       

        try {
            const response = await axios.post(`${API_BASE_URL}/account/register`, {
                nome: formData.nome,
                email: formData.email,
                senha: formData.senha,
            });

            localStorage.setItem('token', response.data.token);
            login(response.data.user);
            navigate('/dashboard');
        } catch (error) {             
            if (error.response && error.response.data === 'USER_ALREADY_EXISTS') {
                setErrorMessage("Esse e-mail já existe!");
                return;
            }
            setErrorMessage('Erro ao criar conta!');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4 py-12">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border border-gray-100">
                
                {/* Cabeçalho */}
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-gray-900">Criar Conta</h2>
                    <p className="text-gray-500 mt-2">Comece a gerenciar suas rifas hoje.</p>
                </div>

                {/* Google Login Section */}                
                <GoogleOAuthProvider clientId={clientId}>
                    <GoogleLogin
                        theme="outline"
                        size="large"
                        width="100%"
                        onSuccess={async (credentialResponse) => {
                            const credential = credentialResponse.credential;

                            const response = await fetch(`${API_BASE_URL}/account/auth/google`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ credential }),
                            });

                            if (!response.ok) {
                                throw new Error('Falha ao autenticar no servidor');
                            }
                            const data = await response.json(); // Aqui ele espera a resposta com o Token

                            if (data.token) {
                                localStorage.setItem('token', data.token);
                                login(data.user);
                                navigate('/dashboard');
                            } else {
                                alert('Falha ao autenticar com Google');
                            }
                        }}
                        onError={() => console.log('Login Google falhou')}
                    />
                </GoogleOAuthProvider>
                

                {/* Separador */}
                <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-200"></span>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-4 text-gray-500 font-medium">Ou continue com e-mail</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Input Nome */}
                    <div className="relative">
                        <User className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Nome Completo"
                            name="nome"
                            required
                            value={formData.nome}
                            onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-700"
                        />
                    </div>

                    {/* Input Email */}
                    <div className="relative">
                        <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                            type="email"
                            placeholder="E-mail"
                            name="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-700"
                        />
                    </div>

                    {/* Input Senha */}
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                            type="password"
                            placeholder="Senha"
                            name="senha"
                            required
                            value={formData.senha}
                            onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-700"
                        />
                    </div>

                    {/* Input Confirmar Senha */}
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                            type="password"
                            placeholder="Confirmar Senha"
                            name="confirmarSenha"
                            required
                            value={formData.confirmarSenha}
                            onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-700"
                        />
                    </div>

                    {/* Mensagens de Erro */}
                    {errorMessage && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-center gap-3 animate-shake">
                            <Info className="text-red-500 shrink-0" size={20} />
                            <p className="text-sm text-red-700 font-medium">{errorMessage}</p>
                        </div>
                    )}

                    {/* Info de Requisitos da Senha */}
                    {showInfo && (
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 animate-fade-in">
                            <p className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-2">Segurança da Senha:</p>
                            <ul className="text-xs text-blue-700 space-y-1">
                                <li className="flex items-center gap-1">• Mínimo de 6 caracteres</li>
                                <li className="flex items-center gap-1">• Use letras, números e símbolos (!@#)</li>
                            </ul>
                        </div>
                    )}

                    {/* Botões de Ação */}
                    <div className="pt-2 space-y-3">
                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all transform active:scale-95"
                        >
                            Criar Minha Conta
                        </button>
                        
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="w-full flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 font-medium py-2 transition-colors text-sm"
                        >
                            <ArrowLeft size={16} /> Voltar para o início
                        </button>
                    </div>
                </form>

                {/* Link para Login */}
                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                    <p className="text-gray-600 text-sm">
                        Já possui uma conta?{' '}
                        <button 
                            type="button" 
                            onClick={openLoginModal} 
                            className="text-blue-600 font-bold hover:underline transition-all"
                        >
                            Faça login aqui
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default CadastroUsuario;