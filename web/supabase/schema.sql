-- ==============================================================================
-- Schema SQL para o Banco de Dados do Supabase
-- Sistema de Automação de Conteúdos Instagram Médico
-- ==============================================================================

create extension if not exists "uuid-ossp";

create table if not exists public.personas (
  id uuid primary key default uuid_generate_v4(),
  nome text not null default 'Dr. Médico',
  crm_rqe text not null default 'CRM 12345/UF • RQE 6789',
  especialidade text not null default 'Cardiologia',
  subespecialidade text default 'Prevenção & Saúde Humanizada',
  handle_instagram text not null default '@drmedico',
  tom_de_voz text default 'Educativo, acolhedor, empático, claro e acessível sem termos técnicos complexos.',
  diretrizes_eticas text default 'Total conformidade com o CFM e CODAME. Sem promessas milagrosas ou diagnósticos presuntivos.',
  paleta_padrao jsonb default '{"id": "cardio-navy", "nome": "Cardio Deep Navy", "bgDark": true, "bgPrimary": "#0B192C", "bgCard": "#152238", "accentPrimary": "#E63946", "accentSecondary": "#D4AF37", "textPrimary": "#F8F9FA", "textSecondary": "#94A3B8", "borderColor": "#1E3E62"}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.pautas (
  id uuid primary key default uuid_generate_v4(),
  titulo text not null,
  pilar text not null,
  por_que_engaja text not null,
  resumo_angulo text not null,
  especialidade text default 'Cardiologia',
  status text default 'sugerida',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.carrossels (
  id uuid primary key default uuid_generate_v4(),
  tema text not null,
  angulo text default '',
  especialidade text default 'Cardiologia',
  total_slides integer not null default 6,
  slides jsonb not null default '[]'::jsonb,
  legenda text default '',
  hashtags jsonb default '[]'::jsonb,
  paleta jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_carrossels_created_at on public.carrossels (created_at desc);
create index if not exists idx_pautas_created_at on public.pautas (created_at desc);

alter table public.personas enable row level security;
alter table public.pautas enable row level security;
alter table public.carrossels enable row level security;

create policy "Permitir acesso total a personas" on public.personas for all using (true) with check (true);
create policy "Permitir acesso total a pautas" on public.pautas for all using (true) with check (true);
create policy "Permitir acesso total a carrossels" on public.carrossels for all using (true) with check (true);
