function ConfirmarReservaModal({ isOpen, onClose, onConfirm, numerosSelecionados, valorPorNumero }) {
  if (!isOpen) return null;

  const total = numerosSelecionados.length * valorPorNumero;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-sm">
        <h2 className="text-xl font-semibold mb-4">🎟️ Confirme sua reserva</h2>

        <p className="mb-2"><strong>Números selecionados:</strong> {numerosSelecionados.join(', ')}</p>
        <p className="mb-4"><strong>Total:</strong> R${total.toFixed(2)}</p>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
          >
            Confirmar Reserva
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmarReservaModal;
