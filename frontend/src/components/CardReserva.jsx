import { useState, useRef, useEffect } from 'react';

export default function CardReserva({ email, lista, rifa, numeros, onConfirm, onCancel }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [posicaoMenu, setPosicaoMenu] = useState({ x: 0, y: 0 });
  const ref = useRef();



  // Fechar o menu se clicar fora do card
  useEffect(() => {

    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setMenuAberto(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const abrirMenu = (e) => {
    e.preventDefault(); // evita menu padrão do botão direito (se quiser)

    // Aqui busca a posição relatica do card
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setPosicaoMenu({ x, y });
    setMenuAberto(true);
  };


  return (
    <div
      ref={ref}
      onClick={abrirMenu}
      className={`
        bg-white rounded-2xl p-6 border-2 relative cursor-pointer
        transition-all duration-300
        ${menuAberto ? 'shadow-xl border-indigo-400 border-2' : 'shadow-md border-gray-200 hover:shadow-lg hover:shadow-indigo-200'}
      `}
    >
      {/* Status */}
      <span
        className={`
          absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold
          ${lista[0].status === 'R' ? 'bg-yellow-200 text-yellow-800' : 'bg-green-200 text-green-800'}
        `}
      >
        {lista[0].status === 'R' ? 'Reservado' : 'Pago'}
      </span>

      <p className="text-gray-600 text-base mb-2">
        Cliente: <span className="font-semibold text-gray-900">{lista[0].comprador}</span>
      </p>

      <p className="text-gray-600 mb-1">
        E-mail: <span className="font-semibold text-gray-900">{email}</span>
      </p>

      <p className="text-gray-600 mb-1">
        Qtd. Números: <span className="font-bold text-indigo-600">{lista.length}</span>
      </p>

      <p className="text-gray-600 mb-4">
        Valor Total:{' '}
        <span className="font-bold text-green-600">
          R$ {(lista.length * rifa.valor_cota).toFixed(2)}
        </span>
      </p>

      {/* Números */}
      <div className="flex flex-wrap gap-2">
        {lista.slice(0, 6).map((item) => (
          <span
            key={item.id}
            className="
              w-9 h-9 flex items-center justify-center
              bg-indigo-50 border-2 border-indigo-300 rounded-lg
              text-indigo-700 font-semibold text-sm
              shadow-sm transition hover:bg-indigo-100
            "
          >
            {String(item.numero).padStart(3, '0')}
          </span>
        ))}
        {lista.length > 6 && (
          <span className="text-sm text-gray-400 ml-2 self-center font-medium">
            +{lista.length - 6}
          </span>
        )}
      </div>

      {/* Menu tipo context menu */}
      {menuAberto && (
        <ul
          className="absolute bg-white border-2 rounded shadow-lg w-36 z-50"
          style={{ top: posicaoMenu.y, left: posicaoMenu.x }}
        > 
          <li
            className="px-4 py-2 hover:bg-green-100 cursor-pointer text-green-700 font-semibold rounded-t"
            onClick={(e) => {
              e.stopPropagation();
              onConfirm();
              setMenuAberto(false);
            }}
          >
            Confirmar
          </li>

          <li
            className="px-4 py-2 hover:bg-red-100 cursor-pointer text-red-700 font-semibold rounded-b"
            onClick={(e) => {
              e.stopPropagation();
              onCancel();
              setMenuAberto(false);
            }}
          >
            Cancelar
          </li>
        </ul>
      )}
    </div>
  );
}
