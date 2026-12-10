// Gera os arquivos Word e PDF a partir do texto da ata.
const FORMATO_PADRAO = { fonte: 'Arial', tamanho: 12, alinhamento: 'justify', entrelinha: 1.15, mSup: 3, mEsq: 3, mInf: 2, mDir: 2 };

const linhasDe = t => (t || '').split('\n').map(s => s.trim()).filter(Boolean);

async function gerarDocx(ata, f) {
  const D = docx;
  const twip = cm => Math.round(cm * 566.93);
  const espaco = { line: Math.round(f.entrelinha * 240), lineRule: 'auto', before: 0, after: 0 };
  const par = (texto, op = {}) => new D.Paragraph({
    alignment: op.al || D.AlignmentType.LEFT, spacing: espaco, keepNext: op.junto, keepLines: op.junto,
    children: [new D.TextRun({ text: texto, bold: op.negrito })]
  });
  const corpoAl = f.alinhamento === 'justify' ? D.AlignmentType.JUSTIFIED : D.AlignmentType.LEFT;
  const filhos = [
    ...linhasDe(ata.titulo).map(l => par(l, { al: D.AlignmentType.CENTER, negrito: true })),
    par(''),
    ...linhasDe(ata.corpo).map(l => par(l, { al: corpoAl }))
  ];
  for (const nome of linhasDe(ata.assinaturas)) {
    const c = { al: D.AlignmentType.CENTER, junto: true };
    filhos.push(par('', c), par('', c), par('_________________________________________', c),
      par(nome, { al: D.AlignmentType.CENTER }));
  }
  const documento = new D.Document({
    styles: { default: { document: { run: { font: f.fonte, size: f.tamanho * 2, language: { value: 'pt-BR' } } } } },
    sections: [{
      properties: { page: {
        size: { width: 11906, height: 16838 },
        margin: { top: twip(f.mSup), bottom: twip(f.mInf), left: twip(f.mEsq), right: twip(f.mDir) }
      } },
      children: filhos
    }]
  });
  return D.Packer.toBlob(documento);
}

// O PDF usa Helvetica (mesmas medidas da Arial) ou Times, fontes embutidas em todo leitor de PDF.
function gerarPdf(ata, f) {
  const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  const familia = f.fonte === 'Times New Roman' ? 'times' : 'helvetica';
  const esq = f.mEsq * 10, topo = f.mSup * 10;
  const largura = 210 - esq - f.mDir * 10, fundo = 297 - f.mInf * 10;
  const alt = f.tamanho * 0.352778 * 1.15 * f.entrelinha;
  let y = topo;
  const limpa = t => t.normalize('NFC').replace(/\t/g, ' ').replace(/[‐‑‒]/g, '-')
    .replace(/[^\x20-\x7E -ÿ–—‘’“”•…€]/g, '?');
  const estilo = negrito => { pdf.setFont(familia, negrito ? 'bold' : 'normal'); pdf.setFontSize(f.tamanho); };
  const cabe = n => { if (y + n * alt > fundo && y > topo) { pdf.addPage(); y = topo; } };

  function quebrar(texto) {
    const linhas = []; let atual = '';
    for (let palavra of limpa(texto).split(/ +/).filter(Boolean)) {
      const teste = atual ? atual + ' ' + palavra : palavra;
      if (pdf.getTextWidth(teste) <= largura) { atual = teste; continue; }
      if (atual) linhas.push(atual);
      while (pdf.getTextWidth(palavra) > largura) {
        let i = palavra.length - 1;
        while (i > 1 && pdf.getTextWidth(palavra.slice(0, i)) > largura) i--;
        linhas.push(palavra.slice(0, i)); palavra = palavra.slice(i);
      }
      atual = palavra;
    }
    if (atual) linhas.push(atual);
    return linhas;
  }
  function escrever(texto, alinhamento, negrito) {
    estilo(negrito);
    const linhas = quebrar(texto);
    linhas.forEach((linha, i) => {
      cabe(1);
      const base = y + f.tamanho * 0.352778;
      const palavras = linha.split(' ');
      if (alinhamento === 'center') pdf.text(linha, esq + largura / 2, base, { align: 'center' });
      else if (alinhamento === 'justify' && i < linhas.length - 1 && palavras.length > 1) {
        const soma = palavras.reduce((s, p) => s + pdf.getTextWidth(p), 0);
        const vao = (largura - soma) / (palavras.length - 1);
        let x = esq;
        for (const p of palavras) { pdf.text(p, x, base); x += pdf.getTextWidth(p) + vao; }
      } else pdf.text(linha, esq, base);
      y += alt;
    });
  }
  linhasDe(ata.titulo).forEach(l => escrever(l, 'center', true));
  y += alt;
  linhasDe(ata.corpo).forEach(l => escrever(l, f.alinhamento, false));
  for (const nome of linhasDe(ata.assinaturas)) {
    cabe(4); y += 2 * alt;
    escrever('_________________________________________', 'center');
    escrever(nome, 'center');
  }
  return pdf.output('blob');
}
