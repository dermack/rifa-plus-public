import { Trash2 } from "lucide-react";

export default function PremioItem({ index, premio, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-3 shadow-sm">
      {/* Posição */}
      <div className="text-lg font-bold">{index + 1}º</div>

      {/* Campos editáveis */}
      <div className="flex-1">
        <input
          type="text"
          placeholder="Título do prêmio"
          value={premio.titulo}
          onChange={(e) => onChange(index, "titulo", e.target.value)}
          className="w-full bg-transparent border-none outline-none font-semibold text-gray-800"
        />
        <input
          type="text"
          placeholder="Descrição do prêmio"
          value={premio.descricao}
          onChange={(e) => onChange(index, "descricao", e.target.value)}
          className="w-full bg-transparent border-none outline-none text-sm text-gray-600"
        />
      </div>

      {/* Botão excluir */}
      <button
        onClick={() => onRemove(index)}
        className="text-red-500 hover:text-red-700 p-1"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
}
