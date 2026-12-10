import os
from PIL import Image, ImageDraw, ImageFont

# 2x supersampling factor for crisp anti-aliased geometry, circular masks, and glyphs
S = 2


def s(v):
    return int(round(v * S))


def load_font(candidates, size):
    px = s(size)
    for name in candidates:
        try:
            return ImageFont.truetype(name, px)
        except OSError:
            continue
    return ImageFont.load_default()


def get_fonts():
    mono_bold = ["consolab.ttf", "arialbd.ttf"]
    mono_reg = ["consola.ttf", "arial.ttf"]
    sans_bold = ["msyhbd.ttc", "segoeuib.ttf", "arialbd.ttf"]
    sans_reg = ["msyh.ttc", "segoeui.ttf", "arial.ttf"]
    return {
        "bar_mono": load_font(mono_bold, 12),
        "bar_badge": load_font(mono_bold, 11),
        "sec_title": load_font(sans_bold, 13.5),
        "pill_bold": load_font(mono_bold, 12),
        "pill_sm": load_font(sans_bold, 10.8),
        "node_tag": load_font(mono_bold, 9.5),
        "node_title": load_font(sans_bold, 13.2),
        "node_sub": load_font(sans_reg, 10.8),
        "eye_lbl": load_font(sans_bold, 11.2),
        "micro": load_font(sans_reg, 10.2),
        "mono_sm": load_font(mono_bold, 10.2),
        "mono_md": load_font(mono_bold, 12.2),
        "disease_code": load_font(mono_bold, 12),
        "disease_name": load_font(sans_reg, 11),
        "metric_big": load_font(mono_bold, 25),
        "metric_mid": load_font(mono_bold, 22),
        "metric_lbl": load_font(sans_bold, 12),
        "proof_tag": load_font(mono_bold, 9.8),
        "proof_txt": load_font(sans_reg, 11.4),
    }


def draw_centered_text(draw, box, text, font, fill, dy=0):
    x0, y0, x1, y1 = box
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = x0 + (x1 - x0 - tw) / 2 - bbox[0]
    ty = y0 + (y1 - y0 - th) / 2 - bbox[1] + s(dy)
    draw.text((tx, ty), text, font=font, fill=fill)


def draw_dashed_rect(draw, box, color, width=1, dash=6, gap=4):
    x0, y0, x1, y1 = [s(v) for v in box]
    w, d, g = max(1, s(width)), s(dash), s(gap)
    # Top & bottom
    x = x0
    while x < x1:
        nx = min(x + d, x1)
        draw.line([x, y0, nx, y0], fill=color, width=w)
        draw.line([x, y1, nx, y1], fill=color, width=w)
        x += d + g
    # Left & right
    y = y0
    while y < y1:
        ny = min(y + d, y1)
        draw.line([x0, y, x0, ny], fill=color, width=w)
        draw.line([x1, y, x1, ny], fill=color, width=w)
        y += d + g


def draw_dashed_vline(draw, x, y0, y1, color, width=1.5, dash=5, gap=4):
    sx, sy0, sy1 = s(x), s(y0), s(y1)
    w, d, g = max(1, s(width)), s(dash), s(gap)
    y = sy0
    while y < sy1:
        ny = min(y + d, sy1)
        draw.line([sx, y, sx, ny], fill=color, width=w)
        y += d + g


def draw_arrow_right(draw, x0, x1, y, color, width=2, head=6):
    sx0, sx1, sy = s(x0), s(x1), s(y)
    sh = s(head)
    draw.line([sx0, sy, sx1 - sh, sy], fill=color, width=max(1, s(width)))
    draw.polygon(
        [(sx1, sy), (sx1 - sh - s(1), sy - sh * 0.65), (sx1 - sh - s(1), sy + sh * 0.65)],
        fill=color,
    )


def draw_arrow_down(draw, x, y0, y1, color, width=2, head=6):
    sx, sy0, sy1 = s(x), s(y0), s(y1)
    sh = s(head)
    draw.line([sx, sy0, sx, sy1 - sh], fill=color, width=max(1, s(width)))
    draw.polygon(
        [(sx, sy1), (sx - sh * 0.65, sy1 - sh - s(1)), (sx + sh * 0.65, sy1 - sh - s(1))],
        fill=color,
    )


