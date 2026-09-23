import json
from src.config import DOCTOR_PERSONA, generate_gemini_text

class CarouselWriter:
    """Agente responsável por roteirizar carrosséis de 4 a 8 slides e gerar legendas completas no tom humanizado/acessível."""

    def generate_carousel(self, theme_title: str, theme_angle: str = "") -> dict:
        """Gera o roteiro completo de um carrossel (4 a 8 slides) + legenda formatada."""
        
        prompt = f"""
{DOCTOR_PERSONA}

Você é um mestre em copywriting para Instagram focado em saúde e medicina humanizada.
Sua missão é criar um CARROSSEL COMPLETO (entre 4 e 8 slides) e uma LEGENDA INCRÍVEL sobre o tema abaixo:

TEMA: {theme_title}
{f'ÂNGULO/ABORDAGEM: {theme_angle}' if theme_angle else ''}

REGRAS DOS SLIDES DO CARROSSEL:
- Slide 1 (CAPA): Título impactante (gancho em até 10 palavras que gere curiosidade ou identificação imediata) + subtítulo atrativo.
- Slides 2 a N-1 (CONTEÚDO): Explicações diretas em pontos-chave (máximo 30 a 40 palavras por slide para caber perfeitamente na tela do celular sem poluição visual). Use negritos conceituais e tópicos claros.
- Slide N (CTA FINAL): Chamada para ação empática (ex: "Salve para ver depois", "Envie para quem precisa cuidar do coração", "Deixe sua dúvida nos comentários").

REGRAS DA LEGENDA:
- Escreva em tom educativo, acolhedor e acessível.
- Introdução que conecta o leitor com a vida real.
- Explicação complementar sem usar termos técnicos complexos.
- Chamada para interação e hashtags estratégicas de cardiologia e estilo de vida.

Responda EXCLUSIVAMENTE em formato JSON com a seguinte estrutura:
{{
  "tema": "{theme_title}",
  "total_slides": 6,
  "slides": [
    {{
      "numero": 1,
      "tipo": "Capa",
      "titulo": "Título Curioso ou Impactante",
      "subtitulo": "Subtítulo engajador",
      "dica_visual": "Sugestão de cor de fundo, ilustração ou ícone"
    }},
    {{
      "numero": 2,
      "tipo": "Conteúdo",
      "titulo": "Título Curto do Slide",
      "texto": "Texto direto e fluido em tópicos ou frases curtas.",
      "dica_visual": "Sugestão visual para o slide"
    }},
    {{
      "numero": 6,
      "tipo": "CTA Final",
      "titulo": "Cuidar do Coração é um Ato Diário",
      "texto": "Salve este post para consultar depois e compartilhe com alguém que você ama.",
      "dica_visual": "Ícone de salvar ou compartilhar"
    }}
  ],
  "legenda": "Texto completo da legenda do post com parágrafos bem espaçados e emojis...",
  "hashtags": ["#cardiologia", "#saudecardiaca", "#medicinahumanizada", "#estilodevida", "#prevencao"]
}}
        """

        raw_text = generate_gemini_text(prompt)

        # Limpa blocos de código markdown
        cleaned_text = raw_text.strip()
        if cleaned_text.startswith("```"):
            cleaned_text = cleaned_text.split("```")[1]
            if cleaned_text.startswith("json"):
                cleaned_text = cleaned_text[4:].strip()
            cleaned_text = cleaned_text.strip()

        try:
            return json.loads(cleaned_text)
        except json.JSONDecodeError:
            return {
                "tema": theme_title,
                "total_slides": 4,
                "slides": [
                    {
                        "numero": 1,
                        "tipo": "Capa",
                        "titulo": theme_title,
                        "subtitulo": "O que você precisa saber hoje.",
                        "dica_visual": "Ilustração clean médica"
                    },
                    {
                        "numero": 2,
                        "tipo": "Conteúdo",
                        "titulo": "A Importância da Prevenção",
                        "texto": "Pequenas mudanças diárias geram grandes impactos na sua saúde cardiovascular.",
                        "dica_visual": "Ícone de coração saudável"
                    },
                    {
                        "numero": 3,
                        "tipo": "Conteúdo",
                        "titulo": "Hábitos Simples que Protegem",
                        "texto": "1. Caminhada diária de 30 min.\n2. Controle do estresse.\n3. Boa qualidade de sono.",
                        "dica_visual": "Lista em tópicos"
                    },
                    {
                        "numero": 4,
                        "tipo": "CTA Final",
                        "titulo": "Gostou da dica?",
                        "texto": "Compartilhe este post com amigos e familiares!",
                        "dica_visual": "Ícone de aviãozinho de compartilhamento"
                    }
                ],
                "legenda": f"Você já parou para pensar sobre {theme_title}? Cuidar da saúde é uma decisão diária!",
                "hashtags": ["#cardiologia", "#saude", "#prevencao"]
            }
