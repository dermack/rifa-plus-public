function NumeroGrade({ numero, status, onClick, selecionado }) {
  let statusStyle = '';

  if (selecionado && status === 'D') {
    // Estilo quando selecionado
    statusStyle = 'bg-blue-500 border-blue-700 text-white shadow-md scale-105';
  } else {
    switch (status) {
      case 'D':
        statusStyle = 'bg-gray-100 border-gray-400 text-gray-700 hover:bg-gray-300';
        break;
      case 'R':
        statusStyle = 'bg-yellow-100 border-yellow-500 text-yellow-800 cursor-not-allowed opacity-70';
        break;
      case 'V':
        statusStyle = 'bg-red-100 border-red-500 text-red-800 cursor-not-allowed opacity-50';
        break;
      default:
        statusStyle = 'bg-gray-100 border-gray-400 text-gray-700';
    }
  }

  return (
    <button
      onClick={() => status === 'D' && onClick(numero)}
      disabled={status !== 'D'}
      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-2 font-semibold text-sm sm:text-base flex items-center justify-center transition-all duration-200 ease-in-out shadow-sm ${statusStyle}`}
    >
      {numero}
    </button>
  );
}

export default NumeroGrade;
