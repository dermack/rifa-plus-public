import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { useDropzone } from 'react-dropzone';
import { Info, Pencil, Trash2 } from 'lucide-react';
import { InputMask } from 'primereact/inputmask';
import { InputNumber } from 'primereact/inputnumber';
import axios from "axios";

export default function EditarRifa() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token'); 

  const storedUser = localStorage.getItem("user");
  let usuarioId = null;

  if (token) {
    usuarioId = JSON.parse(storedUser).id;
  }

  const [preview, setPreview] = useState(null);
  const [rifa, setRifa] = useState(null);
  const [rifaId, setRifaId] = useState(null);
  const [formData, setFormData] = useState({
    titulo: "",
    descricao: "",
    imagem: null,
    imagem_url: "",
    valor_cota: "",
    quantidade_numeros: "",
    chave_pix: "",
    celular: "",
    usuario_id: "",
    dias_reserva: "",
    data_sorteio: "",
    premios: []
  });

  // Pega o ID vindo da navegação anterior
  useEffect(() => {
    if (location.state?.rifaId) {
      setRifaId(location.state.rifaId);
    }
  }, [location.state?.rifaId]);

  // Busca os dados da rifa e popula o form
  useEffect(() => {
    if (!rifaId) return;

    const fetchRifa = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/rifas/${rifaId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        setRifa(res.data);

        setFormData({
          titulo: res.data.titulo || "",
          descricao: res.data.descricao || "",
          imagem_url: res.data.imagem_url || "",
          valor_cota: res.data.valor_cota || "",
          quantidade_numeros: res.data.quantidade_numeros || "",
          chave_pix: res.data.chave_pix || "",
          telefone: res.data.telefone || "",
          usuario_id: usuarioId || "",
          dias_reserva: res.data.dias_reserva || "",
          data_sorteio: res.data.data_sorteio ? res.data.data_sorteio.split('T')[0] : "",
          premios: Array.isArray(res.data.premios) ? res.data.premios : []
        });

        console.log(formData.premios);

        console.log(res.data.imagem_url);
      } catch (err) {
        console.error("Erro ao buscar rifa:", err);
      }
    };

    fetchRifa();
  }, [rifaId, API_BASE_URL]);


  // Prêmios
    const handleAddPremio = () => {
      setFormData((prev) => ({
        ...prev,
        premios: [...prev.premios, '']
      }));
    };
  
    const handleChangePremio = (index, value) => {
      const updated = [...formData.premios];
      updated[index] = value;
      setFormData((prev) => ({ ...prev, premios: updated }));
    };
  
    const handleRemovePremio = (index) => {
      const updated = [...formData.premios];
      updated.splice(index, 1);
      setFormData((prev) => ({ ...prev, premios: updated }));
    };
  
    // Upload de imagem
    const onDrop = useCallback((acceptedFiles) => {
      const file = acceptedFiles[0];
      setFormData((prev) => ({ ...prev, imagem: file }));
      setPreview(URL.createObjectURL(file));
    }, [setFormData]);
  
    const { getRootProps, getInputProps } = useDropzone({
      onDrop,
      accept: { 'image/*': [] },
      multiple: false,
    });
  
    useEffect(() => {
      if (formData && formData.imagem && typeof formData.imagem === 'string') {
        setPreview(formData.imagem);
      }
    }, [formData?.imagem]);

  // Atualiza valores dos campos
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Envia alterações
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formDataToSend = new FormData();
    formDataToSend.append("titulo", formData.titulo);
    formDataToSend.append("valor_cota", formData.valor_cota);
    formDataToSend.append("quantidade_numeros", formData.quantidade_numeros);
    formDataToSend.append("telefone", formData.telefone.replace(/\D/g, ""));
    formDataToSend.append("descricao", formData.descricao);
    formDataToSend.append("chave_pix", formData.chave_pix);
    formDataToSend.append("dias_reserva", formData.dias_reserva);
    formDataToSend.append("data_sorteio", formData.data_sorteio);    
    formDataToSend.append("usuario_id", formData.usuario_id);
    formDataToSend.append("premios", JSON.stringify(formData.premios));

    if (formData.imagem) {
      formDataToSend.append("imagem", formData.imagem); // aqui é o arquivo!
    }

    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/rifas/${rifaId}`, formDataToSend, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      navigate('/dashboard',{
        state: { successMessage: "Rifa alterada com sucesso!" }
      });
    } catch (err) {
      console.error("Erro ao atualizar rifa:", err);
      alert("Erro ao atualizar rifa");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto ">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-800 mb-6 justify-center">
          <Pencil className="w-6 h-6 text-blue-600" />
          Editando Campanha
        </h1>
      </div>
      <div className="max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-4xl mx-auto p-4">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Imagem estilo card */}
            <div>
              <div
                {...getRootProps()}
                className="relative w-50 h-50 rounded-md overflow-hidden border border-gray-300 cursor-pointer group"
              >
                <input {...getInputProps()} />
                {preview || formData.imagem_url ? (
                  <img
                    src={preview || `${formData.imagem_url}`}
                    alt="Imagem da Rifa"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full bg-gray-100 text-gray-400 text-sm text-center p-2">
                    Clique para adicionar
                  </div>
                )}

                {/* Overlay com ícone ao passar o mouse */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <Pencil className="text-white w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Coluna com título e descrição */}
            <div className="flex-1 flex flex-col gap-4">
              {/* Campo Título */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="titulo"
                  placeholder="Digite o título da sua campanha"
                  value={formData.titulo}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 bg-white"
                  required
                />
              </div>

              {/* Descrição */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição da Rifa
                </label>
                <textarea
                  name="descricao"
                  placeholder="Descreva sua rifa aqui..."
                  value={formData.descricao}
                  onChange={handleChange}
                  rows={4}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 bg-white"
                />
              </div>
            </div>
          </div>
     

          

          {/* Quantidade de cotas e valor da cota */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantidade de cotas
                <span className="text-red-500">*</span>
              </label>
              <select
                name="quantidade_numeros"
                value={formData.quantidade_numeros}
                onChange={handleChange}
                className={`w-full border border-gray-300 rounded-md px-4 py-2 text-sm 
                            focus:outline-none focus:ring-2 focus:ring-blue-500
                            ${rifa?.status === 'Ativa' ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                required
                disabled={rifa?.status === 'Ativa'}
              >
                <option value="">Escolha uma opção</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={150}>150</option>
                <option value={200}>200</option>
                <option value={500}>500</option>
                <option value={800}>800</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Valor da cota
                <span className="text-red-500">*</span>
              </label>
              <InputNumber 
                value={formData.valor_cota} 
                onValueChange={handleChange}
                useGrouping={true}
                locale="pt-BR" 
                minFractionDigits={2}
                name="valor_cota"
                className="w-full border border-gray-300 rounded-md text-sm focus-within:ring-2 focus-within:ring-blue-500 bg-white"
                         
                inputClassName={`w-full outline-none px-4 py-2  
                                ${rifa?.status === 'Ativa' ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                mode="currency" currency="BRL"
                placeholder='R$ 00,00'
                required
                disabled={rifa?.status === 'Ativa'}
              />
          
            </div>
          </div>
          

          {/*Chave pix */}
          <div className="grid  gap-4">
              <div className="relative">
              <label className="text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                Chave Pix
                <span className="text-red-500">*</span>

                <div className="relative group cursor-pointer">
                  <Info className="w-4 h-4 text-gray-400" />

                  {/* Tooltip */}
                  <div className="absolute left-5 top-[-4px] z-10 hidden group-hover:block bg-black text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                    Essa chave será usada para receber os pagamentos.
                  </div>
                </div>
              </label>

              <input
                type="text"
                name="chave_pix"
                placeholder="sua@chave.com"
                value={formData.chave_pix}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                required
              />
            </div>
          </div>

          {/*Número de celular */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número de celular
                <span className="text-red-500">*</span>
              </label>
              <div className="flex">
                <select
                  name="prefixo"
                  value={formData.prefixo || 'BR'}
                  onChange={handleChange}
                  className="border border-gray-300 rounded-l-md px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 "
                >
                  <option value="BR">BR</option>
                </select>
                <InputMask 
                  value={formData.telefone || ""}
                  onChange={handleChange} 
                  name="telefone"
                  mask="(99) 9 9999-9999" 
                  placeholder="(00) 0 0000-0000"
                  className="w-full border border-gray-300 bg-white rounded-r-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                  required
                />
              </div>
            </div>

            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data do sorteio
              </label>
              <input
                type="date"
                name="data_sorteio"
                value={formData.data_sorteio || ""}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
            
          </div>

          {/* Expiração da reserva e data do sorteio */}
          
      

          {/* Lista de prêmios */}
          <div className="flex flex-col gap-2">
            <label className="block font-medium text-gray-700 pb-3 pt-2">🎁 Prêmios</label>
            
            {formData.premios.map((premio, index) => (
              <div>
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={premio}
                    onChange={(e) => handleChangePremio(index, e.target.value)}
                    placeholder={`Prêmio ${index + 1}`}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePremio(index)}
                    className="p-2 rounded-full hover:bg-red-100 text-red-500"
                    title="Remover prêmio"
                  >
                    ❌
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddPremio}
              className="flex items-center gap-2 text-blue-600 hover:underline"
            >
              ➕ Adicionar prêmio
            </button>
          </div>


          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Salvar alterações
          </button>
        </form>
      </div>
    </div>
  );
}
