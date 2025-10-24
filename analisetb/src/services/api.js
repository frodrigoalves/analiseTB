const API_URL = '/.netlify/functions';

export const analisarSinistro = async (formData) => {
  const response = await fetch(`${API_URL}/analisar-sinistro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dataHora: formData.dataHora,
      local: formData.local,
      onibus: formData.onibus,
      motorista: formData.motorista,
      terceiro: formData.terceiro,
      testemunhas: formData.testemunhas,
      descricao: formData.descricao
    })
  });

  if (!response.ok) {
    let errorMsg = 'Erro ao analisar sinistro';
    try {
      const err = await response.json();
      errorMsg = err.message || err.error || errorMsg;
    } catch {}
    throw new Error(errorMsg);
  }

  return response.json();
};

export const listarSinistros = async () => {
  const response = await fetch(`${API_URL}/listar-sinistros`);
  if (!response.ok) throw new Error('Erro ao listar sinistros');
  return response.json();
};

export const checkHealth = async () => {
  const response = await fetch(`${API_URL}/health`);
  return response.json();
};

