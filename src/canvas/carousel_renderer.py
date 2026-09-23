import os
import sys
import math

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass
from PIL import Image, ImageDraw, ImageFont
from reportlab.pdfgen import canvas as pdf_canvas

# Configuração de Cores (Paleta Vascular Rhythm)
NAVY_DARK = (11, 25, 44)       # #0B192C
NAVY_MID = (30, 62, 98)        # #1E3E62
WHITE_PLATINUM = (248, 249, 250) # #F8F9FA
CARD_BG = (255, 255, 255)      # #FFFFFF
RED_CRIMSON = (230, 57, 70)    # #E63946
TEXT_DARK = (30, 41, 59)       # #1E293B
TEXT_MUTED = (100, 116, 139)   # #64748B
GOLD_ACCENT = (212, 175, 55)   # #D4AF37

FONT_PATH_BOLD = "C:/Windows/Fonts/segoeuib.ttf"
FONT_PATH_REGULAR = "C:/Windows/Fonts/segoeui.ttf"
FONT_PATH_LIGHT = "C:/Windows/Fonts/segoeuil.ttf"

def get_font(size, bold=False, light=False):
    path = FONT_PATH_BOLD if bold else (FONT_PATH_LIGHT if light else FONT_PATH_REGULAR)
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()

def draw_header(draw, slide_num, tag_text, is_dark=False):
    font_tag = get_font(20, bold=True)
    font_num = get_font(20, light=True)
    color_tag = RED_CRIMSON if is_dark else RED_CRIMSON
    color_num = WHITE_PLATINUM if is_dark else TEXT_MUTED

    draw.text((80, 80), tag_text.upper(), fill=color_tag, font=font_tag)
    draw.text((1000, 80), f"0{slide_num} / 06", fill=color_num, font=font_num, anchor="ra")
    
    # Linha divisória sutil
    line_color = (255, 255, 255, 40) if is_dark else (226, 232, 240)
    draw.line([(80, 120), (1000, 120)], fill=line_color, width=2)

def draw_footer(draw, is_dark=False):
    font_footer = get_font(18, light=True)
    color = (255, 255, 255, 120) if is_dark else TEXT_MUTED
    draw.text((80, 990), "@drmedico • Cardiologia & Saúde Humanizada", fill=color, font=font_footer)
    draw.line([(80, 960), (1000, 960)], fill=(255, 255, 255, 30) if is_dark else (226, 232, 240), width=1)

def create_slide_1():
    """Slide 1: Capa Impactante"""
    img = Image.new("RGB", (1080, 1080), NAVY_DARK)
    draw = ImageDraw.Draw(img)

    # Anéis concêntricos decorativos de fundo
    center = (900, 200)
    for r in range(100, 700, 100):
        draw.ellipse([center[0]-r, center[1]-r, center[0]+r, center[1]+r], outline=(30, 62, 98, 80), width=2)

    draw_header(draw, 1, "Cardiologia & Saúde Humanizada", is_dark=True)

    # Título Principal
    f_title = get_font(52, bold=True)
    f_sub = get_font(30, light=True)

    y = 320
    draw.text((80, y), "Esperar sentir dor", fill=WHITE_PLATINUM, font=f_title)
    y += 75
    draw.text((80, y), "para medir a pressão?", fill=RED_CRIMSON, font=f_title)
    
    y += 120
    # Card de Subtítulo
    draw.rectangle([80, y, 1000, y + 140], fill=(20, 40, 65), outline=NAVY_MID, width=2)
    draw.text((110, y + 35), "Descubra por que esse é o maior erro de prevenção.", fill=WHITE_PLATINUM, font=f_sub)

    # Destaque gráfico no centro
    y += 240
    # Pulso cardíaco simples
    points = [(80, y), (300, y), (340, y-50), (380, y+70), (420, y-90), (460, y+30), (500, y), (1000, y)]
    draw.line(points, fill=RED_CRIMSON, width=4)

    draw_footer(draw, is_dark=True)
    return img

