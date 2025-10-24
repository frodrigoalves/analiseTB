import { pgTable, serial, text, timestamp, json, integer } from 'drizzle-orm/pg-core';

export const sinistros = pgTable('sinistros', {
  id: serial('id').primaryKey(),
  dataHora: timestamp('data_hora').notNull(),
  local: text('local').notNull(),
  onibus: text('onibus').notNull(),
  motorista: text('motorista').notNull(),
  terceiro: text('terceiro'),
  testemunhas: text('testemunhas'),
  descricao: text('descricao').notNull(),
  arquivos: json('arquivos'),
  analise: json('analise'),
  status: text('status').default('pendente'),
  criadoEm: timestamp('criado_em').defaultNow(),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const arquivos = pgTable('arquivos', {
  id: serial('id').primaryKey(),
  sinistroId: integer('sinistro_id').references(() => sinistros.id),
  nomeArquivo: text('nome_arquivo').notNull(),
  urlArquivo: text('url_arquivo').notNull(),
  tamanho: integer('tamanho'),
  tipo: text('tipo'),
  criadoEm: timestamp('criado_em').defaultNow()
});

