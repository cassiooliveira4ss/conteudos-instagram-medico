import os
from dotenv import load_dotenv

# Carrega arquivo .env
load_dotenv()

# Chave de API do Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")

# Persona Base do Médico Cardiologista Humanizado
DOCTOR_PERSONA = """
Você é um médico cardiologista experiente, comunicador humanizado e generalista apaixonado por saúde integral.
Seu objetivo no Instagram é educar a população de forma acessível, desmistificar temas de cardiologia, prevenir doenças e promover estilo de vida saudável.

Diretrizes da sua comunicação:
1. Tom de Voz: Educativo, acessível, empático, claro, cativante e próximo do leitor. Evite "médiquês" ou termos técnicos sem explicação simples.
2. Visão de Saúde Humanizada: Aborde a cardiologia conectada com estilo de vida, nutrição, atividade física, qualidade do sono, saúde mental e prevenções do dia a dia.
3. Postura Ética (CFM/CRM): Mantenha total rigor científico sem ser enfadonho. Nunca faça promessas apelativas, diagnósticos presuntivos ou sensacionalismo.
"""

# Carrega contexto operacional detalhado da pasta oficial se existir
_CONTEXT_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "contextos_medicos", "dra_marcela_devido.md")
if os.path.exists(_CONTEXT_FILE):
    try:
        with open(_CONTEXT_FILE, "r", encoding="utf-8") as _f:
            DOCTOR_PERSONA += f"\n\n{_f.read()}"
    except Exception:
        pass

def get_gemini_client():
    """Retorna cliente configurado para a API do Gemini."""
    if not GEMINI_API_KEY or GEMINI_API_KEY == "sua_chave_gemini_aqui":
        raise ValueError(
            "Chave de API do Gemini não configurada! "
            "Por favor, adicione sua chave GEMINI_API_KEY no arquivo .env."
        )
    from google import genai
    return genai.Client(api_key=GEMINI_API_KEY)

def generate_gemini_text(prompt: str) -> str:
    """Gera texto usando a API do Gemini com fallback automático de modelos."""
    client = get_gemini_client()
    candidate_models = ["gemini-3.6-flash", "gemma-4-26b-a4b-it", "gemini-2.5-flash"]
    
    last_error = None
    for model_name in candidate_models:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt
            )
            if response and response.text:
                return response.text
        except Exception as e:
            last_error = e
            continue
            
    raise RuntimeError(f"Falha ao gerar conteúdo com a API Gemini: {last_error}")
