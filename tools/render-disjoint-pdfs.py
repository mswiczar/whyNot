"""Render both editions from the article HTML with ReportLab and DejaVu fonts."""

import argparse
import os
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph


PAPER = Path(__file__).resolve().parents[1] / "sumas-disjuntas"
REPO = "https://github.com/mswiczar/whyNot"
W, H = A4
LEFT = 53
WIDTH = W - 2 * LEFT
INK = "#162738"
MUTED = "#465D6F"
BLUE = "#144FAA"
GREEN = "#006D61"
LINE = "#C9D7E3"


def register_fonts(folder):
    for name, file in (("Text", "DejaVuSerif"), ("TextBold", "DejaVuSerif-Bold"),
                       ("TextItalic", "DejaVuSerif-Italic"), ("Sans", "DejaVuSans"),
                       ("SansBold", "DejaVuSans-Bold"), ("Mono", "DejaVuSansMono")):
        pdfmetrics.registerFont(TTFont(name, str(folder / (file + ".ttf"))))
    pdfmetrics.registerFontFamily("Text", normal="Text", bold="TextBold", italic="TextItalic")
    pdfmetrics.registerFontFamily("Sans", normal="Sans", bold="SansBold")


def markup(node):
    def text(value):
        return (escape(value or "").replace("∖", '<font name="Sans">∖</font>')
                .replace("⋃", '<font name="Sans">⋃</font>').replace("–", "-"))
    s = text(node.text)
    for child in node:
        part = markup(child)
        if child.tag == "a":
            url = child.get("href")
            if not url.startswith("https://"):
                url = REPO + "/blob/main/sumas-disjuntas/" + Path(url).name
            s += f'<link href="{escape(url)}" color="{BLUE}"><u>{part}</u></link>'
        elif child.tag in ("strong", "b", "i"):
            tag = "b" if child.tag == "strong" else child.tag
            s += f"<{tag}>{part}</{tag}>"
        else:
            raise ValueError(child.tag)
        s += text(child.tail)
    return s.strip()


