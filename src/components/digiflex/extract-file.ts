import { unzipSync, strFromU8 } from "fflate";

export async function extractFile(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (["txt", "md", "csv", "json", "xml", "html", "log"].includes(ext ?? "")) return file.text();
  if (ext === "pdf") {
    const pdfjs = await import("pdfjs-dist");
    const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const loading = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    const pdf = await loading.promise;
    const pages: string[] = [];
    try {
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => "str" in item ? item.str : "").join(" "));
      }
      return pages.join("\n\n");
    } finally { await loading.destroy(); }
  }
  if (["docx", "xlsx", "pptx"].includes(ext ?? "")) {
    const entries = unzipSync(new Uint8Array(await file.arrayBuffer()));
    const parts: string[] = [];
    for (const [name, bytes] of Object.entries(entries)) {
      if ((ext === "docx" && /^word\/(document|header\d+|footer\d+)\.xml$/.test(name)) || (ext === "pptx" && /^ppt\/slides\/slide\d+\.xml$/.test(name)) || (ext === "xlsx" && /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(name))) {
        const xml = new DOMParser().parseFromString(strFromU8(bytes), "application/xml");
        parts.push(Array.from(xml.getElementsByTagNameNS("*", ext === "docx" ? "t" : ext === "pptx" ? "t" : name.includes("sharedStrings") ? "t" : "v")).map((n) => n.textContent ?? "").join(" "));
      }
    }
    return parts.join("\n\n");
  }
  // Original bytes are kept privately, but OCR is not available in this runtime.
  return "";
}
