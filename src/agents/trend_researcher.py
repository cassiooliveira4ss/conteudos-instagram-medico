import json
from src.config import DOCTOR_PERSONA, generate_gemini_text

class TrendResearcher:
    """Agente responsável por pesquisar e sugerir pautas mensais de alto engajamento em cardiologia e saúde humanizada."""
    
    def get_monthly_suggestions(self, month_context: str = "este mês") -> list[dict]:
        """Gera uma lista estruturada com 6 sugestões de pautas de alto engajamento."""
        
        prompt = f"""
{DOCTOR_PERSONA}

Você é um estrategista de conteúdo para Instagram médico.
Sua tarefa é sugerir 6 temas/pautas de ALTO ENGAJAMENTO sobre Cardiologia e Saúde Humanizada para {month_context}.

Estes temas devem misturar:
- Dúvidas frequentes de consultório que as pessoas têm receio de perguntar.
- Mitos populares sobre o coração, café, exercícios, colesterol ou pressão.
- O impacto do estilo de vida (estresse, sono, ansiedade, alimentação) na saúde cardíaca.
- O médico como um ser humano acessível trazendo dicas práticas de prevenção.

Responda EXCLUSIVAMENTE em formato JSON (uma lista de objetos) com a seguinte estrutura para cada tema:
[
  {{
    "id": 1,
    "titulo": "Título provocativo/curioso do tema",
    "pilar": "Educativo | Mito vs Verdade | Prevenção | Estilo de Vida | Bastidores/Humanizado",
    "por_que_engaja": "Explicação curta do gatilho de curiosidade ou utilidade pública deste post",
    "resumo_angulo": "Como abordar o assunto em 2 frases simples"
  }}
]
        """

        raw_text = generate_gemini_text(prompt)

        # Limpa formatação markdown de código se o modelo responder em ```json ... ```
        cleaned_text = raw_text.strip()
        if cleaned_text.startswith("```"):
            cleaned_text = cleaned_text.split("```")[1]
            if cleaned_text.startswith("json"):
                cleaned_text = cleaned_text[4:].strip()
            cleaned_text = cleaned_text.strip()

        try:
            return json.loads(cleaned_text)
        except json.JSONDecodeError:
            return [{
                "id": 1,
                "titulo": "Dores no Peito: Quando é Ansiedade e Quando é o Coração?",
                "pilar": "Educativo / Prevenção",
                "por_que_engaja": "Dúvida universal que gera alto compartilhamento entre familiares.",
                "resumo_angulo": "Diferenciar de forma simples os sintomas emocionais dos sinais de alerta cardiovascular."
            }]
