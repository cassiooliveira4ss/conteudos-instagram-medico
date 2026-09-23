import os
import sys
from PIL import Image, ImageDraw, ImageFont

# Canvas dimensions: 1080 x 1350 (Instagram standard 4:5 vertical)
W, H = 1080, 1350

# Fonts
FONT_BOLD = "C:/Windows/Fonts/segoeuib.ttf"
FONT_REGULAR = "C:/Windows/Fonts/segoeui.ttf"
FONT_SERIF_BOLD = "C:/Windows/Fonts/georgiab.ttf"
FONT_SERIF_REGULAR = "C:/Windows/Fonts/georgia.ttf"

def get_font(size, bold=False, serif=False):
    path = FONT_SERIF_BOLD if (serif and bold) else (FONT_SERIF_REGULAR if serif else (FONT_BOLD if bold else FONT_REGULAR))
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()

def draw_header(draw, handle, specialty, slide_num, total_slides, is_dark=False, accent_color=(165, 148, 249)):
    f_h = get_font(28, bold=True)
    f_s = get_font(24, bold=False)
    f_badge = get_font(24, bold=True)
    
    text_color = (255, 255, 255) if is_dark else (20, 20, 19)
    sub_color = (180, 175, 205) if is_dark else (112, 110, 102)
    badge_bg = (54, 44, 91) if is_dark else (236, 234, 227)
    badge_fg = (255, 255, 255) if is_dark else (20, 20, 19)

    # Avatar dot or logo indicator
    dot_color = accent_color if is_dark else (20, 20, 19)
    draw.ellipse([80, 78, 112, 110], fill=dot_color)

    draw.text((128, 72), handle, fill=text_color, font=f_h)
    draw.text((128, 106), specialty, fill=sub_color, font=f_s)

    # Badge on right
    badge_text = f"{slide_num:02d} / {total_slides:02d}"
    draw.rounded_rectangle([W - 80 - 140, 76, W - 80, 120], radius=22, fill=badge_bg)
    draw.text((W - 80 - 120, 84), badge_text, fill=badge_fg, font=f_badge)

    # Divider line
    div_color = (255, 255, 255, 30) if is_dark else (229, 227, 220)
    draw.line([(80, 150), (W - 80, 150)], fill=div_color, width=2)

def draw_footer(draw, text_left, is_dark=False, has_arrow=True):
    f_foot = get_font(24, bold=False)
    foot_color = (180, 175, 205) if is_dark else (140, 138, 130)
    div_color = (255, 255, 255, 30) if is_dark else (229, 227, 220)

    draw.line([(80, H - 110), (W - 80, H - 110)], fill=div_color, width=2)
    draw.text((80, H - 85), text_left, fill=foot_color, font=f_foot)

    if has_arrow:
        arrow_color = (165, 148, 249) if is_dark else (20, 20, 19)
        cx, cy = W - 110, H - 75
        draw.ellipse([cx - 24, cy - 24, cx + 24, cy + 24], fill=arrow_color)
        arrow_fg = (40, 35, 75) if is_dark else (255, 255, 255)
        draw.line([(cx - 8, cy), (cx + 6, cy)], fill=arrow_fg, width=3)
        draw.line([(cx + 1, cy - 6), (cx + 7, cy)], fill=arrow_fg, width=3)
        draw.line([(cx + 1, cy + 6), (cx + 7, cy)], fill=arrow_fg, width=3)

