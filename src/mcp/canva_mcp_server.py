import os
import sys
import json
import requests
from dotenv import load_dotenv

load_dotenv()

CANVA_CLIENT_ID = os.getenv("CANVA_CLIENT_ID")
CANVA_CLIENT_SECRET = os.getenv("CANVA_CLIENT_SECRET")
CANVA_ACCESS_TOKEN = os.getenv("CANVA_ACCESS_TOKEN")

CANVA_API_BASE_URL = "https://api.canva.com/v1"

class CanvaMCPServer:
    """Servidor MCP para integração direta com a API do Canva (Canva Connect API)."""

    def check_connection(self) -> dict:
        """Verifica o status de conexão com a API do Canva."""
        if not CANVA_CLIENT_ID or CANVA_CLIENT_ID == "seu_client_id_canva":
            return {
                "status": "unconfigured",
                "message": "Chaves do Canva (CANVA_CLIENT_ID / CANVA_CLIENT_SECRET) não configuradas no .env",
                "auth_url": "https://www.canva.dev/"
            }
        
        if not CANVA_ACCESS_TOKEN:
            return {
                "status": "pending_oauth",
                "message": "App configurado no .env! Pendente autorização OAuth com a sua conta do Canva.",
                "auth_url": f"https://www.canva.com/api/oauth/v1/authorize?response_type=code&client_id={CANVA_CLIENT_ID}&scope=design:content:read%20design:content:write"
            }

        return {
            "status": "connected",
            "message": "Conectado com sucesso à sua conta do Canva via API Oficial!"
        }

    def create_design_from_carousel(self, carousel_data: dict) -> dict:
        """
        Envia o carrossel gerado direto para a API do Canva para criar um novo design
        na conta do usuário.
        """
        status_info = self.check_connection()
        if status_info["status"] != "connected":
            # Retorna o status informando os passos para autorizar
            return {
                "success": False,
                "status": status_info["status"],
                "message": status_info["message"],
                "auth_url": status_info.get("auth_url", ""),
                "carousel": carousel_data
            }

        headers = {
            "Authorization": f"Bearer {CANVA_ACCESS_TOKEN}",
            "Content-Type": "application/json"
        }

        # Payload para a API do Canva Connect (/v1/designs)
        payload = {
            "title": f"Carrossel: {carousel_data.get('tema', 'Post Médico')}",
            "design_type": "instagram_post_carousel",
            "asset_ids": []
        }

        try:
            response = requests.post(f"{CANVA_API_BASE_URL}/designs", headers=headers, json=payload)
            if response.status_code in (200, 201):
                res_json = response.json()
                return {
                    "success": True,
                    "design_id": res_json.get("design", {}).get("id"),
                    "edit_url": res_json.get("design", {}).get("url"),
                    "message": "Design criado direto na sua conta do Canva com sucesso!"
                }
            else:
                return {
                    "success": False,
                    "error": response.text,
                    "message": f"Erro na API do Canva: {response.status_code}"
                }
        except Exception as e:
            return {"success": False, "error": str(e)}

if __name__ == "__main__":
    server = CanvaMCPServer()
    print(json.dumps(server.check_connection(), indent=2, ensure_ascii=False))
