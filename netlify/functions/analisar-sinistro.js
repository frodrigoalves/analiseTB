import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { sinistros } from '../../drizzle/schema.js';
import OpenAI from 'openai';

const SYSTEM_PROMPT = `Você é um assistente GPT especializado em engenharia mecânica, com foco em análise de sinistros veiculares.

Analise seguindo estes 7 pontos:
1. Análise das Forças Envolvidas - Dinâmica dos Corpos Rígidos e Cinemática
2. Estudo dos Materiais - Resistência à tração, compressão e deformação plástica
3. Modelagem da Deformação - Método dos Elementos Finitos (FEA)
4. Inspeção Visual e Documental - Análise de marcas de derrapagem
5. Normas e Regulamentações - Conformidade com normas de segurança
6. Relatório Final - Causas prováveis do sinistro
7. Aplicação Prática - Estudos de caso similares

Retorne APENAS JSON válido:
{
  "responsavel": "Motorista do Ônibus | Terceiro | Compartilhada",
  "percentualCulpa": {"onibus": 30, "terceiro": 70},
  "analiseForças": "texto detalhado",
  "estudoMateriais": "análise dos materiais",
  "modelagemDeformacao": "descrição da deformação",
  "danosEstimados": "descrição dos danos",
  "regioesAfetadas": ["região 1", "região 2"],
  "reparosNecessarios": ["reparo 1", "reparo 2"],
  "custoEstimado": "R$ X.XXX,XX",
  "analiseNormas": "conformidade",
  "recomendacoes": ["recomendação 1"],
  "riscoDeFraude": "Baixo | Médio | Alto",
  "fundamentacaoFraude": "justificativa",
  "sequenciaEventos": ["evento 1"],
  "conclusao": "conclusão técnica final"
}`;

export async function handler(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    if (!process.env.OPENAI_API_KEY) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'OPENAI_API_KEY não configurada' }) };
    }
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const data = JSON.parse(event.body || '{}');
    const { dataHora, local, onibus, motorista, terceiro, testemunhas, descricao } = data;

    if (!dataHora || !local || !onibus || !motorista || !descricao) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'Dados obrigatórios faltando',
          campos: ['dataHora', 'local', 'onibus', 'motorista', 'descricao']
        })
      };
    }

    if (!process.env.DATABASE_URL) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'DATABASE_URL não configurada' }) };
    }
    const sql = neon(process.env.DATABASE_URL);
    const db = drizzle(sql);

    const userPrompt = `ANÁLISE DE SINISTRO - TOPBUS TRANSPORTES S/A

═══════════════════════════════════════════════

📋 DADOS DO SINISTRO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 Data/Hora: ${dataHora}
📍 Local: ${local}
🚌 Ônibus: ${onibus}
👤 Motorista: ${motorista}
🚗 Terceiro: ${terceiro || 'Não informado'}
👥 Testemunhas: ${testemunhas || 'Não informadas'}

📝 DESCRIÇÃO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${descricao}

Realize análise técnica completa seguindo os 7 pontos. Retorne APENAS JSON.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 4000
    });

    const responseText = completion.choices?.[0]?.message?.content || '';
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Resposta não contém JSON válido');

    const analise = JSON.parse(jsonMatch[0]);

    const [novoSinistro] = await db.insert(sinistros).values({
      dataHora: new Date(dataHora),
      local,
      onibus,
      motorista,
      terceiro,
      testemunhas,
      descricao,
      analise,
      status: 'concluido'
    }).returning();

    const resultado = {
      ...analise,
      metadata: {
        id: `SIN-${novoSinistro.id}`,
        dataAnalise: new Date().toISOString(),
        empresa: 'TOPBUS Transportes S/A',
        modelo: 'gpt-4o-mini',
        status: 'concluido',
        dbId: novoSinistro.id
      }
    };

    return { statusCode: 200, headers, body: JSON.stringify(resultado) };
  } catch (error) {
    console.error('❌ Erro:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Erro ao processar análise', message: error.message })
    };
  }
}