# -------------------------------------------------------------
# CARD 1: Capa Deep Indigo (Dra. Marcela Devido)
# -------------------------------------------------------------
def make_card_1():
    img = Image.new("RGB", (W, H), (40, 35, 75)) # #28234B Deep Indigo
    draw = ImageDraw.Draw(img)

    # Decorative concentric subtle rings
    cx, cy = W - 100, 420
    for r in range(140, 900, 140):
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(54, 44, 91), width=2)

    draw_header(draw, "@dra_marceladevido", "Cardiologia Clínica", 1, 6, is_dark=True)

    # Chapeu / Tag
    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 220, 500, 274], radius=24, fill=(54, 44, 91))
    draw.text((105, 235), "PREVENÇÃO CARDIOVASCULAR", fill=(165, 148, 249), font=f_tag)

    # Title
    f_title = get_font(74, bold=True)
    draw.text((80, 330), "Esperar sentir dor", fill=(255, 255, 255), font=f_title)
    draw.text((80, 425), "para medir a pressão?", fill=(165, 148, 249), font=f_title)

    # Subtitle Box
    f_sub = get_font(36, bold=False)
    draw.rounded_rectangle([80, 580, W - 80, 770], radius=24, fill=(54, 44, 91), outline=(85, 76, 130), width=2)
    draw.text((120, 630), "Descubra por que esse é o maior erro de", fill=(255, 255, 255), font=f_sub)
    draw.text((120, 680), "prevenção e como agir com antecedência.", fill=(226, 232, 240), font=f_sub)

    # EKG Pulse Graph
    y_line = 960
    pts = [
        (80, y_line), (320, y_line), (360, y_line - 60), (400, y_line + 110),
        (450, y_line - 150), (490, y_line + 60), (530, y_line), (W - 80, y_line)
    ]
    draw.line(pts, fill=(165, 148, 249), width=6)

    draw_footer(draw, "Dra. Marcela Devido • CRM 12345 • RQE 6789", is_dark=True)
    return img

# -------------------------------------------------------------
# CARD 2: Contraste Clínico - A Vilã Silenciosa
# -------------------------------------------------------------
def make_card_2():
    img = Image.new("RGB", (W, H), (248, 250, 252)) # #F8FAFC
    draw = ImageDraw.Draw(img)

    draw_header(draw, "@dra_marceladevido", "Cardiologia Clínica", 2, 6, is_dark=False)

    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 210, 380, 260], radius=24, fill=(254, 226, 226))
    draw.text((105, 223), "O PERIGO INVISÍVEL", fill=(225, 29, 72), font=f_tag)

    f_title = get_font(68, bold=True)
    draw.text((80, 305), "A 'Vilã Silenciosa'", fill=(15, 23, 42), font=f_title)

    # Main Card
    draw.rounded_rectangle([80, 425, W - 80, 770], radius=24, fill=(255, 255, 255), outline=(226, 232, 240), width=2)
    draw.rectangle([80, 425, 98, 770], fill=(225, 29, 72)) # Red left stripe
    
    f_p = get_font(36, bold=False)
    draw.text((135, 480), "A hipertensão raramente avisa.", fill=(225, 29, 72), font=get_font(38, bold=True))
    draw.text((135, 555), "Na maioria das vezes, ela NÃO causa", fill=(30, 41, 59), font=f_p)
    draw.text((135, 610), "dor de cabeça, tontura ou enjoo", fill=(30, 41, 59), font=f_p)
    draw.text((135, 665), "nas fases iniciais da elevação pressórica.", fill=(30, 41, 59), font=f_p)

    # Alert Box
    draw.rounded_rectangle([80, 825, W - 80, 1070], radius=24, fill=(254, 242, 242), outline=(254, 202, 202), width=2)
    draw.text((130, 875), "PONTO DE ATENÇÃO CLÍNICA:", fill=(185, 28, 28), font=get_font(26, bold=True))
    draw.text((130, 935), "A ausência de sintomas não significa", fill=(127, 29, 29), font=get_font(36, bold=False))
    draw.text((130, 985), "ausência de sobrecarga arterial.", fill=(127, 29, 29), font=get_font(36, bold=True))

    draw_footer(draw, "Deslize para ver as consequências nos órgãos →", is_dark=False)
    return img

