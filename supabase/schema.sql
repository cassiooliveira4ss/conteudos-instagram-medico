-- ==============================================================================
-- Schema SQL para o Banco de Dados do Supabase
-- Sistema de Automação de Conteúdos Instagram Médico
-- ==============================================================================

-- 1. Habilita extensão para geração de UUIDs
create extension if not exists "uuid-ossp";

-- 2. Tabela de Persona Médica (com Brandbook e Voice-DNA)
create table if not exists public.personas (
  id uuid primary key default uuid_generate_v4(),
  nome text not null default 'Dr. Médico',
  crm_rqe text not null default 'CRM 12345/UF • RQE 6789',
  especialidade text not null default 'Cardiologia',
  subespecialidade text default 'Prevenção & Saúde Humanizada',
  handle_instagram text not null default '@drmedico',
  tom_de_voz text default 'Educativo, acolhedor, empático, claro e acessível sem termos técnicos complexos.',
  diretrizes_eticas text default 'Total conformidade com o CFM e CODAME. Sem promessas milagrosas ou diagnósticos presuntivos.',
  paleta_padrao jsonb default '{"id": "clean-clinical-white", "nome": "Clean Clinical White", "bgDark": false, "bgPrimary": "#FFFFFF", "bgCard": "#F8FAFC", "accentPrimary": "#0284C7", "accentSecondary": "#D97706", "textPrimary": "#0F172A", "textSecondary": "#475569", "borderColor": "#E2E8F0"}'::jsonb,
  brandbook jsonb default '{"estilo_tipografico": "editorial_serif", "estilo_layout_favorito": "editorial_stamp", "densidade_texto": "equilibrado", "elementos_visuais": ["selo_serrilhado", "tarja_amarela"]}'::jsonb,
  voice_dna jsonb default '{"grau_formalidade": 2, "vocabulario_chave": ["rotina saudável", "prevenção", "qualidade de vida"], "palavras_proibidas": ["Descubra o segredo", "Você sabia?", "O milagre", "Arraste para o lado para se surpreender"], "gatilhos_humanizacao": ["relato de consultório", "analogia simples"]}'::jsonb,
  referencias_visuais jsonb default '[]'::jsonb,
  exemplos_ouro jsonb default '[]'::jsonb,
  restricoes_negativas jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Tabela de Pautas Sugeridas e Cronograma Mensal
create table if not exists public.pautas (
  id uuid primary key default uuid_generate_v4(),
  persona_id text default null,
  titulo text not null,
  pilar text not null,
  por_que_engaja text not null,
  resumo_angulo text not null,
  especialidade text default 'Cardiologia',
  status text default 'sugerida', -- sugerida | agendada | em_producao | concluida
  data_agendada date default null,
  horario_sugerido text default '18:00',
  objetivo_metrica text default 'consciencia',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Tabela de Carrosséis e Posts Gerados (com Kanban e Feedback)
create table if not exists public.carrossels (
  id uuid primary key default uuid_generate_v4(),
  persona_id text default null,
  tema text not null,
  angulo text default '',
  especialidade text default 'Cardiologia',
  total_slides integer not null default 6,
  slides jsonb not null default '[]'::jsonb,
  legenda text default '',
  hashtags jsonb default '[]'::jsonb,
  paleta jsonb not null default '{}'::jsonb,
  status_kanban text default 'fazendo', -- a_fazer | fazendo | feito
  feedback jsonb default null,
  exportado_em timestamp with time zone default null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Índices para consultas rápidas
create index if not exists idx_carrossels_created_at on public.carrossels (created_at desc);
create index if not exists idx_carrossels_status_kanban on public.carrossels (status_kanban);
create index if not exists idx_pautas_created_at on public.pautas (created_at desc);
create index if not exists idx_pautas_data_agendada on public.pautas (data_agendada);

-- Políticas RLS (Row Level Security) abertas para leitura/escrita com chave anon
alter table public.personas enable row level security;
alter table public.pautas enable row level security;
alter table public.carrossels enable row level security;

create policy "Permitir acesso total a personas" on public.personas for all using (true) with check (true);
create policy "Permitir acesso total a pautas" on public.pautas for all using (true) with check (true);
create policy "Permitir acesso total a carrossels" on public.carrossels for all using (true) with check (true);

