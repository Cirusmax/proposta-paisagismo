import { OFFICE_ADDRESS, renderContract } from './documento.mjs?v=4';

const plans = JSON.parse(document.getElementById('contract-plans').textContent);
const coverage = JSON.parse(document.getElementById('contract-coverage')?.textContent ?? '[]');
const opener = document.querySelector('[data-contract-open]');
const assetsUrl = new URL('.', import.meta.url);
let selectedPlan;
let formDialog;
let product;
let pdfUrl;
let loadAssets;
let generation = 0;

const dateToday = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts();
  const value = type => parts.find(part => part.type === type).value;
  return [value('year'), value('month'), value('day')].join('-');
};

const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = new URL('formulario.css', assetsUrl).href;
document.head.append(style);
opener.hidden = false;

function getAssets() {
  loadAssets ??= Promise.all([
    new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('jspdf.umd.min.js', assetsUrl).href;
      script.onload = () => window.jspdf?.jsPDF ? resolve(window.jspdf.jsPDF) : reject(new Error('PDF indisponível'));
      script.onerror = () => { script.remove(); reject(new Error('PDF indisponível')); };
      document.head.append(script);
    }),
    fetchAsset('Questrial-Regular.ttf').then(data => btoa(Array.from(new Uint8Array(data), byte => String.fromCharCode(byte)).join(''))),
    fetchAsset('logo.png').then(data => new Uint8Array(data)),
  ]).catch(error => {
    loadAssets = undefined;
    throw error;
  });
  return loadAssets;
}

async function fetchAsset(filename) {
  const response = await fetch(new URL(filename, assetsUrl));
  if (!response.ok) throw new Error('Não foi possível carregar os arquivos do PDF');
  return response.arrayBuffer();
}

function clearDownload() {
  if (!pdfUrl) return;
  URL.revokeObjectURL(pdfUrl);
  pdfUrl = undefined;
  const link = formDialog.querySelector('.contract-download');
  link.hidden = true;
  link.removeAttribute('href');
}

function showPriceNote() {
  const price = Number(formDialog.querySelector('[name=amount]').value);
  formDialog.querySelector('.contract-price-note').hidden = !product.months || price >= 3000;
}

function applyPlan() {
  const select = formDialog.querySelector('[name=plan]');
  product = plans.find(plan => plan.id === select.value);
  formDialog.querySelector('[name=amount]').value = product.amount.toFixed(2);
  formDialog.querySelector('.contract-price-label').textContent = product.months
    ? 'Honorários mensais (R$)' : 'Honorários do projeto (R$)';
  formDialog.querySelector('.contract-payment-label').textContent = product.months
    ? 'Primeiro vencimento' : 'Vencimento da parcela única';
  showPriceNote();
}

const field = (name, label, attributes = '', wide = false) =>
  '<label' + (wide ? ' class="contract-wide"' : '') + '>' + label
    + '<input name="' + name + '" required ' + attributes + '></label>';

function createDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'contract-dialog';
  dialog.setAttribute('aria-labelledby', 'contract-dialog-title');
  dialog.innerHTML = `
    <div class="contract-head">
      <h2 id="contract-dialog-title">Preparar contrato</h2>
      <button class="contract-close" type="button" aria-label="Fechar contrato">×</button>
    </div>
    <form class="contract-form" autocomplete="off">
      <p class="contract-intro">Preencha os dados para baixar o PDF. O preenchimento fica no seu navegador.</p>
      <div class="contract-fields">
        <label class="contract-wide">Plano ou projeto<select name="plan" required></select></label>
        ${field('client', 'Razão social', 'maxlength="160"', true)}
        ${field('cnpj', 'CNPJ', 'maxlength="24" title="Informe o CNPJ com ou sem a pontuação."')}
        ${field('representative', 'Representante da empresa', 'maxlength="120"')}
        ${field('role', 'Cargo ou poderes de representação', 'maxlength="80" placeholder="Ex.: sócio-administrador"', true)}
        ${field('clientAddress', 'Endereço da empresa', 'maxlength="240" placeholder="Logradouro, número, município/UF e CEP"', true)}
        ${field('officeAddress', 'Endereço profissional do advogado', 'maxlength="240" value="' + OFFICE_ADDRESS + '"', true)}
        ${field('city', 'Município/UF da assinatura', 'maxlength="100" value="São João del-Rei/MG"', true)}
        ${field('signed', 'Data da assinatura', 'type="date"')}
        ${field('start', 'Início previsto', 'type="date"')}
        <label><span class="contract-price-label">Honorários (R$)</span><input name="amount" type="number" min="0.01" max="99999999" step="0.01" required></label>
        <label><span class="contract-payment-label">Vencimento</span><input name="due" type="date" required></label>
      </div>
      <p class="contract-price-note" hidden>O valor está abaixo da referência nominal do item 4.13 da OAB/MG para assessoria mensal. Confira o enquadramento e ajuste o valor quando necessário antes da assinatura. <a href="https://tabela2026.oabmg.org.br/" target="_blank" rel="noopener noreferrer">Consultar tabela</a></p>
      <p class="contract-status" role="status" aria-live="polite"></p>
      <div class="contract-actions">
        <button class="btn btn-primary" type="submit">Preparar PDF</button>
        <a class="btn btn-secondary contract-download" hidden>Baixar PDF</a>
      </div>
    </form>`;
  const form = dialog.querySelector('form');
  const select = form.elements.plan;
  for (const plan of plans) select.add(new Option(plan.name, plan.id));
  form.elements.signed.value = dateToday();
  form.elements.start.value = dateToday();
  form.elements.due.value = dateToday();
  dialog.querySelector('.contract-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    generation += 1;
    clearDownload();
    form.reset();
    for (const input of form.elements) input.disabled = false;
    form.elements.signed.value = dateToday();
    form.elements.start.value = dateToday();
    form.elements.due.value = dateToday();
    dialog.querySelector('.contract-status').textContent = '';
    opener.focus();
  });
  form.addEventListener('input', () => {
    clearDownload();
    showPriceNote();
    dialog.querySelector('.contract-status').textContent = '';
  });
  select.addEventListener('change', applyPlan);
  form.addEventListener('submit', prepareDownload);
  document.body.append(dialog);
  return dialog;
}

async function prepareDownload(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('.contract-status');
  const fields = [...form.elements].filter(input => input.name);
  for (const input of fields) {
    if (input.type === 'text') input.value = input.value.trim();
  }
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form));
  const cnpj = values.cnpj.replace(/[.\/\s-]/g, '').toUpperCase();
  if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj)) {
    status.textContent = 'Confira os 14 caracteres do CNPJ.';
    form.elements.cnpj.focus();
    return;
  }
  values.cnpj = cnpj.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, '$1.$2.$3/$4-$5');
  values.amount = Number(values.amount);
  const plan = product;
  clearDownload();
  const request = ++generation;
  button.disabled = true;
  for (const input of fields) input.disabled = true;
  status.textContent = 'Preparando o PDF…';
  try {
    const [jsPDF, font, logo] = await getAssets();
    if (!formDialog.open || request !== generation) return;
    const doc = renderContract(jsPDF, { font, logo }, plan, values, coverage);
    pdfUrl = URL.createObjectURL(doc.output('blob'));
    const link = form.querySelector('.contract-download');
    link.href = pdfUrl;
    link.download = 'contrato-' + plan.id + '.pdf';
    link.hidden = false;
    status.textContent = 'PDF pronto para baixar e assinar.';
    link.focus();
  } catch {
    if (formDialog.open && request === generation) status.textContent = 'Não foi possível gerar o PDF. Tente novamente.';
  } finally {
    if (request === generation) {
      button.disabled = false;
      for (const input of fields) input.disabled = false;
    }
  }
}

for (const link of document.querySelectorAll('[data-plan]')) {
  link.addEventListener('click', () => {
    selectedPlan = link.dataset.plan.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  });
}
opener.addEventListener('click', () => {
  formDialog ??= createDialog();
  formDialog.querySelector('[name=plan]').value = selectedPlan || plans[0].id;
  applyPlan();
  formDialog.showModal();
});
