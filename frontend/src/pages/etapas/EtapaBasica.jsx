import { Info } from 'lucide-react';
import { InputMask } from 'primereact/inputmask';
import { InputNumber } from 'primereact/inputnumber';

export default function EtapaBasica({ formData, setFormData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Cálculo do total de arrecadação
  const quantidade = parseInt(formData.quantidade_numeros);
  const valor = parseFloat(formData.valor_cota);
  const totalArrecadado = !isNaN(quantidade) && !isNaN(valor) ? quantidade * valor : 0;

  return (
   
    <div className="space-y-6">
      <form 
        className="space-y-6"
        id='formBasico'
      >

        {/* Título */}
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
              className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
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
              inputClassName="w-full outline-none px-4 py-2" 
              mode="currency" currency="BRL"
              placeholder='R$ 00,00'
              required
            />

          </div>
        </div>

        

        {/*Chave pix e  Número de celular */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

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
                className="border border-gray-300 rounded-l-md px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="BR">BR</option>
              </select>
              <InputMask 
                value={formData.telefone} 
                onChange={handleChange} 
                name="telefone"
                mask="(99) 9 9999-9999" 
                placeholder="(00) 0 0000-0000"
                className="w-full border border-gray-300 bg-white rounded-r-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                required
              />
            </div>
          </div>
        </div>
      </form>
      {formData.valor_cota > 0 && formData.quantidade_numeros > 0 && (
          
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex items-center gap-2 text-blue-800 text-sm ">
              <Info className="w-5 h-5" />
              <span>
                Potencial de arrecadação de até <strong>R$ {totalArrecadado.toFixed(2)}</strong>
              </span>
            </div>
          
        )}
      
    </div>
  );
}
