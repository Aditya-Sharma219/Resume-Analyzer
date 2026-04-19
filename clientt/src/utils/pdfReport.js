const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const clean = (value = "") =>
  String(value)
    .normalize("NFKD")
    .split("")
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code === 9 || code === 10 || code === 13 || (code >= 32 && code <= 126);
    })
    .join("")
    .replace(/[ \t]+/g, " ")
    .trim();

const stripMarkdown = (value = "") =>
  clean(value)
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "- ");

const escapePdfText = (value) =>
  clean(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

const textWidth = (value, size) => clean(value).length * size * 0.48;

const wrapText = (value, maxWidth, size = 10) => {
  const words = clean(value).split(" ").filter(Boolean);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const next = `${line} ${word}`.trim();
    if (line && textWidth(next, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });

  if (line) lines.push(line);
  return lines.length ? lines : [""];
};

const rgb = (hex) => {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
};

class PdfDocument {
  constructor() {
    this.pages = [];
    this.current = null;
    this.y = PAGE_HEIGHT - MARGIN;
    this.addPage();
  }

  addPage() {
    this.current = [];
    this.pages.push(this.current);
    this.y = PAGE_HEIGHT - MARGIN;
    this.drawHeader();
  }

  ensure(height) {
    if (this.y - height < 54) this.addPage();
  }

  command(value) {
    this.current.push(value);
  }

  fillRect(x, y, width, height, color) {
    const [r, g, b] = rgb(color);
    this.command(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x} ${y} ${width} ${height} re f`);
  }

  text(value, x, y, { size = 10, font = "F1", color = "#111827" } = {}) {
    const [r, g, b] = rgb(color);
    this.command(`BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x} ${y} Td (${escapePdfText(value)}) Tj ET`);
  }

  drawHeader() {
    this.fillRect(0, PAGE_HEIGHT - 92, PAGE_WIDTH, 92, "#111827");
    this.fillRect(0, PAGE_HEIGHT - 96, PAGE_WIDTH, 4, "#2563eb");
    this.text("AI RESUME ANALYSIS REPORT", MARGIN, PAGE_HEIGHT - 44, {
      size: 18,
      font: "F2",
      color: "#ffffff",
    });
    this.text("ATS review, keyword priorities, and next actions", MARGIN, PAGE_HEIGHT - 66, {
      size: 10,
      color: "#bfdbfe",
    });
    this.y = PAGE_HEIGHT - 122;
  }

  section(title) {
    this.ensure(34);
    this.y -= 8;
    this.text(title.toUpperCase(), MARGIN, this.y, {
      size: 12,
      font: "F2",
      color: "#1d4ed8",
    });
    this.fillRect(MARGIN, this.y - 8, CONTENT_WIDTH, 1, "#dbeafe");
    this.y -= 24;
  }

  paragraph(value, options = {}) {
    const size = options.size || 10;
    const lines = wrapText(stripMarkdown(value), CONTENT_WIDTH - (options.indent || 0), size);
    this.ensure(lines.length * 14 + 8);
    lines.forEach((line) => {
      this.text(line, MARGIN + (options.indent || 0), this.y, {
        size,
        color: options.color || "#334155",
        font: options.font || "F1",
      });
      this.y -= 14;
    });
    this.y -= options.after ?? 4;
  }

  bullet(value) {
    const lines = wrapText(stripMarkdown(value), CONTENT_WIDTH - 18, 10);
    this.ensure(lines.length * 14 + 6);
    this.text("-", MARGIN, this.y, { size: 10, font: "F2", color: "#2563eb" });
    lines.forEach((line, index) => {
      this.text(line, MARGIN + 16, this.y, { size: 10, color: "#334155" });
      if (index < lines.length - 1) this.y -= 14;
    });
    this.y -= 16;
  }

  metric(label, value, x, color) {
    this.fillRect(x, this.y - 56, 152, 64, "#f8fafc");
    this.fillRect(x, this.y - 56, 4, 64, color);
    this.text(label, x + 14, this.y - 12, { size: 9, color: "#64748b" });
    this.text(value, x + 14, this.y - 40, { size: 22, font: "F2", color: "#0f172a" });
  }
}

const buildSuggestionBullets = (suggestions) =>
  stripMarkdown(suggestions || "No suggestions available.")
    .split(/\n+/)
    .map((line) => line.replace(/^-\s*/, "").trim())
    .filter((line) => line && line.length > 6)
    .slice(0, 12);

const buildPdf = (data) => {
  const doc = new PdfDocument();
  const matchScore = data?.matchScore ? Math.round(data.matchScore * 100) : 0;
  const breakdown = data?.atsBreakdown?.sections || [];
  const missing = data?.missingKeywords || {};

  doc.paragraph(data?.resumeName || "Uploaded resume", { size: 16, font: "F2", color: "#0f172a", after: 0 });
  doc.paragraph(`Target role: ${data?.targetRole || "General"} | Generated: ${new Date().toLocaleString()}`, {
    size: 10,
    color: "#64748b",
    after: 16,
  });

  doc.metric("ATS score", `${data?.atsScore || 0}%`, MARGIN, "#2563eb");
  doc.metric("Job match", `${matchScore}%`, MARGIN + 176, "#059669");
  doc.metric("Skills found", `${data?.skills?.length || 0}`, MARGIN + 352, "#7c3aed");
  doc.y -= 88;

  doc.section("Executive Snapshot");
  doc.paragraph(
    `This report summarizes how the resume aligns with ${data?.targetRole || "the target role"}, which keywords are missing, and what to improve first.`
  );

  doc.section("Detected Skills");
  doc.paragraph(data?.skills?.length ? data.skills.join(", ") : "No skills detected.");

  doc.section("Keyword Priorities");
  [
    ["High priority", missing.high],
    ["Medium priority", missing.medium],
    ["Nice to have", missing.nice],
  ].forEach(([label, items]) => {
    doc.paragraph(`${label}: ${items?.length ? items.join(", ") : "None"}`, {
      font: "F2",
      color: label === "High priority" ? "#b91c1c" : "#334155",
    });
  });

  doc.section("ATS Breakdown");
  if (breakdown.length) {
    breakdown.forEach((item) => doc.bullet(`${item.label}: ${item.score}% - ${item.note}`));
  } else {
    doc.paragraph("No ATS section breakdown was available.");
  }

  doc.section("Skill Roadmap");
  if (data?.roadmap?.length) {
    data.roadmap.forEach((item) => doc.bullet(item));
  } else {
    doc.paragraph("No roadmap items needed yet.");
  }

  doc.section("AI Suggestions");
  buildSuggestionBullets(data?.suggestions).forEach((item) => doc.bullet(item));

  return doc.pages;
};

export const downloadPdfReport = (data) => {
  const pages = buildPdf(data);
  const fontRegularObj = 3 + pages.length * 2;
  const fontBoldObj = fontRegularObj + 1;
  const objects = [];

  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pages
    .map((_, index) => `${3 + index * 2} 0 R`)
    .join(" ")}] /Count ${pages.length} >>`;

  pages.forEach((commands, index) => {
    const pageObj = 3 + index * 2;
    const contentObj = pageObj + 1;
    const stream = `${commands.join("\n")}\n`;
    const footer = `BT /F1 8 Tf 0.392 0.455 0.545 rg ${PAGE_WIDTH - 96} 28 Td (Page ${index + 1} of ${pages.length}) Tj ET\n`;
    const content = stream + footer;

    objects[pageObj] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontRegularObj} 0 R /F2 ${fontBoldObj} 0 R >> >> /Contents ${contentObj} 0 R >>`;
    objects[contentObj] = `<< /Length ${content.length} >>\nstream\n${content}endstream`;
  });

  objects[fontRegularObj] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  objects[fontBoldObj] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  for (let i = 1; i < objects.length; i += 1) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefAt = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${clean(data?.resumeName || "resume-analysis").replace(/\.[^.]+$/, "")}-analysis.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 250);
};