# -------------------------------------------------------------
# CARD 3: Tradução Clínica - Danos Ocultos nos Órgãos
# -------------------------------------------------------------
def make_card_3():
    img = Image.new("RGB", (W, H), (250, 249, 246)) # Warm Ivory
    draw = ImageDraw.Draw(img)

    draw_header(draw, "@dra_marceladevido", "Cardiologia Clínica", 3, 6, is_dark=False)

    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 200, 440, 250], radius=24, fill=(241, 245, 249))
    draw.text((105, 213), "FISIOPATOLOGIA SIMPLES", fill=(37, 99, 235), font=f_tag)

    f_title = get_font(60, bold=True)
    draw.text((80, 285), "O que acontece escondido?", fill=(15, 23, 42), font=f_title)

    # 3 structured cards
    cards_data = [
        ("CORAÇÃO", "Sobrecarga crônica força o músculo cardíaco,", "gerando hipertrofia e risco de insuficiência.", (225, 29, 72)),
        ("CÉREBRO & RINS", "Fragiliza microvasos cerebrais vitais e compromete", "a capacidade de filtração renal ao longo dos anos.", (37, 99, 235)),
        ("ARTÉRIAS", "Endurece e lesiona as paredes dos vasos sanguíneos,", "acelerando a aterosclerose de forma silenciosa.", (217, 119, 6))
    ]

    y = 390
    for title, line1, line2, color in cards_data:
        draw.rounded_rectangle([80, y, W - 80, y + 190], radius=20, fill=(255, 255, 255), outline=(229, 231, 235), width=2)
        draw.rectangle([80, y, 96, y + 190], fill=color)
        draw.text((130, y + 25), title, fill=color, font=get_font(28, bold=True))
        draw.text((130, y + 75), line1, fill=(51, 65, 85), font=get_font(30, bold=False))
        draw.text((130, y + 120), line2, fill=(51, 65, 85), font=get_font(30, bold=False))
        y += 225

    draw.text((80, y + 25), "A prevenção só funciona antes do dano aparecer.", fill=(15, 23, 42), font=get_font(32, bold=True))

    draw_footer(draw, "Dra. Marcela Devido • Prevenção e Diagnóstico", is_dark=False)
    return img

# -------------------------------------------------------------
# CARD 4: Supernicho - Cardiopatia Congênita no Adulto
# -------------------------------------------------------------
def make_card_4():
    img = Image.new("RGB", (W, H), (40, 35, 75)) # Deep Indigo
    draw = ImageDraw.Draw(img)

    draw_header(draw, "@dra_marceladevido", "Cardiopatia Congênita no Adulto", 1, 7, is_dark=True)

    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 210, 460, 262], radius=24, fill=(54, 44, 91), outline=(165, 148, 249), width=2)
    draw.text((105, 224), "SUPERNICHO • TRANSIÇÃO", fill=(255, 255, 255), font=f_tag)

    f_title = get_font(64, bold=True)
    draw.text((80, 305), "Operou na infância e", fill=(255, 255, 255), font=f_title)
    draw.text((80, 390), "nunca mais foi ao cardio?", fill=(165, 148, 249), font=f_title)

    # Big Insight Card
    draw.rounded_rectangle([80, 520, W - 80, 910], radius=24, fill=(54, 44, 91), outline=(85, 76, 130), width=2)
    draw.text((125, 570), "O MAIOR MITO:", fill=(239, 68, 68), font=get_font(26, bold=True))
    draw.text((125, 620), "ACHAR QUE A CIRURGIA FOI UMA CURA DEFINITIVA.", fill=(255, 255, 255), font=get_font(28, bold=True))
    
    draw.line([(125, 685), (W - 125, 685)], fill=(85, 76, 130), width=2)
    
    f_body = get_font(34, bold=False)
    draw.text((125, 725), "O cardiopediatra nunca dá alta definitiva.", fill=(165, 148, 249), font=get_font(34, bold=True))
    draw.text((125, 780), "Ele faz a transição de cuidado para o", fill=(241, 245, 249), font=f_body)
    draw.text((125, 830), "cardiologista especialista em adultos.", fill=(241, 245, 249), font=f_body)

    # Pill bottom
    draw.rounded_rectangle([80, 960, W - 80, 1080], radius=22, fill=(30, 25, 60))
    draw.text((120, 1002), "Cuidar do futuro é manter o acompanhamento tardio.", fill=(226, 232, 240), font=get_font(30, bold=False))

    draw_footer(draw, "Dra. Marcela Devido • Especialista Adult Congenital", is_dark=True)
    return img

