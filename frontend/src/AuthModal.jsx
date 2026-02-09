import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useAuth } from './AuthContext';
import { X, Mail, Lock, Info } from 'lucide-react';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


function AuthModal({ modalType, closeModal }) {
	const [formData, setFormData] = useState({
		nome: '',
		email: '',
		senha: '',
		confirmarSenha: '',
	});

	const { login } = useAuth();
	const [errorMessage, setErrorMessage] = useState("");

	const navigate = useNavigate();

	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		try {
			/* -- Verifica o Login e Senha */ 
			const response = await axios.post(`${API_BASE_URL}/account/login`, {
				email: formData.email,
				senha: formData.senha,
			});
			localStorage.setItem('token', response.data.token);

			login(response.data.user);
			closeModal();
			navigate('/dashboard');

		} catch (error) {
			console.error(error);
			setErrorMessage("E-mail ou Senha inválidos!");
		}
	};

	return (
		<div className="fixed inset-0 flex items-center justify-center z-50 bg-slate-900/60 backdrop-blur-sm p-4">
			<div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
				
				{/* Botão de fechar moderno no topo */}
				<button 
					onClick={closeModal}
					className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
				>
					<X size={20} />
				</button>

				<div className="p-8">
					{/* Título mais profissional */}
					<div className="text-center mb-8">
						<h2 className="text-2xl font-extrabold text-slate-800">
							{modalType === 'login' ? 'Bem-vindo de volta!' : 'Criar sua conta'}
						</h2>
						<p className="text-sm text-slate-500 mt-1">
							{modalType === 'login' 
								? 'Acesse sua conta para gerenciar rifas.' 
								: 'Junte-se a nós e comece a sortear.'}
						</p>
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
									closeModal();
									navigate('/dashboard');
								} else {
									alert('Falha ao autenticar com Google');
								}
							}}
							onError={() => console.log('Login Google falhou')}
						/>
					</GoogleOAuthProvider>
					

					{/* Separador elegante */}
					<div className="relative my-6">
						<div className="absolute inset-0 flex items-center">
							<span className="w-full border-t border-slate-100"></span>
						</div>
						<div className="relative flex justify-center text-xs uppercase">
							<span className="bg-white px-3 text-slate-400 font-medium">ou e-mail</span>
						</div>
					</div>

					<form onSubmit={handleSubmit} className="space-y-4 mt-4">
						
						{/* Input Email */}
						<div className="relative">
							<Mail className="absolute left-3 top-3 text-slate-400" size={18} />
							<input
								type="email"
								placeholder="Seu melhor e-mail"
								name="email"
								required
								value={formData.email}
								onChange={handleChange}
								className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
							/>
						</div>

						{/* Input Senha */}
						<div className="relative">
							<Lock className="absolute left-3 top-3 text-slate-400" size={18} />
							<input
								type="password"
								placeholder="Sua senha"
								name="senha"
								required
								value={formData.senha}
								onChange={handleChange}
								className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
							/>
						</div>

						<div className="mb-4 text-left text-lg">
							<a
								href="/forgot-password"
								className="text-sm text-blue-600 hover:underline hover:text-blue-700"
							>
								Esqueceu a senha?
							</a>
						</div>

						{errorMessage !== '' && (
							<div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-center gap-2 text-red-800 text-sm ">
								<Info className="w-5 h-5" />
								<span>
									{errorMessage}
								</span>
							</div>
						)}

						<div className="flex justify-between">
							<button
								type="submit"
								className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
							>
								{modalType === 'login' ? 'Entrar' : 'Cadastrar'}
							</button>
							<button
								type="button"
								onClick={closeModal}
								className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
							>
								Fechar
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}

export default AuthModal;
