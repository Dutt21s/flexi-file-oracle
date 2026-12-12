import { describe, expect, it } from "vitest";
import { zipSync, strToU8 } from "fflate";
import { extractFile } from "../components/digiflex/extract-file";

const file = (name: string, entries: Record<string,string>) => {
 const bytes = zipSync(Object.fromEntries(Object.entries(entries).map(([key,value]) => [key,strToU8(value)])));
 const result = new File([bytes],name);
 result.arrayBuffer = async () => bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer;
 return result;
};
describe("Source document formats", () => {
 it("reads Word document text", async () => { expect(await extractFile(file("check.docx",{"word/document.xml":'<w:document xmlns:w="w"><w:p><w:r><w:t>Migration document text</w:t></w:r></w:p></w:document>'}))).toBe("Migration document text"); });
 it("reads slide text", async () => { expect(await extractFile(file("check.pptx",{"ppt/slides/slide1.xml":'<a:p xmlns:a="a"><a:t>Migration slide text</a:t></a:p>'}))).toBe("Migration slide text"); });
 it("resolves spreadsheet shared and inline strings with numeric cells", async () => { expect(await extractFile(file("check.xlsx",{"xl/sharedStrings.xml":'<sst><si><t>Revenue</t></si></sst>',"xl/worksheets/sheet1.xml":'<worksheet><row><c t="s"><v>0</v></c><c><v>250</v></c><c t="inlineStr"><is><t>USD</t></is></c></row></worksheet>'}))).toContain("Revenue\t250\tUSD"); });
});