# -------------------------------------------------------------
# CARD 5: Comparativo Clínico - Holter vs ECG
# -------------------------------------------------------------
def make_card_5():
    img = Image.new("RGB", (W, H), (241, 245, 249)) # #F1F5F9 Slate Light
    draw = ImageDraw.Draw(img)

    draw_header(draw, "@dra_marceladevido", "Diagnóstico e Exames", 4, 6, is_dark=False)

    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 200, 460, 250], radius=24, fill=(226, 232, 240))
    draw.text((105, 213), "COMPARAÇÃO DE EXAMES", fill=(15, 23, 42), font=f_tag)

    f_title = get_font(62, bold=True)
    draw.text((80, 285), "Holter 24h ou ECG 10s?", fill=(15, 23, 42), font=f_title)
    draw.text((80, 370), "Qual a real diferença na prática?", fill=(71, 85, 105), font=get_font(36, serif=True))

    # Box 1: ECG
    draw.rounded_rectangle([80, 460, W - 80, 730], radius=22, fill=(255, 255, 255), outline=(203, 213, 225), width=2)
    draw.rounded_rectangle([115, 490, 365, 540], radius=16, fill=(241, 245, 249))
    draw.text((135, 502), "ECG CONVENCIONAL", fill=(15, 23, 42), font=get_font(22, bold=True))
    draw.text((115, 565), "Uma foto estática de apenas 10 segundos.", fill=(15, 23, 42), font=get_font(32, bold=True))
    draw.text((115, 625), "Excelente para emergências agudas, mas pode não", fill=(71, 85, 105), font=get_font(30, bold=False))
    draw.text((115, 670), "capturar sintomas intermitentes do seu dia a dia.", fill=(71, 85, 105), font=get_font(30, bold=False))

    # Box 2: Holter
    draw.rounded_rectangle([80, 770, W - 80, 1040], radius=22, fill=(255, 255, 255), outline=(147, 197, 253), width=3)
    draw.rounded_rectangle([115, 800, 335, 850], radius=16, fill=(219, 234, 254))
    draw.text((135, 812), "HOLTER 24 HORAS", fill=(37, 99, 235), font=get_font(22, bold=True))
    draw.text((115, 875), "O filme contínuo do seu ritmo cardíaco.", fill=(37, 99, 235), font=get_font(32, bold=True))
    draw.text((115, 935), "Registra seu coração dormindo, treinando e sob", fill=(71, 85, 105), font=get_font(30, bold=False))
    draw.text((115, 980), "as oscilações naturais de estresse da sua rotina.", fill=(71, 85, 105), font=get_font(30, bold=False))

    draw_footer(draw, "Dra. Marcela Devido • Cardiologia e Arritmias", is_dark=False)
    return img

