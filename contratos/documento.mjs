const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'long', timeZone: 'UTC',
});
const calendarDate = value => new Date(value + 'T12:00:00Z');
const formatDate = value => value ? dateFormatter.format(calendarDate(value)) : '____/____/________';
const blank = '________________________________';
const field = value => value || blank;
export const OFFICE_ADDRESS = 'Avenida Josué de Queiroz, nº 915, Matosinhos, São João del-Rei/MG';

function annualScope(plan) {
  const writing = plan.drafts
    ? 'Até ' + plan.drafts + ' novas minutas de contratos ou aditivos de rotina por mês.'
    : 'A elaboração de novas minutas de contratos ou aditivos depende de orçamento separado.';
  return [
    'Implantação estimada em 60 a 90 dias, conforme o volume e o acesso aos documentos. Abrange diagnóstico de vínculos CLT e PJ, jornada, escalas, folgas, contratos, débitos e processos existentes. A orientação trabalhista observará as regras legais e coletivas aplicáveis.',
    'Até ' + plan.reviews + ' contratos revisados ou acompanhados por mês. ' + writing + ' Documentos com volume ou complexidade fora da rotina serão dimensionados antes do início da tarefa, com orçamento prévio para eventual serviço excedente.',
    plan.directContact,
    'Cobrança extrajudicial incluída. Mediante conferência dos documentos, autorização e recolhimento das custas cabíveis, o Contratado poderá ajuizar até ' + plan.executions + ' novas execuções de título extrajudicial por mês e ' + plan.collection + '. Os limites de ajuizamento são independentes e os saldos expiram ao fim de cada mês ou trimestre contratual.',
    'A cobrança judicial incluída abrange o acompanhamento ordinário em primeira instância durante a vigência. Recursos, atuação em instância superior, incidentes autônomos e outros atos fora do acompanhamento ordinário dependem de contratação específica.',
    plan.defense + ' Quando incluída, a defesa cobre análise dos autos, elaboração e protocolo da peça inicial. Audiências, provas, acompanhamento integral e recursos serão combinados por escrito. A representação de empregado incluído no processo depende de análise de conflito de interesses e contratação própria.',
    'Acompanhamento com quadro mensal da agenda dos próximos 60 dias, revisão trimestral das prioridades e avaliação da renovação no décimo mês.',
  ];
}

