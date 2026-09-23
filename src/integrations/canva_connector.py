import os
import csv
import json
import requests
from dotenv import load_dotenv

load_dotenv()

CANVA_CLIENT_ID = os.getenv("CANVA_CLIENT_ID")
CANVA_CLIENT_SECRET = os.getenv("CANVA_CLIENT_SECRET")

class CanvaConnector:
    """Módulo de conexão e exportação para o Canva (Bulk Create CSV & Canva Connect API)."""

    def export_to_bulk_csv(self, carousel_data: dict, output_dir: str = "output/canva_bulk") -> str:
        """
        Exporta o carrossel gerado para um arquivo CSV formatado especificamente
        para a ferramenta 'Criar em Lote' (Bulk Create) do Canva.
        """
        os.makedirs(output_dir, exist_ok=True)
        
        safe_title = "".join(c for c in carousel_data.get('tema', 'post') if c.isalnum() or c in (' ', '_', '-')).strip()
        safe_title = safe_title.replace(' ', '_')[:30]
        csv_filename = os.path.join(output_dir, f"canva_lote_{safe_title}.csv")

        slides = carousel_data.get("slides", [])
        legenda = carousel_data.get("legenda", "")

        fieldnames = [
            "Slide_Numero",
            "Slide_Tipo",
            "Titulo_Slide",
            "Subtitulo_Slide",
            "Texto_Slide",
            "Dica_Visual",
            "Legenda_Post",
            "Handle"
        ]

        with open(csv_filename, "w", newline="", encoding="utf-8-sig") as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()

            for slide in slides:
                writer.writerow({
                    "Slide_Numero": f"Slide {slide.get('numero', '')}",
                    "Slide_Tipo": slide.get("tipo", ""),
                    "Titulo_Slide": slide.get("titulo", ""),
                    "Subtitulo_Slide": slide.get("subtitulo", ""),
                    "Texto_Slide": slide.get("texto", "").replace("\n", " "),
                    "Dica_Visual": slide.get("dica_visual", ""),
                    "Legenda_Post": legenda if slide.get("numero") == 1 else "",
                    "Handle": "@drmedico"
                })

        return csv_filename

    def get_api_auth_url(self) -> str:
        """Retorna o link de autorização OAuth2 para o usuário conectar a conta do Canva."""
        if not CANVA_CLIENT_ID:
            return ""
        
        redirect_uri = "http://localhost:8000/oauth/redirect"
        scope = "design:content:read design:content:write assets:read assets:write"
        
        auth_url = (
            f"https://www.canva.com/api/oauth/v1/authorize?"
            f"response_type=code&client_id={CANVA_CLIENT_ID}"
            f"&redirect_uri={redirect_uri}&scope={scope}"
        )
        return auth_url