def extract_circular_fundus(raw_img, crop_box, diameter_1x):
    """Crop an authentic retinal fundus scan and apply a smooth 2x anti-aliased circular mask."""
    crop = raw_img.crop(crop_box).convert("RGBA")
    diam = s(diameter_1x)
    # Trim 6% inset to exclude any outer square framing or white sliver around the fundus disc
    cw, ch = crop.size
    side = min(cw, ch)
    inset = int(side * 0.06)
    cx, cy = cw // 2, ch // 2
    half = side // 2 - inset
    square = crop.crop((cx - half, cy - half, cx + half, cy + half))
    resized = square.resize((diam, diam), Image.Resampling.LANCZOS)

    # Anti-aliased circular mask (draw at 2x of diam then downsample)
    mask_hi = Image.new("L", (diam * 2, diam * 2), 0)
    md = ImageDraw.Draw(mask_hi)
    md.ellipse([2, 2, diam * 2 - 3, diam * 2 - 3], fill=255)
    mask = mask_hi.resize((diam, diam), Image.Resampling.LANCZOS)
    resized.putalpha(mask)
    return resized


def draw_cnn_blocks(draw, x_start, y_center, colors):
    """Draw 4 crisp descending Conv stage blocks with arrows."""
    specs = [(18, 44), (15, 36), (13, 28), (11, 20)]
    x = x_start
    for idx, (bw, bh) in enumerate(specs):
        y0 = y_center - bh / 2
        y1 = y_center + bh / 2
        fill, border = colors[idx]
        draw.rectangle([s(x), s(y0), s(x + bw), s(y1)], fill=fill, outline=border, width=s(1))
        if idx < len(specs) - 1:
            draw_arrow_right(draw, x + bw + 2, x + bw + 17, y_center, (130, 124, 114, 255), width=1.4, head=4)
        x += bw + 19
    return x


