import React, { useState } from 'react';
import { Camera, FileText, Upload, AlertCircle, CheckCircle, Clock, User, Car, MapPin, Send, Settings } from 'lucide-react';

export default function App() {
  const [step, setStep] = useState(1);
  const [showConfig, setShowConfig] = useState(false);
  const [apiConfig, setApiConfig] = useState({
    apiKey: process.env.REACT_APP_OPENAI_API_KEY || '',
    model: 'gpt-4'
  });

  const [formData, setFormData] = useState({
    dataHora: '',
    local: '',
    onibus: '',
    motorista: '',
    terceiro: '',
    testemunhas: '',
    descricao: '',
    arquivos: []
  });

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFilesChange = e => {
    setFormData(prev => ({ ...prev, arquivos: [...e.target.files] }));
  };

  const sendToGPT = async () => {
    const prompt = `�� Análise técnica de sinistro:\n\n${JSON.stringify(formData, null, 2)}\n\nUse os critérios técnicos definidos.`;
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiConfig.apiKey}`
      },
      body: JSON.stringify({
        model: apiConfig.model,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await response.json();
    alert('Resposta do GPT:\n' + data.choices[0].message.content);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto font-sans">
      <h1 className="text-3xl font-bold mb-4">TOPBUS - Análise de Sinistros</h1>
      {step === 1 && (
        <div className="space-y-3">
          <label>Data/Hora: <input name="dataHora" type="datetime-local" onChange={handleInputChange} /></label>
          <label>Local: <input name="local" onChange={handleInputChange} /></label>
          <label>Ônibus: <input name="onibus" onChange={handleInputChange} /></label>
          <label>Motorista: <input name="motorista" onChange={handleInputChange} /></label>
          <label>Terceiro envolvido: <input name="terceiro" onChange={handleInputChange} /></label>
          <label>Testemunhas: <input name="testemunhas" onChange={handleInputChange} /></label>
          <label>Descrição: <textarea name="descricao" onChange={handleInputChange}></textarea></label>
          <button onClick={() => setStep(2)}>Próximo</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <input type="file" multiple onChange={handleFilesChange} />
          <button onClick={() => setStep(3)}>Analisar</button>
        </div>
      )}

      {step === 3 && (
        <div>
          <button onClick={sendToGPT} className="bg-blue-600 text-white px-8 py-3 rounded-lg">Enviar para Análise</button>
          <button onClick={() => setStep(1)} className="ml-4">Nova Análise</button>
        </div>
      )}

      <button className="absolute top-4 right-4" onClick={() => setShowConfig(!showConfig)}><Settings /></button>
      {showConfig && (
        <div className="p-4 bg-gray-100 rounded shadow">
          <label>API Key: <input type="password" value={apiConfig.apiKey} onChange={e => setApiConfig({...apiConfig, apiKey: e.target.value})} /></label>
          <label>Modelo: <input value={apiConfig.model} onChange={e => setApiConfig({...apiConfig, model: e.target.value})} /></label>
        </div>
      )}
    </div>
  );
}