# -------------------------------------------------------------
# CARD 6: Cardiologia do Esporte - Liberado para o Treino?
# -------------------------------------------------------------
def make_card_6():
    img = Image.new("RGB", (W, H), (24, 30, 46)) # Dark Navy Slate
    draw = ImageDraw.Draw(img)

    draw_header(draw, "@dra_marceladevido", "Cardiologia do Esporte", 2, 5, is_dark=True, accent_color=(56, 189, 248))

    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 200, 500, 250], radius=24, fill=(30, 41, 59))
    draw.text((105, 213), "CROSSFIT, CORRIDA & SEGURANÇA", fill=(56, 189, 248), font=f_tag)

    f_title = get_font(64, bold=True)
    draw.text((80, 285), "CrossFit e Corrida:", fill=(255, 255, 255), font=f_title)
    draw.text((80, 370), "Seu coração está pronto?", fill=(56, 189, 248), font=f_title)

    draw.text((80, 480), "Como diferenciar a adaptação benigna do atleta de", fill=(203, 213, 225), font=get_font(34, bold=False))
    draw.text((80, 530), "uma miocardiopatia que exige cautela:", fill=(203, 213, 225), font=get_font(34, bold=False))

    items = [
        ("01", "Eletrocardiograma Basal", "Rastreio inicial de repolarização e arritmias ocultas."),
        ("02", "Teste Ergométrico com Rampa", "Avalia o comportamento da pressão sob esforço extremo."),
        ("03", "Ecocardiograma com Strain", "Mede a deformação miocárdica com precisão milimétrica.")
    ]

    y = 620
    for num, tit, desc in items:
        draw.rounded_rectangle([80, y, W - 80, y + 130], radius=20, fill=(30, 41, 59), outline=(51, 65, 85), width=2)
        draw.ellipse([110, y + 35, 168, y + 95], fill=(56, 189, 248))
        draw.text((122, y + 48), num, fill=(15, 23, 42), font=get_font(26, bold=True))
        
        draw.text((195, y + 28), tit, fill=(255, 255, 255), font=get_font(30, bold=True))
        draw.text((195, y + 74), desc, fill=(148, 163, 184), font=get_font(26, bold=False))
        y += 155

    draw_footer(draw, "Treino intenso com segurança e autonomia.", is_dark=True)
    return img

# -------------------------------------------------------------
# CARD 7: Guia Prático - Como Medir a Pressão
# -------------------------------------------------------------
def make_card_7():
    img = Image.new("RGB", (W, H), (248, 250, 252)) # Platinum White
    draw = ImageDraw.Draw(img)

    draw_header(draw, "@dra_marceladevido", "Guia Clínico Prático", 5, 6, is_dark=False)

    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 200, 440, 250], radius=24, fill=(241, 245, 249))
    draw.text((105, 213), "PASSO A PASSO OFICIAL", fill=(13, 148, 136), font=f_tag)

    f_title = get_font(62, bold=True)
    draw.text((80, 285), "Como Medir Corretamente", fill=(15, 23, 42), font=f_title)
    draw.text((80, 365), "O protocolo para não ter falso resultado.", fill=(71, 85, 105), font=get_font(34, bold=False))

    steps = [
        ("1", "5 minutos de repouso", "Fique sentado em ambiente calmo antes de apertar o botão."),
        ("2", "Sem cafeína ou cigarro", "Evite café, pré-treino e cigarro nos 30 minutos anteriores."),
        ("3", "Braço na altura do coração", "Mantenha o braço relaxado e apoiado sobre uma mesa."),
        ("4", "Pés no chão e silêncio", "Não cruze as pernas e não converse durante a aferição.")
    ]

    y = 450
    for num, tit, desc in steps:
        draw.rounded_rectangle([80, y, W - 80, y + 125], radius=20, fill=(255, 255, 255), outline=(226, 232, 240), width=2)
        draw.ellipse([110, y + 32, 170, y + 92], fill=(13, 148, 136))
        draw.text((130, y + 43), num, fill=(255, 255, 255), font=get_font(28, bold=True))

        draw.text((195, y + 26), tit, fill=(15, 23, 42), font=get_font(30, bold=True))
        draw.text((195, y + 70), desc, fill=(100, 116, 139), font=get_font(26, bold=False))
        y += 145

    draw_footer(draw, "Dra. Marcela Devido • Cardiologia Preventiva", is_dark=False)
    return img

