import React, { useState, useEffect } from 'react';
import { ClipboardCopy } from 'lucide-react';
import { gerarPayloadPix } from '../../../backend/utils/gerarPayloadPix';
import QRCode from 'qrcode';

function CheckoutPix({ chave, valor, nomeRecebedor, cidade }) {
  const [qrUrl, setQrUrl] = useState('');
  const [payloadPix, setPayloadPix] = useState('');
  const [copiado, setCopiado] = useState(false);


  useEffect(() => {
    if (!chave || !valor) return;

    const amountNum = Number(valor);
    if (isNaN(amountNum) || amountNum <= 0) return;

    const payload = gerarPayloadPix({
      chave,
      valor: amountNum,
      nomeRecebedor,
      cidade,
      descricao: 'Pagamento da rifa',
    });

    setPayloadPix(payload);

    QRCode.toDataURL(payload).then((url) => {
      setQrUrl(url);
    });
  }, [chave, valor, nomeRecebedor, cidade]);

  return (
    <div className="text-center p-4">
      <h2 className="text-xl font-semibold mb-2">Escaneie para pagar via Pix</h2>
      {qrUrl ? (
        <img src={qrUrl} alt="QR Code Pix" className="mx-auto w-46 h-46" />
      ) : (
        <p>Gerando QR...</p>
      )}
      <p className="mt-4 font-semibold mb-3 ">Copia e Cola:</p>

      <div className="flex items-center gap-2 w-full bg-gray-100 rounded border px-2 py-1">
        <input
            type="text"
            value={payloadPix}
            readOnly
            // CORREÇÃO APLICADA AQUI:
            className="flex-1 bg-transparent text-sm outline-none text-gray-700 
                      min-w-0 truncate" 
            // -------------------------
        />
        <button
            onClick={() => {
                navigator.clipboard.writeText(payloadPix);
                setCopiado(true);
                setTimeout(() => setCopiado(false), 2000);
            }}
            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 bg-blue-100 hover:bg-blue-200 
                      px-4 py-2 rounded transition-all text-sm whitespace-nowrap"
        >
            <ClipboardCopy className="w-4 h-4" />
            {copiado ? 'Copiado!' : 'Copiar'}
        </button>
      </div>
    </div>
  );
}

export default CheckoutPix;
