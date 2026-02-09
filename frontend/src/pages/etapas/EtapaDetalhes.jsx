import React, { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { TextEditor } from '../../components/TextEditor';

export default function EtapaDetalhes({ formData, setFormData }) {
  const [preview, setPreview] = useState(null);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="space-y-6">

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

      {/* Imagem */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Imagem da Rifa
        </label>
        <div
          {...getRootProps()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 transition"
        >
          <input {...getInputProps()} />
          {preview ? (
            <img src={preview} alt="Preview" className="mx-auto h-40 object-cover rounded-md" />
          ) : (
            <p className="text-gray-500">Arraste uma imagem ou clique para selecionar</p>
          )}
        </div>
      </div>

      {/* Lista de prêmios */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Prêmios
        </label>
        <div className="space-y-2">
          {formData.premios.map((premio, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={premio}
                onChange={(e) => handleChangePremio(index, e.target.value)}
                placeholder={`Prêmio ${index + 1}`}
                className="flex-1 border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
              <button
                type="button"
                onClick={() => handleRemovePremio(index)}
                className="text-red-500 hover:text-red-700 text-sm"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={handleAddPremio}
          className="mt-2 text-blue-600 hover:underline text-sm"
        >
          + Adicionar prêmio
        </button>
      </div>

      {/* Expiração da reserva e data do sorteio */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data do sorteio
          </label>
          <input
            type="date"
            name="data_sorteio"
            value={formData.data_sorteio}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