# -------------------------------------------------------------
# CARD 8: CTA & Conclusão (Deep Indigo)
# -------------------------------------------------------------
def make_card_8():
    img = Image.new("RGB", (W, H), (40, 35, 75)) # Deep Indigo
    draw = ImageDraw.Draw(img)

    draw_header(draw, "@dra_marceladevido", "Cardiologia Clínica", 6, 6, is_dark=True)

    f_tag = get_font(24, bold=True)
    draw.rounded_rectangle([80, 220, 380, 272], radius=24, fill=(54, 44, 91))
    draw.text((105, 236), "CONCLUSÃO & AÇÃO", fill=(165, 148, 249), font=f_tag)

    f_quote = get_font(66, bold=True)
    draw.text((80, 330), "Cuidar do seu coração", fill=(255, 255, 255), font=f_quote)
    draw.text((80, 415), "é uma escolha diária.", fill=(165, 148, 249), font=f_quote)

    # Card
    draw.rounded_rectangle([80, 540, W - 80, 880], radius=24, fill=(54, 44, 91), outline=(85, 76, 130), width=2)
    f_msg = get_font(34, bold=False)
    draw.text((125, 595), "A hipertensão só vence se permanecer", fill=(255, 255, 255), font=f_msg)
    draw.text((125, 645), "escondida. O diagnóstico precoce devolve", fill=(255, 255, 255), font=f_msg)
    draw.text((125, 695), "sua tranquilidade e sua longevidade.", fill=(165, 148, 249), font=get_font(34, bold=True))

    draw.line([(125, 765), (W - 125, 765)], fill=(85, 76, 130), width=2)
    draw.text((125, 800), "Compartilhe este post com quem precisa saber disso.", fill=(226, 232, 240), font=get_font(30, bold=False))

    # Action buttons
    # Button 1: Share
    draw.rounded_rectangle([80, 930, 500, 1010], radius=40, fill=(165, 148, 249))
    # Draw simple share symbol: circle + 2 lines
    sx, sy = 125, 970
    draw.ellipse([sx - 6, sy - 6, sx + 6, sy + 6], fill=(40, 35, 75))
    draw.ellipse([sx + 14, sy - 16, sx + 26, sy - 4], fill=(40, 35, 75))
    draw.ellipse([sx + 14, sy + 4, sx + 26, sy + 16], fill=(40, 35, 75))
    draw.line([(sx, sy), (sx + 20, sy - 10)], fill=(40, 35, 75), width=2)
    draw.line([(sx, sy), (sx + 20, sy + 10)], fill=(40, 35, 75), width=2)
    draw.text((170, 952), "Enviar para amigos", fill=(40, 35, 75), font=get_font(28, bold=True))

    # Button 2: Save
    draw.rounded_rectangle([530, 930, 950, 1010], radius=40, fill=(54, 44, 91), outline=(165, 148, 249), width=2)
    # Draw bookmark flag
    bx, by = 575, 955
    draw.polygon([(bx, by), (bx + 20, by), (bx + 20, by + 30), (bx + 10, by + 20), (bx, by + 30)], fill=(165, 148, 249))
    draw.text((615, 952), "Salvar para consultar", fill=(255, 255, 255), font=get_font(28, bold=True))

    draw_footer(draw, "Dra. Marcela Devido • Cardiologista", is_dark=True, has_arrow=False)
    return img

def main():
    out_dir = os.path.join("web", "public", "posts")
    os.makedirs(out_dir, exist_ok=True)

    cards = [
        ("card_1.png", make_card_1()),
        ("card_2.png", make_card_2()),
        ("card_3.png", make_card_3()),
        ("card_4.png", make_card_4()),
        ("card_5.png", make_card_5()),
        ("card_6.png", make_card_6()),
        ("card_7.png", make_card_7()),
        ("card_8.png", make_card_8()),
    ]

    for filename, img in cards:
        path = os.path.join(out_dir, filename)
        img.save(path, format="PNG", optimize=True)
        print(f"Generated {path} ({W}x{H})")

if __name__ == "__main__":
    main()