export function contractRows(plan, values = {}) {
  const annual = Boolean(plan.months);
  const fixed = currency.format(values.amount ?? plan.amount);
  const sections = [
    ['PRIMEIRA', 'DO OBJETO E DA VIGÊNCIA', [
      annual
        ? 'A Contratante contrata assessoria jurídica empresarial para a atividade de paisagismo no ' + plan.name + ', por 12 meses, com início em ' + formatDate(values.start) + '. Os períodos mensal e trimestral contam da data de início do ciclo contratual. Qualquer renovação depende de novo ajuste escrito.'
        : 'A Contratante contrata o projeto avulso ' + plan.name + ', com prazo de ' + plan.days + ' dias corridos a partir da reunião de abertura e do recebimento dos documentos essenciais. A data de início prevista é ' + formatDate(values.start) + '. O projeto encerra-se na entrega final, sem renovação automática ou compromisso de contratação continuada.',
      'A prestação é obrigação de meio. O Contratado empregará os meios técnicos e lícitos adequados ao objeto, com atuação processual quando prevista e mediante procuração própria.',
    ]],
    ['SEGUNDA', 'DO ESCOPO DOS SERVIÇOS', annual ? annualScope(plan) : [...plan.scope, plan.milestones]],
    ['TERCEIRA', 'DOS HONORÁRIOS E DO PAGAMENTO', annual ? [
      'Os honorários fixos são de ' + fixed + ' por mês, em 12 mensalidades. A primeira vence em ' + formatDate(values.due) + '. As próximas vencem no mesmo dia dos meses seguintes ou no último dia do mês quando este não contiver o dia indicado. O meio de pagamento será informado pelo Contratado.',
      'São devidos honorários de êxito de 20% sobre cada valor efetivamente recuperado pela Contratante em cobrança extrajudicial ou judicial conduzida no âmbito do contrato, inclusive por acordo ou pagamento direto. A incidência ocorre uma única vez sobre cada quantia recebida. Em acordo parcelado, o êxito é apurado à medida que cada parcela for paga.',
      'A Contratante comunicará pagamentos e propostas de acordo vinculados às cobranças encaminhadas. A transação preserva os honorários devidos segundo este contrato. Eventuais honorários sucumbenciais pertencem ao Contratado, observados os limites éticos e legais aplicáveis.',
    ] : [
      'Pelo escopo integral do projeto são devidos honorários fixos de ' + fixed + ', em parcela única com vencimento em ' + formatDate(values.due) + '. O meio de pagamento será informado pelo Contratado.',
    ]],
    ['QUARTA', 'DA ABRANGÊNCIA TERRITORIAL, DAS DILIGÊNCIAS E DAS DESPESAS', [
      'A cobertura territorial dos serviços contratados é a comarca de São João del-Rei/MG, respeitados os limites do plano ou projeto. Os atos presenciais incluídos são os do escopo que ocorram no município de São João del-Rei. Atos remotos relacionados ao escopo podem ser ajustados por escrito quando o caso envolver outro local.',
      'Diligência física em qualquer outro município, inclusive quando integrar a mesma comarca, ou em outra comarca depende de orçamento prévio e aceite escrito da Contratante. O orçamento discriminará os honorários adicionais e as despesas aplicáveis, inclusive deslocamento, transporte, pedágio, estacionamento, hospedagem ou correspondente local, conforme o caso.',
      'Custas e taxas judiciais, emolumentos, perícias, despesas de terceiros e outros desembolsos necessários ficam a cargo da Contratante, ainda que o serviço esteja no escopo. O Contratado comunicará os valores cabíveis e eventual adiantamento será reembolsado mediante comprovação.',
    ]],
    ['QUINTA', 'DAS OBRIGAÇÕES DAS PARTES E DO ATENDIMENTO', [
      'A Contratante indicará responsável pelas solicitações e autorizações, entregará documentos e informações completos em tempo hábil e comunicará citações, prazos, pagamentos e mudanças relevantes para o trabalho.',
      'O Contratado manterá o sigilo profissional, informará o andamento e a necessidade de medidas, despesas ou autorizações. Acordos, renúncia a direitos e atos que exijam poderes específicos dependem da autorização correspondente.',
      annual
        ? 'Atendimento em dias úteis, das 9h às 18h, horário de Brasília, por telefone ou WhatsApp. Reuniões poderão ser agendadas em situações urgentes ou de maior complexidade. ' + plan.response + ' O primeiro retorno informa a prioridade e a previsão de entrega. A resposta conclusiva segue o prazo combinado para a demanda.'
        : 'As prioridades, documentos essenciais e forma de acompanhamento serão confirmados na abertura. A efetiva implementação administrativa das orientações será alinhada com a Contratante, seu departamento pessoal ou sua contabilidade.',
    ]],
    ['SEXTA', 'DO ENCERRAMENTO E DA RESCISÃO', [
      annual
        ? 'O contrato tem prazo inicial de 12 meses. Em caso de término antecipado, a parte que o solicitar comunicará a outra por escrito. Permanecem devidos valores vencidos, honorários proporcionais ao trabalho realizado e despesas comprovadas. Quando legalmente devido, o êxito posterior será apurado na proporção da atuação prestada nas demandas abrangidas.'
        : 'A Contratante pode encerrar o projeto antes do prazo mediante comunicação escrita, sem multa de fidelidade. As partes apurarão os honorários proporcionais ao trabalho prestado e as despesas comprovadas, com acerto de eventual saldo pago ou devido.',
      ...(annual ? [
        'Se a Contratante encerrar a assessoria por iniciativa própria e sem justa causa antes do fim do prazo inicial de 12 meses, as partes estipulam multa compensatória de 20% sobre os honorários fixos vincendos correspondentes ao período restante, nos limites em que a cobrança for legalmente admitida.',
        'A multa fica afastada quando o encerramento decorrer de revogação ou renúncia de mandato, de descumprimento do contrato pelo Contratado ou de comum acordo entre as partes. O pagamento da multa não é condição para o encerramento da assessoria.',
      ] : []),
      'O encerramento será acompanhado da devolução ou disponibilização dos documentos e da comunicação dos prazos conhecidos que exijam providência. Eventual revogação ou renúncia de mandato observará os deveres profissionais e os prazos legais aplicáveis.',
    ]],
    ['SÉTIMA', 'DO CASO FORTUITO OU DA FORÇA MAIOR', [
      'A parte impedida por caso fortuito ou força maior comunicará a outra tão logo possível. Os prazos e atividades afetados serão reavaliados de acordo com o art. 393 do Código Civil e com os prazos legais aplicáveis.',
    ]],
    ['OITAVA', 'DO FORO', [
      'As partes elegem o foro da comarca de São João del-Rei/MG, local de cumprimento das obrigações deste contrato, para controvérsias relativas ao instrumento, ressalvadas as competências legais inderrogáveis.',
    ]],
  ];
  const client = values.client
    ? [{
      type: 'party',
      text: 'CONTRATANTE: ' + values.client + ', CNPJ nº ' + field(values.cnpj) + ', com sede em ' + field(values.clientAddress) + ', neste ato representada por ' + field(values.representative) + ', na qualidade de ' + field(values.role) + '.',
    }]
    : [
      { type: 'field', text: 'CONTRATANTE:', label: 'Razão social' },
      { type: 'field', label: 'CNPJ' },
      { type: 'field', label: 'Endereço da empresa' },
      { type: 'field', label: 'Nome completo do representante' },
      { type: 'field', label: 'Cargo ou poderes de representação' },
    ];
  return [
    { type: 'title', text: 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS E HONORÁRIOS ADVOCATÍCIOS' },
    ...client,
    { type: 'party', text: 'CONTRATADO: Giovanni Antonio de Almeida Junior, advogado, OAB/MG nº 243.122, com endereço profissional em ' + (values.officeAddress || OFFICE_ADDRESS) + '.' },
    ...sections.flatMap(([number, title, paragraphs]) => [
      { type: 'heading', text: 'CLÁUSULA ' + number + ' - ' + title },
      ...(number === 'SEGUNDA' ? [{ type: 'coverage' }] : []),
      ...paragraphs.map(text => ({ type: 'paragraph', text })),
    ]),
    { type: 'closing', text: 'As partes firmam este contrato em vias de igual teor ou por assinatura eletrônica.', date: (values.city || 'São João del-Rei/MG') + ', ' + formatDate(values.signed) + '.', signatures: [
      { role: 'CONTRATANTE', names: [values.client, values.representative].filter(Boolean) },
      { role: 'CONTRATADO', names: ['Giovanni Antonio de Almeida Junior | OAB/MG 243.122'] },
    ] },
  ];
}

// PDF layout of createOfficePdf in the finance console.
export function renderContract(jsPDF, { logo, font }, plan, values = {}, coverage = []) {
  const doc = new jsPDF({ format: 'a4', unit: 'mm', compress: true });
  doc.addFileToVFS('Questrial-Regular.ttf', font);
  doc.addFont('Questrial-Regular.ttf', 'Questrial', 'normal');
  doc.setFont('Questrial', 'normal');
  doc.setProperties({ title: 'Contrato de honorários advocatícios - ' + plan.name, author: 'Almeida Advocacia' });
  const left = 22, width = 166, bottom = 267, line = 5.2;
  const ink = [28, 43, 65], soft = [91, 100, 114], accent = [120, 138, 189], rule = [226, 226, 224];
  const subtitle = 'Contrato de honorários advocatícios';
  const signatureInset = 16;
  const signatureWidth = width - 2 * signatureInset;
  let y;
  function header(first) {
    doc.setFillColor(...ink);
    doc.rect(0, 0, 210, 5, 'F');
    doc.addImage(logo, 'PNG', 22, 18, 18, 18 * 462 / 510);
    doc.setTextColor(...ink);
    doc.setFontSize(18);
    doc.text('Almeida Advocacia', 46, 25);
    doc.setTextColor(...soft);
    doc.setFontSize(10);
    doc.text(subtitle + (first ? '' : ' | Continuação'), 46, 32);
    doc.setDrawColor(...rule);
    doc.line(22, 43, 188, 43);
    y = first ? 59 : 54;
  }
  function nextPage() {
    const size = doc.getFontSize();
    const color = doc.getTextColor();
    doc.addPage();
    header(false);
    doc.setFontSize(size);
    doc.setTextColor(color);
  }
  function paragraph(lines, justify = false) {
    for (const [index, text] of lines.entries()) {
      if (y > bottom || (lines.length - index === 2 && y + line > bottom)) nextPage();
      const words = text.trim().split(/\s+/);
      if (justify && index < lines.length - 1 && words.length > 1) {
        const letters = words.reduce((sum, word) => sum + doc.getTextWidth(word), 0);
        const spacing = (width - letters) / (words.length - 1);
        let x = left;
        // Explicit word spacing keeps both margins aligned when a paragraph crosses pages.
        for (const word of words) {
          doc.text(word, x, y);
          x += doc.getTextWidth(word) + spacing;
        }
      } else {
        doc.text(text, left, y);
      }
      y += line;
    }
  }
  function coverageTable(group) {
    const isAnnual = Boolean(plan.months);
    const widths = isAnnual ? [44, 40, 40, 42] : [50, 116];
    const selected = isAnnual
      ? group.columns.findIndex(column => 'Plano ' + column === plan.name)
      : 1;
    const pad = 2.5, rowLine = 4;
    doc.setFontSize(9.5);
    const wrap = cells => cells.map((cell, index) => doc.splitTextToSize(cell, widths[index] - 2 * pad));
    const rowHeight = cells => Math.max(...cells.map(cell => cell.length)) * rowLine + 2 * pad;
    const headers = wrap(group.columns.map((column, index) =>
      isAnnual && index === selected ? column + ' (contratado)' : column));
    const rows = group.rows.map(wrap);
    const headerHeight = rowHeight(headers);
    function drawRow(cells, top, height, isHeader) {
      let x = left;
      for (const [index, cell] of cells.entries()) {
        const active = index === selected;
        doc.setFillColor(...(isHeader ? (active ? ink : soft) : (active ? [231, 234, 245] : [255, 255, 255])));
        doc.setDrawColor(...rule);
        doc.rect(x, top, widths[index], height, 'FD');
        doc.setTextColor(...(isHeader ? [255, 255, 255] : ink));
        for (const [offset, text] of cell.entries()) {
          doc.text(text, x + pad, top + pad + 2.9 + offset * rowLine);
        }
        x += widths[index];
      }
    }
    function drawTitle(continued) {
      doc.setFontSize(10);
      doc.setTextColor(...accent);
      doc.text(group.title + (continued ? ' | Continuação' : ''), left, y);
      y += 3.2;
      doc.setFontSize(9.5);
      drawRow(headers, y, headerHeight, true);
      y += headerHeight;
    }
    const height = rows.reduce((total, cells) => total + rowHeight(cells), headerHeight + 4);
    if (y + height > bottom && height <= bottom - 54) nextPage();
    drawTitle(false);
    for (const cells of rows) {
      const cellHeight = rowHeight(cells);
      if (y + cellHeight > bottom) {
        nextPage();
        drawTitle(true);
      }
      drawRow(cells, y, cellHeight, false);
      y += cellHeight;
    }
    doc.setFontSize(9);
    doc.setTextColor(...soft);
    y += 5;
    paragraph(doc.splitTextToSize(group.caption, width));
    y += 3.2;
  }
  header(true);
  for (const row of contractRows(plan, values)) {
    doc.setFontSize(row.type === 'title' ? 21 : 11);
    doc.setTextColor(...(row.type === 'heading' ? accent : ink));
    if (row.type === 'field') {
      if (row.text) {
        doc.text(row.text, left, y);
        y += 8;
      }
      doc.text(row.label, left, y);
      doc.setDrawColor(...rule);
      doc.line(left + doc.getTextWidth(row.label) + 3, y + .4, left + width, y + .4);
      y += 8;
      continue;
    }
    if (row.type === 'coverage') {
      if (!coverage.length) continue;
      const summary = plan.months
        ? 'Quadro de serviços. A coluna destacada (' + plan.name + ') identifica a cobertura contratada. As condições desta cláusula complementam o quadro.'
        : 'Quadro de serviços e entregas do projeto. As condições desta cláusula complementam o quadro.';
      paragraph(doc.splitTextToSize(summary, width), true);
      y += 3.2;
      for (const group of coverage) coverageTable(group);
      continue;
    }
    const lines = doc.splitTextToSize(row.text, width);
    if (row.type === 'title') {
      for (const text of lines) {
        doc.text(text, left, y);
        y += 9;
      }
      y += 10;
    } else if (row.type === 'closing') {
      doc.setFontSize(9);
      const blocks = row.signatures.map(({ role, names }) => ({
        role,
        names: names.flatMap(name => doc.splitTextToSize(name, signatureWidth)),
      }));
      const signatureHeight = blocks.reduce((total, block) =>
        total + 13 + 6 + 4 + 5 + (block.names.length || 2) * 4, 0);
      doc.setFontSize(11);
      const dateLines = doc.splitTextToSize(row.date, width);
      if (y + (lines.length + dateLines.length) * line + signatureHeight + 3.2 > bottom) nextPage();
      paragraph(lines, true);
      paragraph(dateLines);
      y += 3.2;
      doc.setFontSize(9);
      doc.setDrawColor(...accent);
      for (const block of blocks) {
        y += 13;
        doc.line(left + signatureInset, y, left + width - signatureInset, y);
        y += 6;
        doc.text(block.role, 105, y, { align: 'center' });
        y += 4;
        if (block.names.length) {
          for (const name of block.names) {
            doc.text(name, 105, y, { align: 'center' });
            y += 4;
          }
        } else {
          doc.text('Nome do representante:', left + signatureInset, y + 2);
          doc.line(left + signatureInset + 34, y + 2.5, left + width - signatureInset, y + 2.5);
          y += 8;
        }
        y += 5;
      }
    } else {
      const reserve = row.type === 'heading' ? 2 * line : 0;
      if ((row.type === 'heading' || row.type === 'party') && y + lines.length * line + reserve > bottom) nextPage();
      paragraph(lines, row.type !== 'heading');
      y += row.type === 'party' ? 7 : 3.2;
    }
  }
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(...soft);
    doc.setDrawColor(...rule);
    doc.line(22, 279, 188, 279);
    doc.text('Almeida Advocacia | ' + subtitle, left, 286);
    doc.text(page + ' / ' + pages, 188, 286, { align: 'right' });
  }
  return doc;
}