class Article:
    def __init__(self, en):
        self.en = en
        html = (PAPER / ("en/index.html" if en else "index.html")).read_text(encoding="utf-8")
        article = ET.fromstring(html[html.index("<article "):html.index("</article>")+10])
        self.sections = article.findall("section")
        self.path = PAPER / ("disjoint-sums.pdf" if en else "sumas-disjuntas.pdf")
        self.c = Canvas(str(self.path), pagesize=A4, invariant=1, lang="en" if en else "es")
        self.c.setAuthor("Moises Swiczar")
        self.c.setTitle(article.findtext("section/h1"))
        self.c.setSubject("whyNot · Additive combinatorics · 2026-12-29")
        self.c.setCreator("whyNot")

    def label(self, x, y, msg, font="Sans", size=9, color=INK, align="left"):
        self.c.setFont(font, size)
        self.c.setFillColor(HexColor(color))
        draw = {"left": self.c.drawString, "center": self.c.drawCentredString,
                "right": self.c.drawRightString}[align]
        draw(x, y, msg)

    def box(self, x, y, w, h, color, radius=0):
        self.c.setFillColor(HexColor(color))
        self.c.roundRect(x, y, w, h, radius, stroke=0, fill=1)

    def para(self, text, size=10.6, font="Text", color=INK, *, lead=1.40, gap=9,
             bg=None, stripe=None, center=False):
        px, py = (13, 9) if bg else (0, 0)
        style = ParagraphStyle("article", fontName=font, fontSize=size, leading=size * lead,
                               textColor=HexColor(color), splitLongWords=False,
                               alignment=TA_CENTER if center else TA_LEFT)
        p = Paragraph(text, style)
        _, height = p.wrap(WIDTH - 2*px, H)
        self.y -= height + py*2
        if bg:
            self.box(LEFT, self.y, WIDTH, height+py*2, bg, 4)
        if stripe:
            self.box(LEFT, self.y, 2.6, height+py*2, stripe)
        p.drawOn(self.c, LEFT+px, self.y+py)
        self.y -= gap

    def table(self, node):
        self.para(markup(node.find("caption")), 9, "SansBold", MUTED, gap=5)
        rows = node.findall("thead/tr") + node.findall("tbody/tr")
        widths = {2: (.65, .35), 3: (.27, .31, .42), 4: (.13, .09, .39, .39)}[len(rows[0])]
        for i, row in enumerate(rows):
            h = 21 if len(rows) > 5 else 25
            self.y -= h
            missing = row.get("class") == "missing"
            fill = INK if not i else "#FDE9CF" if missing else "#EFF4F8" if i % 2 else "#F9FBFD"
            self.box(LEFT, self.y, WIDTH, h, fill)
            x = LEFT
            for j, (cell, width) in enumerate(zip(row, widths)):
                msg = "".join(cell.itertext())
                font = "SansBold" if not i or not j or missing else "Sans"
                size = 9.2 if not i else 10
                assert pdfmetrics.stringWidth(msg, font, size) < width*WIDTH-14, msg
                color = "#FFFFFF" if not i else "#8B410D" if missing else INK
                self.label(x+8, self.y+h/2-size*.35, msg, font, size, color)
                x += width*WIDTH
        self.y -= 15

    def sums(self, node):
        # Each tile pairs its letter with its value. Both rows come from the HTML.
        glyph = {400: "ת", 300: "ש", 200: "ר", 10: "י", 9: "ט", 4: "ד", 3: "ג"}
        for i, expr in enumerate(node.findall("p")):
            terms = [int(t) for t in expr.text.split("=")[1].split("+")]
            assert sum(terms) == 613 and len(terms) == 4
            fg, bg = (GREEN, "#E7F5F0") if i else (BLUE, "#EDF3FF")
            self.y -= 43
            self.label(LEFT+9, self.y+14, "613", "SansBold", 16, fg)
            self.label(LEFT+52, self.y+14, "=", "Sans", 15, MUTED)
            for j, value in enumerate(terms):
                x = LEFT+78+105*j
                self.box(x, self.y, 86, 41, bg, 5)
                self.label(x+21, self.y+14, glyph[value], "SansBold", 20, fg, "center")
                self.label(x+57, self.y+15, str(value), "Sans", 13, fg, "center")
                if j < 3:
                    self.label(x+96, self.y+15, "+", "Sans", 13, MUTED, "center")
            self.y -= 4
        self.y -= 11

    def render(self):
        for i, page in enumerate(self.sections, 1):
            self.y = H-72
            key = page.get("id")
            self.c.bookmarkPage(key)
            self.c.addOutlineEntry(page.findtext("h2") if i>1 else page.findtext("h1"), key)
            self.label(LEFT, H-42, "whyNot", "SansBold", 13, INK)
            self.label(LEFT+65, H-41, "RESEARCH" if self.en else "INVESTIGACIÓN", "SansBold", 8.4, GREEN)
            self.label(W-LEFT, H-41, "2026-12-29   /   v1.0   /   "+("EN" if self.en else "ES"),
                       "Sans", 8.6, MUTED, "right")
            self.box(LEFT, H-54, WIDTH, 1, LINE)
            self.box(LEFT, H-54, 50, 1.8, GREEN)
            self.box(LEFT, 49, WIDTH, .7, LINE)
            self.label(LEFT, 31, "Moises Swiczar    /    "+("Disjoint sums" if self.en else "Sumas disjuntas"),
                       "Sans", 8.5, MUTED)
            self.label(W-LEFT, 31, f"{i}  /  {len(self.sections)}", "SansBold", 9, GREEN, "right")
            for child in page:
                kind = child.get("class", child.tag)
                if kind == "table":
                    self.table(child)
                elif kind == "example":
                    self.sums(child)
                elif kind == "paper-kicker":
                    self.para(markup(child).upper(), 9, "SansBold", GREEN, gap=8)
                elif kind == "paper-title":
                    split = "with the 22" if self.en else "con los 22"
                    self.para(markup(child).replace(split, "<br/>"+split), 25, "TextBold", lead=1.2)
                elif kind == "author-byline":
                    self.para(markup(child), 9.3, "Sans", MUTED, gap=16)
                elif kind in ("abstract", "theorem"):
                    self.para(markup(child), 10.5, bg="#EAF2FC", stripe=BLUE, gap=14)
                elif kind == "h2":
                    self.para(markup(child), 16 if i==1 else 19, "TextBold", lead=1.25, gap=12)
                elif kind == "h3":
                    self.y -= 6
                    self.para(markup(child), 12.2, "SansBold", GREEN, lead=1.25, gap=7)
                elif kind == "note":
                    self.para(markup(child), 10, bg="#ECF5F2", stripe=GREEN)
                elif kind in ("formula", "command"):
                    self.para(markup(child), 10.6, "Mono" if kind=="command" else "Sans",
                              bg="#F2F5F8", center=True, gap=12)
                elif kind in ("files", "ref"):
                    self.para(markup(child), 9.3, "Sans", gap=7, lead=1.35)
                elif kind == "p":
                    self.para(markup(child))
                else:
                    raise ValueError(kind)
            print(self.path.name, i, "available space (pt)", round(self.y-52))
            if self.y < 52:
                raise ValueError(f"Page {i} exceeds the text area")
            self.c.showPage()
        self.c.save()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fonts", type=Path, help="Directory containing the DejaVu TTF files")
    parser.add_argument("--lang", choices=["es", "en", "both"], default="both")
    args = parser.parse_args()
    # Use the publication date for reproducible PDF metadata.
    os.environ.setdefault("SOURCE_DATE_EPOCH", str(int(datetime(2026, 12, 29, 12, tzinfo=timezone.utc).timestamp())))
    register_fonts(args.fonts)
    for lang in (["es", "en"] if args.lang == "both" else [args.lang]):
        Article(lang == "en").render()