def create_slide_2():
    """Slide 2: A Vilã Silenciosa"""
    img = Image.new("RGB", (1080, 1080), WHITE_PLATINUM)
    draw = ImageDraw.Draw(img)

    draw_header(draw, 2, "O Perigo Invisível")

    f_title = get_font(44, bold=True)
    f_body = get_font(28)
    f_bold = get_font(28, bold=True)

    draw.text((80, 180), "A 'Vilã Silenciosa'", fill=TEXT_DARK, font=f_title)

    # Card Principal
    draw.rectangle([80, 270, 1000, 600], fill=CARD_BG, outline=(226, 232, 240), width=2)
    
    y = 320
    draw.text((120, y), "A hipertensão raramente avisa.", fill=RED_CRIMSON, font=f_bold)
    y += 60
    draw.text((120, y), "Na maioria das vezes, ela NÃO causa dor de cabeça,", fill=TEXT_DARK, font=f_body)
    y += 45
    draw.text((120, y), "tontura ou enjoo nos estágios iniciais.", fill=TEXT_DARK, font=f_body)
    y += 60
    draw.text((120, y), "Esperar por sintomas é deixar o perigo agir sem defesa.", fill=TEXT_MUTED, font=f_body)

    # Alerta Destaque
    draw.rectangle([80, 660, 1000, 840], fill=(254, 242, 242), outline=RED_CRIMSON, width=2)
    draw.text((120, 710), "⚠️ Atenção:", fill=RED_CRIMSON, font=f_bold)
    draw.text((120, 760), "A ausência de sintomas não significa ausência de risco.", fill=TEXT_DARK, font=f_body)

    draw_footer(draw)
    return img

def create_slide_3():
    """Slide 3: O que acontece escondido?"""
    img = Image.new("RGB", (1080, 1080), WHITE_PLATINUM)
    draw = ImageDraw.Draw(img)

    draw_header(draw, 3, "Impacto nos Órgãos")

    f_title = get_font(42, bold=True)
    f_card_title = get_font(26, bold=True)
    f_card_body = get_font(22)

    draw.text((80, 170), "O que acontece escondido?", fill=TEXT_DARK, font=f_title)

    # 3 Cards de Órgãos
    organs = [
        ("🫀 CORAÇÃO", "Força o músculo cardíaco além do limite, podendo gerar hipertrofia e insuficiência."),
        ("🧠 CÉREBRO & RINS", "Sobrecarrega a filtração renal e fragiliza pequenos vasos cerebrais."),
        ("🩸 ARTÉRIAS", "Endurece e machuca as paredes vasculares ao longo dos anos.")
    ]

    y = 260
    for title, desc in organs:
        draw.rectangle([80, y, 1000, y + 170], fill=CARD_BG, outline=(226, 232, 240), width=2)
        draw.rectangle([80, y, 95, y + 170], fill=RED_CRIMSON) # Faixa lateral vermelha
        draw.text((120, y + 25), title, fill=TEXT_DARK, font=f_card_title)
        draw.text((120, y + 75), desc, fill=TEXT_MUTED, font=f_card_body)
        y += 200

    # Frase de Fechamento
    draw.text((80, 890), "A prevenção só funciona quando descobrimos ANTES do dano.", fill=RED_CRIMSON, font=get_font(24, bold=True))

    draw_footer(draw)
    return img

def create_slide_4():
    """Slide 4: Com que frequência medir?"""
    img = Image.new("RGB", (1080, 1080), WHITE_PLATINUM)
    draw = ImageDraw.Draw(img)

    draw_header(draw, 4, "Rotina de Prevenção")

    f_title = get_font(42, bold=True)
    f_subtitle = get_font(24)
    f_group = get_font(24, bold=True)
    f_freq = get_font(22)

    draw.text((80, 170), "Com que frequência medir?", fill=TEXT_DARK, font=f_title)
    draw.text((80, 230), "Diretrizes recomendadas para cada perfil:", fill=TEXT_MUTED, font=f_subtitle)

    items = [
        ("Adultos Saudáveis (Sem Histórico)", "Ao menos 1 vez ao ano no check-up de rotina."),
        ("Histórico Familiar ou Idade > 40 Anos", "A cada 6 meses ou conforme orientação."),
        ("Diagnóstico de Hipertensão", "Rotina contínua orientada pelo seu cardiologista.")
    ]

    y = 310
    for group, freq in items:
        draw.rectangle([80, y, 1000, y + 150], fill=CARD_BG, outline=(226, 232, 240), width=2)
        draw.ellipse([110, y + 45, 170, y + 105], fill=(238, 242, 255), outline=NAVY_MID, width=2)
        draw.text((140, y + 60), "✓", fill=NAVY_MID, font=get_font(26, bold=True), anchor="mm")
        
        draw.text((200, y + 35), group, fill=TEXT_DARK, font=f_group)
        draw.text((200, y + 85), freq, fill=TEXT_MUTED, font=f_freq)
        y += 180

    draw_footer(draw)
    return img

