import os
import sys
import json

# Garante suporte a UTF-8 no terminal Windows
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

# Adiciona o diretório raiz ao PYTHONPATH
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.prompt import Prompt, Confirm

from src.config import GEMINI_API_KEY
from src.agents.trend_researcher import TrendResearcher
from src.agents.carousel_writer import CarouselWriter
from src.integrations.canva_connector import CanvaConnector

console = Console(force_terminal=True)

def print_header():
    console.print(
        Panel.fit(
            "[bold red]❤️ AGENTES DE IA - CONTEÚDO MÉDICO INSTAGRAM[/bold red]\n"
            "[dim]Cardiologia & Saúde Humanizada | Roteiros & Automação Canva[/dim]",
            border_style="red"
        )
    )

def check_api_key():
    if not GEMINI_API_KEY or GEMINI_API_KEY == "sua_chave_gemini_aqui":
        console.print(
            Panel(
                "[bold yellow]⚠️ ATENÇÃO: Chave da API do Gemini não encontrada![/bold yellow]\n\n"
                "Para utilizar os agentes de IA:\n"
                "1. Abra o arquivo [bold cyan].env[/bold cyan] na raiz deste projeto.\n"
                "2. Adicione sua chave: [bold green]GEMINI_API_KEY=sua_chave_real_aqui[/bold green]\n"
                "3. Você pode obter uma chave gratuita no [bold white]Google AI Studio[/bold white] (aistudio.google.com).",
                border_style="yellow"
            )
        )
        return False
    return True

def display_suggestions(suggestions: list[dict]):
    table = Table(title="💡 Pautas Sugeridas para o Mês", show_lines=True, header_style="bold magenta")
    table.add_column("#", style="cyan", justify="center")
    table.add_column("Título do Tema", style="bold white", width=35)
    table.add_column("Pilar", style="yellow")
    table.add_column("Por que Engaja?", style="dim white")

    for idx, item in enumerate(suggestions, 1):
        table.add_row(
            str(idx),
            item.get("titulo", ""),
            item.get("pilar", ""),
            item.get("por_que_engaja", "")
        )

    console.print(table)

def display_carousel_result(carousel_data: dict):
    console.print("\n[bold green]✅ CARROSSEL ROTEIRIZADO COM SUCESSO![/bold green]\n")
    
    tema = carousel_data.get("tema", "")
    console.print(f"[bold cyan]Tema:[/bold cyan] {tema}")
    console.print(f"[bold cyan]Total de Slides:[/bold cyan] {carousel_data.get('total_slides', len(carousel_data.get('slides', [])))}\n")

    # Exibe os slides
    for slide in carousel_data.get("slides", []):
        numero = slide.get("numero", 1)
        tipo = slide.get("tipo", "Conteúdo")
        titulo = slide.get("titulo", "")
        subtitulo = slide.get("subtitulo", "")
        texto = slide.get("texto", "")
        dica_visual = slide.get("dica_visual", "")

        content = f"[bold yellow]{titulo}[/bold yellow]\n"
        if subtitulo:
            content += f"[italic]{subtitulo}[/italic]\n\n"
        if texto:
            content += f"{texto}\n\n"
        if dica_visual:
            content += f"[dim cyan]🎨 Dica Visual para o Canva: {dica_visual}[/dim cyan]"

        border_color = "red" if tipo == "Capa" else ("green" if tipo == "CTA Final" else "blue")
        console.print(Panel(content, title=f"Slide {numero} [{tipo}]", border_style=border_color))

    # Exibe a legenda
    console.print("\n" + "="*50)
    console.print("[bold red]📝 LEGENDA PARA O INSTAGRAM[/bold red]")
    console.print("="*50 + "\n")
    console.print(carousel_data.get("legenda", ""))

    hashtags = " ".join(carousel_data.get("hashtags", []))
    if hashtags:
        console.print(f"\n[dim bold cyan]{hashtags}[/dim bold cyan]")