def create_work02_eye_showcase(lang="zh"):
    f = get_fonts()
    raw_arch = Image.open("scripts/source-assets/eye-detection-architecture.png").convert("RGB")

    # Palette harmonized with site's Editorial Oatmeal (#F0EEE6) + Warm Ink (#1F1E1D) + Terracotta (#D97757)
    BG = (24, 23, 22, 255)            # #181716 warm obsidian ink
    DOT = (44, 41, 38, 255)
    BAR_BG = (34, 32, 30, 255)
    PANEL_BG = (31, 29, 27, 255)
    PANEL_HEAD = (38, 36, 33, 255)
    CARD_BG = (40, 38, 35, 255)
    BORDER = (60, 56, 51, 255)
    BORDER_SOFT = (49, 46, 42, 255)

    INK_HI = (245, 241, 233, 255)
    INK_MID = (196, 190, 178, 255)
    INK_DIM = (146, 140, 128, 255)

    CYAN = (56, 189, 248, 255)
    CYAN_HI = (125, 211, 252, 255)
    CYAN_BG = (17, 42, 56, 255)
    CYAN_BD = (34, 96, 128, 255)

    TERRA = (217, 119, 87, 255)
    TERRA_DEEP = (168, 80, 47, 255)
    TERRA_HI = (253, 186, 116, 255)
    TERRA_BG = (52, 31, 23, 255)

    AMBER = (245, 158, 11, 255)
    AMBER_HI = (252, 211, 77, 255)
    AMBER_BG = (54, 37, 15, 255)
    AMBER_BD = (146, 94, 24, 255)

    EMERALD = (52, 211, 153, 255)
    EMERALD_HI = (167, 243, 208, 255)
    EMERALD_BG = (18, 43, 35, 255)
    EMERALD_BD = (41, 120, 92, 255)

    W, H = 1100, 660
    canvas = Image.new("RGBA", (s(W), s(H)), BG)
    draw = ImageDraw.Draw(canvas)

    # Subtle blueprint dot matrix
    for gx in range(18, W - 10, 24):
        for gy in range(54, H - 10, 24):
            draw.rectangle([s(gx), s(gy), s(gx) + s(1.2), s(gy) + s(1.2)], fill=DOT)

    # ===== TOP HEADER BAR (0..42) =====
    draw.rectangle([0, 0, s(W), s(42)], fill=BAR_BG)
    draw.line([0, s(42), s(W), s(42)], fill=BORDER, width=s(1))

    # Crisp 16-bit square window dots matching Work 01 .term-bar
    for idx, c in enumerate([(232, 106, 91, 255), (233, 184, 71, 255), (111, 182, 90, 255)]):
        dx = 18 + idx * 16
        draw.rectangle([s(dx), s(16), s(dx + 9), s(25)], fill=c)

    draw.text(
        (s(74), s(14)),
        "CV_SYSTEMS :: BILATERAL_RETINAL_AI & ADVERSE_WEATHER_VISION",
        fill=INK_DIM,
        font=f["bar_mono"],
    )
    badge_box = [s(796), s(10), s(1080), s(32)]
    draw.rectangle(badge_box, fill=TERRA_DEEP, outline=TERRA, width=s(1))
    draw_centered_text(draw, badge_box, "CHALLENGE CUP 1ST · RAICOM 2ND", f["bar_badge"], INK_HI)

    # =========================================================================
    # TRACK 01: MINGMOU BAJI RETINAL SCREENING (y = 54..434)
    # =========================================================================
    t1_top, t1_bot = 54, 434
    draw.rectangle([s(20), s(t1_top), s(1080), s(t1_bot)], fill=PANEL_BG, outline=BORDER, width=s(1))
    draw.rectangle([s(20), s(t1_top), s(1080), s(t1_top + 36)], fill=PANEL_HEAD, outline=BORDER, width=s(1))

    # Track 01 LED + Title + Right Metric Pill
    draw.rectangle([s(34), s(t1_top + 14), s(42), s(t1_top + 22)], fill=CYAN)
    t1_title = (
        "01 · Mingmou Baji — Weight-Shared ResNeXt Twin + Cross-Eye Fusion + SE Attention"
        if lang == "en"
        else "01 · 明眸八疾 — 权重共享 ResNeXt 孪生主干 + 跨眼特征融合 + SE 通道注意力"
    )
    draw.text((s(52), s(t1_top + 9)), t1_title, fill=INK_HI, font=f["sec_title"])

    auc_pill = [s(886), s(t1_top + 6), s(1068), s(t1_top + 30)]
    draw.rectangle(auc_pill, fill=CYAN_BG, outline=CYAN_BD, width=s(1))
    draw_centered_text(draw, auc_pill, "Macro-AUC 0.9183", f["pill_bold"], CYAN_HI)

    # --- Col 1: Authentic Left / Right Retinal Fundus Scans (center x=108) ---
    left_disc = extract_circular_fundus(raw_arch, (112, 114, 260, 252), 104)
    right_disc = extract_circular_fundus(raw_arch, (112, 302, 260, 446), 104)

    for (disc, cy, ring_col, zh_lbl, en_lbl) in [
        (left_disc, 168, CYAN, "左眼眼底 · Left", "Left Eye (OS)"),
        (right_disc, 316, TERRA, "右眼眼底 · Right", "Right Eye (OD)"),
    ]:
        cx = 108
        r = 52
        # Subtle diagnostic glow ring
        draw.ellipse([s(cx - r - 4), s(cy - r - 4), s(cx + r + 4), s(cy + r + 4)], outline=ring_col, width=s(1.6))
        canvas.alpha_composite(disc, (s(cx - r), s(cy - r)))
        lbl = en_lbl if lang == "en" else zh_lbl
        draw_centered_text(draw, [s(36), s(cy + r + 6), s(180), s(cy + r + 24)], lbl, f["eye_lbl"], INK_MID)

    # Preprocessing pill at bottom of Col 1
    prep_box = [s(36), s(398), s(184), s(422)]
    draw.rectangle(prep_box, fill=CARD_BG, outline=BORDER, width=s(1))
    draw_centered_text(
        draw,
        prep_box,
        "Center-Crop · No Watermark" if lang == "en" else "中心裁剪 · 去黑边与水印",
        f["micro"],
        INK_DIM,
    )

    # Arrows Col 1 -> Col 2
    draw_arrow_right(draw, 168, 224, 168, CYAN, width=2, head=6)
    draw_arrow_right(draw, 168, 224, 316, TERRA, width=2, head=6)

    # --- Col 2: Weight-Shared ResNeXt Twin Backbone (x=228..490) ---
    draw_dashed_rect(draw, [228, 108, 490, 422], (88, 82, 74, 255), width=1.2, dash=6, gap=4)

    # Top Branch (L)
    draw.rectangle([s(242), s(122), s(476), s(216)], fill=CARD_BG, outline=CYAN_BD, width=s(1.2))
    draw.text((s(254), s(130)), "ResNeXt Twin · Left Branch", fill=CYAN_HI, font=f["mono_sm"])
    draw_cnn_blocks(
        draw,
        258,
        178,
        [
            ((24, 59, 92, 255), CYAN),
            ((28, 76, 118, 255), CYAN),
            ((35, 98, 148, 255), CYAN_HI),
            ((46, 134, 186, 255), CYAN_HI),
        ],
    )
    f_l_box = [s(392), s(160), s(464), s(196)]
    draw.rectangle(f_l_box, fill=CYAN_BG, outline=CYAN, width=s(1))
    draw_centered_text(draw, f_l_box, "feat_L", f["mono_md"], CYAN_HI)

    # Shared Weights Bridge
    draw_dashed_vline(draw, 359, 216, 268, TERRA, width=1.6, dash=4, gap=3)
    share_pill = [s(268), s(229), s(450), s(255)]
    draw.rectangle(share_pill, fill=TERRA_BG, outline=TERRA, width=s(1.2))
    draw_centered_text(
        draw,
        share_pill,
        "Weight-Shared Twin CNN" if lang == "en" else "权重共享孪生主干 (Shared)",
        f["pill_sm"],
        TERRA_HI,
    )

    # Bottom Branch (R)
    draw.rectangle([s(242), s(268), s(476), s(362)], fill=CARD_BG, outline=(120, 68, 48, 255), width=s(1.2))
    draw.text((s(254), s(276)), "ResNeXt Twin · Right Branch", fill=TERRA_HI, font=f["mono_sm"])
    draw_cnn_blocks(
        draw,
        258,
        324,
        [
            ((96, 48, 32, 255), TERRA),
            ((126, 62, 40, 255), TERRA),
            ((158, 78, 48, 255), TERRA_HI),
            ((194, 98, 60, 255), TERRA_HI),
        ],
    )
    f_r_box = [s(392), s(306), s(464), s(342)]
    draw.rectangle(f_r_box, fill=TERRA_BG, outline=TERRA, width=s(1))
    draw_centered_text(draw, f_r_box, "feat_R", f["mono_md"], TERRA_HI)

    # Patient-level split footer inside dashed box
    split_txt = (
        "Patient-Level ODIR-5K+ Split · Leak-Free"
        if lang == "en"
        else "ODIR-5K+ 严格按患者划分 · 杜绝跨眼泄露"
    )
    draw_centered_text(draw, [s(236), s(382), s(482), s(412)], split_txt, f["micro"], INK_DIM)

    # Converging paths Col 2 -> Col 3 (x=476..540)
    # Orthogonal routing into Cross-Eye Fusion (y=194)
    draw.line([s(476), s(178), s(514), s(178), s(514), s(190)], fill=CYAN, width=s(2))
    draw.line([s(476), s(324), s(514), s(324), s(514), s(204)], fill=TERRA, width=s(2))
    draw_arrow_right(draw, 514, 542, 197, INK_HI, width=2, head=6)

    # --- Col 3: Cross-Eye Fusion + SE Attention (x=544..754) ---
    # Box 1: Cross-Eye Fusion
    draw.rectangle([s(544), s(138), s(754), s(238)], fill=CARD_BG, outline=CYAN_BD, width=s(1.4))
    draw.text((s(558), s(148)), "BILATERAL INTERACTION", fill=CYAN, font=f["node_tag"])
    draw.text(
        (s(558), s(168)),
        "Cross-Eye Fusion" if lang == "en" else "跨眼对称特征融合",
        fill=INK_HI,
        font=f["node_title"],
    )
    draw.text(
        (s(558), s(196)),
        "Concat(feat_L, feat_R)" if lang == "en" else "联合左右眼对称与差异先验",
        fill=INK_MID,
        font=f["node_sub"],
    )
    draw.text(
        (s(558), s(214)),
        "Captures unilateral cues" if lang == "en" else "降低单侧早期病灶漏诊",
        fill=INK_DIM,
        font=f["micro"],
    )

    # Down arrow to SE Attention
    draw_arrow_down(draw, 649, 238, 270, TERRA, width=2.2, head=6)

    # Box 2: SE Channel Attention (highlighted!)
    draw.rectangle([s(544), s(272), s(754), s(374)], fill=TERRA_BG, outline=TERRA, width=s(1.8))
    draw.text((s(558), s(282)), "CHANNEL RECALIBRATION", fill=TERRA_HI, font=f["node_tag"])
    draw.text(
        (s(558), s(302)),
        "SE Channel Attention" if lang == "en" else "SE 通道注意力重标定",
        fill=INK_HI,
        font=f["node_title"],
    )
    draw.text(
        (s(558), s(330)),
        "Re-weights optic disc &" if lang == "en" else "聚焦视盘 / 微血管渗出通道",
        fill=TERRA_HI,
        font=f["node_sub"],
    )
    draw.text(
        (s(558), s(349)),
        "micro-vascular channels" if lang == "en" else "精选外部样本 + 非均匀加权 Loss",
        fill=INK_MID,
        font=f["micro"],
    )

    # Bottom long-tail pill
    lt_box = [s(544), s(390), s(754), s(422)]
    draw.rectangle(lt_box, fill=CARD_BG, outline=BORDER, width=s(1))
    draw_centered_text(
        draw,
        lt_box,
        "Curated Data + 8-Class Loss" if lang == "en" else "训练侧长尾攻坚 · 少数类排序拉升",
        f["micro"],
        INK_MID,
    )

    # Arrow Col 3 -> Col 4 (from SE right side into 8-class heads)
    draw.line([s(754), s(323), s(776), s(323), s(776), s(224)], fill=INK_MID, width=s(2))
    draw_arrow_right(draw, 776, 800, 224, INK_HI, width=2, head=6)

    # --- Col 4: 8x Decoupled Softmax Heads & Result Card (x=804..1064) ---
    draw.text(
        (s(804), s(106)),
        "8× Decoupled Softmax Heads" if lang == "en" else "8 路独立 2 分类 Softmax 诊断头",
        fill=INK_MID,
        font=f["eye_lbl"],
    )

    diseases = (
        [
            ("N", "Normal", False), ("D", "Diabetes", False),
            ("G", "Glaucoma", True), ("C", "Cataract", False),
            ("A", "AMD", True), ("H", "Hypertens.", True),
            ("M", "Myopia", True), ("O", "Other", False),
        ]
        if lang == "en"
        else [
            ("N", "正常眼底", False), ("D", "糖尿病网变", False),
            ("G", "青光眼", True), ("C", "白内障", False),
            ("A", "黄斑病变", True), ("H", "高血压视网", True),
            ("M", "高度近视", True), ("O", "其他异常", False),
        ]
    )

    cell_w, cell_h, gx_gap, gy_gap = 125, 34, 10, 8
    for idx, (code, name, is_rare) in enumerate(diseases):
        col = idx % 2
        row = idx // 2
        bx = 804 + col * (cell_w + gx_gap)
        by = 132 + row * (cell_h + gy_gap)
        bd_col = (94, 72, 54, 255) if is_rare else BORDER
        draw.rectangle([s(bx), s(by), s(bx + cell_w), s(by + cell_h)], fill=CARD_BG, outline=bd_col, width=s(1))
        # Left code badge
        code_box = [s(bx + 5), s(by + 5), s(bx + 30), s(by + cell_h - 5)]
        code_bg = TERRA_BG if is_rare else CYAN_BG
        code_fg = TERRA_HI if is_rare else CYAN_HI
        draw.rectangle(code_box, fill=code_bg)
        draw_centered_text(draw, code_box, code, f["disease_code"], code_fg)
        draw.text((s(bx + 38), s(by + 9)), name, fill=INK_HI if is_rare else INK_MID, font=f["disease_name"])

    # Verified Result Card
    res_box = [s(804), s(316), s(1064), s(422)]
    draw.rectangle(res_box, fill=EMERALD_BG, outline=EMERALD_BD, width=s(1.5))
    draw.text((s(818), s(326)), "PATIENT-LEVEL ODIR-5K+", fill=EMERALD, font=f["node_tag"])
    draw.text((s(818), s(346)), "0.9183", fill=(255, 255, 255, 255), font=f["metric_big"])
    draw.text((s(942), s(357)), "Macro-AUC", fill=EMERALD, font=f["metric_lbl"])
    sub_res = (
        "Weighted-AUC 0.8822 · Copyright Granted"
        if lang == "en"
        else "Weighted-AUC 0.8822 · 获批软件著作权"
    )
    draw.text((s(818), s(393)), sub_res, fill=EMERALD_HI, font=f["micro"])

    # =========================================================================
    # TRACK 02: RAICOM ADVERSE-WEATHER & TRAFFIC SIGN VISION (y = 448..642)
    # =========================================================================
    t2_top, t2_bot = 448, 642
    draw.rectangle([s(20), s(t2_top), s(1080), s(t2_bot)], fill=PANEL_BG, outline=BORDER, width=s(1))
    draw.rectangle([s(20), s(t2_top), s(1080), s(t2_top + 36)], fill=PANEL_HEAD, outline=BORDER, width=s(1))

    draw.rectangle([s(34), s(t2_top + 14), s(42), s(t2_top + 22)], fill=AMBER)
    t2_title = (
        "02 · RAICOM Vision — Adverse-Weather Classification (4-Class) & Traffic Signs (25-Class)"
        if lang == "en"
        else "02 · RAICOM 视觉赛道 — 极端天气分类（4 类）与恶劣天气交通标识识别（25 类）"
    )
    draw.text((s(52), s(t2_top + 9)), t2_title, fill=INK_HI, font=f["sec_title"])

    f1_pill = [s(904), s(t2_top + 6), s(1068), s(t2_top + 30)]
    draw.rectangle(f1_pill, fill=AMBER_BG, outline=AMBER_BD, width=s(1))
    draw_centered_text(draw, f1_pill, "Finals F1 0.969", f["pill_bold"], AMBER_HI)

    # Left: Two Heterogeneous Backbones (x=36..278)
    # ConvNeXt-Small
    draw.rectangle([s(36), s(498), s(280), s(556)], fill=CARD_BG, outline=CYAN_BD, width=s(1.2))
    draw.text((s(48), s(507)), "ConvNeXt-Small", fill=CYAN_HI, font=f["node_title"])
    w1_pill = [s(216), s(505), s(270), s(527)]
    draw.rectangle(w1_pill, fill=CYAN_BG, outline=CYAN_BD, width=s(1))
    draw_centered_text(draw, w1_pill, "0.45", f["mono_sm"], CYAN_HI)
    draw.text(
        (s(48), s(532)),
        "5-Fold Supervised CNN · Local Edges" if lang == "en" else "5 折监督卷积 · 局部纹理与数字边缘",
        fill=INK_DIM,
        font=f["micro"],
    )

    # DINOv3 ViT
    draw.rectangle([s(36), s(568), s(280), s(626)], fill=CARD_BG, outline=AMBER_BD, width=s(1.2))
    draw.text((s(48), s(577)), "DINOv3 ViT", fill=AMBER_HI, font=f["node_title"])
    w2_pill = [s(216), s(575), s(270), s(597)]
    draw.rectangle(w2_pill, fill=AMBER_BG, outline=AMBER_BD, width=s(1))
    draw_centered_text(draw, w2_pill, "0.55", f["mono_sm"], AMBER_HI)
    draw.text(
        (s(48), s(602)),
        "1-Fold Self-Sup ViT · Weather Robust" if lang == "en" else "单折自监督基座 · 恶劣光照域鲁棒",
        fill=INK_DIM,
        font=f["micro"],
    )

    # Converging arrows -> Fusion block
    draw.line([s(280), s(527), s(310), s(527), s(310), s(555)], fill=CYAN, width=s(2))
    draw.line([s(280), s(597), s(310), s(597), s(310), s(569)], fill=AMBER, width=s(2))
    draw_arrow_right(draw, 310, 336, 562, INK_HI, width=2, head=6)

    # Center: Heterogeneous Probability Fusion Card (x=338..582)
    draw.rectangle([s(338), s(502), s(582), s(622)], fill=TERRA_BG, outline=TERRA, width=s(1.6))
    draw.text((s(352), s(512)), "SOFTMAX PROBABILITY FUSION", fill=TERRA_HI, font=f["node_tag"])
    draw.text((s(352), s(532)), "0.45·P_CNN + 0.55·P_ViT", fill=INK_HI, font=f["mono_md"])
    draw.text((s(352), s(560)), "0.969", fill=(255, 255, 255, 255), font=f["metric_mid"])
    draw.text(
        (s(444), s(568)),
        "Finals Macro-F1" if lang == "en" else "决赛 25 类 F1",
        fill=AMBER_HI,
        font=f["metric_lbl"],
    )
    draw.text(
        (s(352), s(597)),
        "Low-res signs (median ~57px)" if lang == "en" else "低分辨率小目标（中位边长 ~57px）",
        fill=INK_MID,
        font=f["micro"],
    )

    # Right: 3 Compact Verified Proof Strips (x=604..1064)
    strips = (
        [
            ("PRELIMS", CYAN_BG, CYAN_BD, CYAN_HI, "Cleaned External 2-Stage: 0.9425 (82s inf.) · 3-Model 0.9450"),
            ("CV LEAK", EMERALD_BG, EMERALD_BD, EMERALD_HI, "778 aHash near-duplicate leaks caught → Grouped 5-Fold CV"),
            ("PARITY", AMBER_BG, AMBER_BD, AMBER_HI, "OpenCV BGR/RGB fix: prelims online F1 0.7735 → 0.93+"),
        ]
        if lang == "en"
        else [
            ("PRELIMS", CYAN_BG, CYAN_BD, CYAN_HI, "初赛 4 类：清洗外源两阶段 0.9425 (推理 82s) · 三模融合 0.9450"),
            ("CV LEAK", EMERALD_BG, EMERALD_BD, EMERALD_HI, "aHash 排查 778 组近重复跨折泄露 → 重建严格分组 5 折"),
            ("PARITY", AMBER_BG, AMBER_BD, AMBER_HI, "修复 OpenCV BGR/RGB 偏移：初赛线上 F1 0.7735 → 0.93+"),
        ]
    )

    for idx, (tag, tbg, tbd, tfg, txt) in enumerate(strips):
        sy = 498 + idx * 45
        draw.rectangle([s(604), s(sy), s(1064), s(sy + 38)], fill=CARD_BG, outline=BORDER_SOFT, width=s(1))
        tbox = [s(614), s(sy + 8), s(684), s(sy + 30)]
        draw.rectangle(tbox, fill=tbg, outline=tbd, width=s(1))
        draw_centered_text(draw, tbox, tag, f["proof_tag"], tfg)
        draw.text((s(696), s(sy + 11)), txt, fill=INK_HI, font=f["proof_txt"])

    # Downsample 2x -> 1x with LANCZOS for crisp anti-aliased finish
    final_img = canvas.resize((W, H), Image.Resampling.LANCZOS)

    suffix = "-en" if lang == "en" else ""
    os.makedirs("public/assets", exist_ok=True)
    final_img.save(f"public/assets/work02-vision-showcase{suffix}.png", "PNG", optimize=True)
    final_img.convert("RGB").save(
        f"public/assets/work02-vision-showcase{suffix}.webp", "WEBP", quality=92, method=6
    )
    print(f"Created work02-vision-showcase{suffix}.png and .webp ({W}x{H}) successfully!")


if __name__ == "__main__":
    create_work02_eye_showcase("zh")
    create_work02_eye_showcase("en")