def create_slide_5():
    """Slide 5: Como medir corretamente em casa"""
    img = Image.new("RGB", (1080, 1080), WHITE_PLATINUM)
    draw = ImageDraw.Draw(img)

    draw_header(draw, 5, "Guia Prático")

    f_title = get_font(40, bold=True)
    f_num = get_font(28, bold=True)
    f_text = get_font(24)

    draw.text((80, 170), "Como medir corretamente em casa", fill=TEXT_DARK, font=f_title)

    steps = [
        "Repouse 5 minutos em silêncio antes de realizar a medição.",
        "Esvazie a bexiga e evite café, chá ou cigarro 30 minutos antes.",
        "Postura: Costas apoiadas, pés no chão e braço na altura do coração."
    ]

    y = 280
    for idx, text in enumerate(steps, 1):
        draw.rectangle([80, y, 1000, y + 170], fill=CARD_BG, outline=(226, 232, 240), width=2)
        
        # Círculo numérico
        draw.ellipse([110, y + 50, 180, y + 120], fill=RED_CRIMSON)
        draw.text((145, y + 85), str(idx), fill=WHITE_PLATINUM, font=f_num, anchor="mm")

        # Texto da instrução
        draw.text((210, y + 65), text, fill=TEXT_DARK, font=f_text)
        y += 200

    draw_footer(draw)
    return img

def create_slide_6():
    """Slide 6: CTA Final"""
    img = Image.new("RGB", (1080, 1080), NAVY_DARK)
    draw = ImageDraw.Draw(img)

    draw_header(draw, 6, "Ato de Amor", is_dark=True)

    f_title = get_font(44, bold=True)
    f_body = get_font(28, light=True)
    f_btn = get_font(24, bold=True)

    y = 280
    draw.text((80, y), "Cuidar do Coração\né um Ato de Amor ❤️", fill=WHITE_PLATINUM, font=f_title)

    y += 160
    draw.text((80, y), "Não espere o corpo reclamar para começar a se cuidar.", fill=(203, 213, 225), font=f_body)
    y += 50
    draw.text((80, y), "Sua saúde cardiovascular é construída todos os dias.", fill=(203, 213, 225), font=f_body)

    # Botões de Ação Visual
    y += 180
    # Botão Salvar
    draw.rectangle([80, y, 510, y + 120], fill=(30, 62, 98), outline=NAVY_MID, width=2)
    draw.text((295, y + 60), "🔖 Salve este Post", fill=WHITE_PLATINUM, font=f_btn, anchor="mm")

    # Botão Compartilhar
    draw.rectangle([540, y, 970, y + 120], fill=RED_CRIMSON)
    draw.text((755, y + 60), "✈️ Compartilhe", fill=WHITE_PLATINUM, font=f_btn, anchor="mm")

    draw_footer(draw, is_dark=True)
    return img

def generate_all_slides_and_pdf(output_dir="output"):
    os.makedirs(output_dir, exist_ok=True)
    
    slides = [
        ("slide_1_capa.png", create_slide_1()),
        ("slide_2_vila_silenciosa.png", create_slide_2()),
        ("slide_3_danos_escondidos.png", create_slide_3()),
        ("slide_4_frequencia.png", create_slide_4()),
        ("slide_5_como_medir.png", create_slide_5()),
        ("slide_6_cta_final.png", create_slide_6()),
    ]

    png_paths = []
    for filename, img in slides:
        path = os.path.join(output_dir, filename)
        img.save(path, "PNG", quality=100)
        png_paths.append(path)
        print(f"✅ Slide gerado: {path}")

    # Compila em PDF (formato 1:1 quadrado 1080x1080 pt)
    pdf_path = os.path.join(output_dir, "carrossel_pressao_alta_canvas.pdf")
    c = pdf_canvas.Canvas(pdf_path, pagesize=(1080, 1080))
    for path in png_paths:
        c.drawImage(path, 0, 0, width=1080, height=1080)
        c.showPage()
    c.save()
    print(f"📄 PDF final compresso: {pdf_path}")
    return png_paths, pdf_path

if __name__ == "__main__":
    generate_all_slides_and_pdf()