def save_and_export_canva(carousel_data: dict):
    # Salva versão JSON e TXT local
    os.makedirs("output", exist_ok=True)
    safe_title = "".join(c for c in carousel_data.get('tema', 'post') if c.isalnum() or c in (' ', '_', '-')).strip()
    safe_title = safe_title.replace(' ', '_')[:30]
    
    filename_json = f"output/carrossel_{safe_title}.json"
    with open(filename_json, "w", encoding="utf-8") as f:
        json.dump(carousel_data, f, ensure_ascii=False, indent=2)

    # Exporta para CSV do Canva
    canva = CanvaConnector()
    csv_file = canva.export_to_bulk_csv(carousel_data)

    console.print(
        Panel(
            f"[bold green]🎨 ARQUIVO GERADO PARA O CANVA COM SUCESSO![/bold green]\n\n"
            f"📄 [bold cyan]CSV para Criar em Lote:[/bold cyan] {csv_file}\n\n"
            f"[bold yellow]Passo a passo no Canva em 10 segundos:[/bold yellow]\n"
            f"1. Abra o seu template favorito de Carrossel no Canva.\n"
            f"2. No menu lateral do Canva, clique em [bold white]'Apps' -> 'Criar em lote' (Bulk Create)[/bold white].\n"
            f"3. Clique em [bold white]'Fazer upload de CSV'[/bold white] e selecione o arquivo gerado acima.\n"
            f"4. Conecte os campos (Título, Texto, Legenda) nos seus elementos do template.\n"
            f"5. Clique em [bold white]'Gerar páginas'[/bold white] e seu carrossel estará 100% pronto com seu design!",
            border_style="green"
        )
    )

def main():
    print_header()
    
    if not check_api_key():
        return

    while True:
        console.print("\n[bold yellow]MENU PRINCIPAL[/bold yellow]")
        console.print("1. 💡 Sugerir Pautas/Temas do Mês (Alto Engajamento)")
        console.print("2. ✍️ Roteirizar Carrossel sobre um Tema Específico")
        console.print("3. 🔄 Fluxo Completo (Sugerir -> Roteirizar -> Gerar para o Canva)")
        console.print("4. 🎨 Exportar Roteiro para o Canva (Criar em Lote CSV)")
        console.print("5. ❌ Sair")

        opcao = Prompt.ask("\nEscolha uma opção", choices=["1", "2", "3", "4", "5"], default="3")

        if opcao == "1":
            console.print("\n[bold status]🔍 Agente Pesquisador analisando pautas de alto engajamento...[/bold status]")
            researcher = TrendResearcher()
            suggestions = researcher.get_monthly_suggestions()
            display_suggestions(suggestions)

        elif opcao == "2":
            tema = Prompt.ask("\n[bold cyan]Digite o tema ou assunto do carrossel[/bold cyan]")
            angulo = Prompt.ask("[dim]Ângulo específico ou observação (opcional)[/dim]", default="")
            
            console.print(f"\n[bold status]✍️ Agente Roteirista gerando carrossel sobre '{tema}'...[/bold status]")
            writer = CarouselWriter()
            carousel = writer.generate_carousel(tema, angulo)
            display_carousel_result(carousel)

            if Confirm.ask("\nDeseja exportar este conteúdo para o Canva (Criar em Lote)?", default=True):
                save_and_export_canva(carousel)

        elif opcao == "3":
            console.print("\n[bold status]🔍 Agente Pesquisador analisando pautas de alto engajamento...[/bold status]")
            researcher = TrendResearcher()
            suggestions = researcher.get_monthly_suggestions()
            display_suggestions(suggestions)

            escolha = Prompt.ask(
                "\nEscolha o número do tema para roteirizar (ou 0 para cancelar)",
                choices=[str(i) for i in range(len(suggestions) + 1)],
                default="1"
            )

            if escolha != "0":
                item_escolhido = suggestions[int(escolha) - 1]
                tema = item_escolhido.get("titulo", "")
                angulo = item_escolhido.get("resumo_angulo", "")

                console.print(f"\n[bold status]✍️ Roteirizando carrossel para: '{tema}'...[/bold status]")
                writer = CarouselWriter()
                carousel = writer.generate_carousel(tema, angulo)
                display_carousel_result(carousel)

                if Confirm.ask("\nDeseja exportar este conteúdo para o Canva (Criar em Lote)?", default=True):
                    save_and_export_canva(carousel)

        elif opcao == "4":
            console.print("\n[bold status]🔍 Procurando carrosséis gerados recentemente...[/bold status]")
            os.makedirs("output", exist_ok=True)
            files = [f for f in os.listdir("output") if f.endswith(".json")]
            
            if not files:
                console.print("[yellow]Nenhum carrossel gerado encontrado em output/. Gere um primeiro na opção 2 ou 3![/yellow]")
            else:
                for idx, f in enumerate(files, 1):
                    console.print(f"{idx}. {f}")
                
                choice = Prompt.ask("Escolha o número do arquivo para exportar ao Canva", choices=[str(i) for i in range(1, len(files)+1)])
                selected_file = os.path.join("output", files[int(choice)-1])
                
                with open(selected_file, "r", encoding="utf-8") as f:
                    carousel = json.load(f)
                
                save_and_export_canva(carousel)

        elif opcao == "5":
            console.print("\n[bold green]Até logo! Cuide bem dos corações dos seus pacientes. ❤️[/bold green]")
            break

if __name__ == "__main__":
    main()
