function formatField(id, value) {
  const length = String(value.length).padStart(2, '0');
  return `${id}${length}${value}`;
}

export function gerarPayloadPix({ chave, valor, nomeRecebedor, cidade, descricao = '' }) {
  // IDs de acordo com padrão EMV do Banco Central
  const payloadFormatIndicator = formatField('00', '01');
  const merchantAccountInfo = formatField('26',
    formatField('00', 'BR.GOV.BCB.PIX') +
    formatField('01', chave) +
    (descricao ? formatField('02', descricao) : '')
  );
  const merchantCategoryCode = formatField('52', '0000');
  const transactionCurrency = formatField('53', '986'); // Real
  const transactionAmount = valor ? formatField('54', valor.toFixed(2)) : '';
  const countryCode = formatField('58', 'BR');
  const merchantName = formatField('59', nomeRecebedor.toUpperCase().substring(0, 25));
  const merchantCity = formatField('60', cidade.toUpperCase().substring(0, 15));
  const additionalDataField = formatField('62',
    formatField('05', '***')
  );

  const dataSemCRC16 =
    payloadFormatIndicator +
    merchantAccountInfo +
    merchantCategoryCode +
    transactionCurrency +
    transactionAmount +
    countryCode +
    merchantName +
    merchantCity +
    additionalDataField +
    '6304'; // campo do CRC, ainda sem valor

  const crc16 = calcularCRC16(dataSemCRC16);
  return dataSemCRC16 + crc16;
}

function calcularCRC16(payload) {
  let polinomio = 0x1021;
  let resultado = 0xFFFF;

  for (let i = 0; i < payload.length; i++) {
    resultado ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((resultado << 1) & 0x10000) {
        resultado = ((resultado << 1) ^ polinomio) & 0xFFFF;
      } else {
        resultado = (resultado << 1) & 0xFFFF;
      }
    }
  }

  return resultado.toString(16).toUpperCase().padStart(4, '0');
}
