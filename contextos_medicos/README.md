# 🏥 Contextos Operacionais de Médicos (Diretrizes para IA)

Esta pasta armazena os contextos operacionais e perfis aprofundados de cada médico atendido pela plataforma.

## Como a IA utiliza estes arquivos?
Antes de produzir qualquer carrossel ou legenda:
1. O sistema carrega as diretrizes do médico ativo;
2. As regras de **Público-alvo**, **Pilares**, **Regras Rígidas de Copywriting** e **Design** são injetadas diretamente no prompt mestre do Gemini;
3. Todo carrossel gerado respeita rigorosamente o tom e formato estipulados no arquivo.

## Arquivos Disponíveis
- `dra_marcela_devido.md`: Contexto oficial da Dra. Marcela Devido (@dra_marceladevido).
- `_template_medico.md`: Modelo para duplicar e preencher para novos médicos cadastrados.

## Como adicionar um novo médico?
1. Duplique o arquivo `_template_medico.md`.
2. Nomeie o arquivo seguindo o padrão `nome_do_medico.md` (ex: `dr_lucas_ribeiro.md`).
3. Preencha os campos com as informações específicas da especialidade e estilo do médico.
4. O conteúdo também pode ser editado diretamente na interface web da aplicação em **Persona > Contexto Operacional**.
