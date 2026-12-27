from __future__ import annotations

import html
import re
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "Demon-Story-Route-Review.md"
OUTPUT = ROOT / "output" / "pdf" / "Demon-Story-Route-Review.pdf"


def inline(text: str) -> str:
    escaped = html.escape(text)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", escaped)


def page_chrome(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#B96A32"))
    canvas.setLineWidth(0.7)
    canvas.line(18 * mm, height - 14 * mm, width - 18 * mm, height - 14 * mm)
    canvas.setFillColor(colors.HexColor("#583B2C"))
    canvas.setFont("Helvetica-Bold", 8)
    canvas.drawString(18 * mm, height - 10.5 * mm, "DEMON - STORY ROUTE REVIEW")
    canvas.setFont("Helvetica", 8)
    canvas.drawRightString(width - 18 * mm, 10 * mm, f"Page {doc.page}")
    canvas.restoreState()


def make_styles():
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "Title", parent=base["Title"], fontName="Helvetica-Bold", fontSize=24,
            leading=29, textColor=colors.HexColor("#412D25"), alignment=TA_CENTER,
            spaceAfter=8 * mm,
        ),
        "subtitle": ParagraphStyle(
            "Subtitle", parent=base["BodyText"], fontName="Helvetica", fontSize=10.5,
            leading=15, textColor=colors.HexColor("#5F5149"), alignment=TA_CENTER,
            spaceAfter=12 * mm,
        ),
        "h1": ParagraphStyle(
            "H1", parent=base["Heading1"], fontName="Helvetica-Bold", fontSize=17,
            leading=22, textColor=colors.HexColor("#8A431E"), spaceBefore=7 * mm,
            spaceAfter=4 * mm, keepWithNext=True,
        ),
        "h2": ParagraphStyle(
            "H2", parent=base["Heading2"], fontName="Helvetica-Bold", fontSize=13,
            leading=17, textColor=colors.HexColor("#583B2C"), spaceBefore=6 * mm,
            spaceAfter=3 * mm, keepWithNext=True,
        ),
        "body": ParagraphStyle(
            "Body", parent=base["BodyText"], fontName="Helvetica", fontSize=9.6,
            leading=14.2, textColor=colors.HexColor("#2E2926"), spaceAfter=3.2 * mm,
        ),
        "quote": ParagraphStyle(
            "Quote", parent=base["BodyText"], fontName="Helvetica-Oblique", fontSize=9.4,
            leading=13.7, textColor=colors.HexColor("#403932"), leftIndent=3 * mm,
            rightIndent=3 * mm, spaceAfter=0,
        ),
        "note": ParagraphStyle(
            "Note", parent=base["BodyText"], fontName="Helvetica", fontSize=9.2,
            leading=13.4, textColor=colors.HexColor("#304B47"), spaceAfter=3.4 * mm,
        ),
        "list": ParagraphStyle(
            "List", parent=base["BodyText"], fontName="Helvetica", fontSize=9.4,
            leading=13.8, leftIndent=6 * mm, firstLineIndent=-4 * mm,
            textColor=colors.HexColor("#2E2926"), spaceAfter=1.8 * mm,
        ),
        "table": ParagraphStyle(
            "Table", parent=base["BodyText"], fontName="Helvetica", fontSize=8.5,
            leading=11.4, textColor=colors.HexColor("#2E2926"),
        ),
        "tablehead": ParagraphStyle(
            "TableHead", parent=base["BodyText"], fontName="Helvetica-Bold", fontSize=8.5,
            leading=11.4, textColor=colors.white,
        ),
    }


def quote_box(paragraphs, styles):
    content = [Paragraph(inline(p), styles["quote"]) for p in paragraphs]
    return Table(
        [[content]], colWidths=[174 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F5EEE4")),
            ("LINEBEFORE", (0, 0), (0, -1), 2.2, colors.HexColor("#B96A32")),
            ("LEFTPADDING", (0, 0), (-1, -1), 5 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5 * mm),
            ("TOPPADDING", (0, 0), (-1, -1), 4 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4 * mm),
        ]),
        hAlign="LEFT",
    )


def build():
    styles = make_styles()
    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    story = []
    story.append(Spacer(1, 15 * mm))
    story.append(Paragraph("Demon", styles["title"]))
    story.append(Paragraph("Story route review", styles["subtitle"]))
    intro = "This review PDF follows the complete successful route in the approved order. Quoted passages preserve the current player-facing story and jokes; the accompanying notes identify each learned lesson, clue, and inventory change."
    story.append(Paragraph(intro, styles["body"]))
    story.append(Spacer(1, 6 * mm))
    story.append(HRFlowable(width="100%", thickness=0.8, color=colors.HexColor("#B96A32")))
    story.append(Spacer(1, 5 * mm))

    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip() or line.startswith("# Demon") or line.startswith("This is the complete"):
            i += 1
            continue
        if line.startswith("## "):
            title = line[3:]
            if title == "Route inventory and knowledge check" or title.startswith("10. Rob’s House"):
                story.append(PageBreak())
            story.append(Paragraph(inline(title), styles["h1"]))
            i += 1
            continue
        if line.startswith("### "):
            story.append(Paragraph(inline(line[4:]), styles["h2"]))
            i += 1
            continue
        if line.startswith("> ") or line == ">":
            quote = []
            while i < len(lines) and (lines[i].startswith("> ") or lines[i] == ">" or not lines[i].strip()):
                if lines[i].startswith("> "):
                    quote.append(lines[i][2:])
                i += 1
            story.append(quote_box(quote, styles))
            story.append(Spacer(1, 3.5 * mm))
            continue
        if line.startswith("| "):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(set(c) <= {"-", " ", ":"} for c in cells):
                    rows.append(cells)
                i += 1
            rendered = []
            for row_i, row in enumerate(rows):
                style = styles["tablehead"] if row_i == 0 else styles["table"]
                rendered.append([Paragraph(inline(c), style) for c in row])
            tbl = Table(rendered, colWidths=[46 * mm, 128 * mm], repeatRows=1, hAlign="LEFT")
            tbl.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#583B2C")),
                ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#F7F1E9")),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#D4C1AE")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
                ("RIGHTPADDING", (0, 0), (-1, -1), 3 * mm),
                ("TOPPADDING", (0, 0), (-1, -1), 2.2 * mm),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 2.2 * mm),
            ]))
            story.append(tbl)
            story.append(Spacer(1, 4 * mm))
            continue
        if re.match(r"^\d+\. ", line):
            story.append(Paragraph(inline(line), styles["list"]))
            i += 1
            continue
        if line.startswith("- "):
            story.append(Paragraph("• " + inline(line[2:]), styles["list"]))
            i += 1
            continue
        style = styles["note"] if line.startswith("**Learned") or line.startswith("**Gained") else styles["body"]
        story.append(Paragraph(inline(line), style))
        i += 1

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(OUTPUT), pagesize=A4, rightMargin=18 * mm, leftMargin=18 * mm,
        topMargin=22 * mm, bottomMargin=18 * mm, title="Demon - Story Route Review",
        author="Cynthia",
    )
    doc.build(story, onFirstPage=page_chrome, onLaterPages=page_chrome)


if __name__ == "__main__":
    build()
