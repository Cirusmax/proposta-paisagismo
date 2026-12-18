import { OFFICE_ADDRESS, renderContract } from './documento.mjs?v=4';

const plans = JSON.parse(document.getElementById('contract-plans').textContent);
const coverage = JSON.parse(document.getElementById('contract-coverage')?.textContent ?? '[]');
const opener = document.querySelector('[data-contract-open]');
const assetsUrl = new URL('.', import.meta.url);
const storageKey = 'almeida-paisagismo:cadastros:v1';
const clientFields = ['client', 'cnpj', 'representative', 'role', 'clientAddress'];
let clients = [];
let activeClient = '';
let editingClient = '';
let storageUnavailable = false;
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
style.href = new URL('formulario.css?v=5', assetsUrl).href;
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

function restoreClients() {
  if (storageUnavailable) return;
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? 'null');
    const records = Array.isArray(saved?.clients) ? saved.clients : [];
    clients = records.filter(record =>
      record && clientFields.every(name => typeof record[name] === 'string' && record[name].trim()));
    activeClient = clients.find(client => client.cnpj === saved?.activeClient)?.cnpj
      ?? clients[clients.length - 1]?.cnpj ?? '';
  } catch {
    storageUnavailable = true;
  }
}

function saveClients() {
  if (storageUnavailable) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ clients, activeClient }));
  } catch {
    storageUnavailable = true;
  }
}

function formValues(form) {
  for (const input of form.elements) {
    if (input.type === 'text') input.value = input.value.trim();
  }
  return form.reportValidity() ? Object.fromEntries(new FormData(form)) : null;
}

function renderClientSummary() {
  const client = clients.find(record => record.cnpj === activeClient);
  formDialog.querySelector('.contract-client-summary').textContent = client
    ? client.cnpj + ' · ' + client.representative
    : '';
}

function showRegistration(client) {
  editingClient = client?.cnpj ?? '';
  const form = formDialog.querySelector('.contract-registration');
  form.reset();
  form.elements.cnpj.setCustomValidity('');
  for (const name of clientFields) form.elements[name].value = client?.[name] ?? '';
  form.querySelector('[data-cancel-registration]').hidden = !clients.length;
  form.querySelector('[data-remove-client]').hidden = !editingClient;
  formDialog.querySelector('#contract-dialog-title').textContent = client ? 'Editar cadastro' : 'Cadastrar empresa';
  formDialog.querySelector('.contract-form').hidden = true;
  form.hidden = false;
  formDialog.scrollTop = 0;
  form.elements.client.focus({ preventScroll: true });
}

function showContract(message = '') {
  const form = formDialog.querySelector('.contract-form');
  const select = form.elements.customer;
  select.replaceChildren(...clients.map(client => new Option(client.client, client.cnpj)));
  select.value = activeClient;
  renderClientSummary();
  form.querySelector('.contract-status').textContent = message;
  formDialog.querySelector('#contract-dialog-title').textContent = 'Gerar contrato';
  formDialog.querySelector('.contract-registration').hidden = true;
  form.hidden = false;
  formDialog.scrollTop = 0;
  select.focus({ preventScroll: true });
}

function saveRegistration(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = formValues(form);
  if (!values) return;
  const cnpj = values.cnpj.replace(/[.\/\s-]/g, '').toUpperCase();
  if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj)) {
    form.elements.cnpj.setCustomValidity('Confira os 14 caracteres do CNPJ.');
    form.elements.cnpj.reportValidity();
    return;
  }
  values.cnpj = cnpj.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, '$1.$2.$3/$4-$5');
  restoreClients();
  if (values.cnpj !== editingClient && clients.some(client => client.cnpj === values.cnpj)) {
    form.elements.cnpj.setCustomValidity('Já existe um cadastro com este CNPJ. Selecione a empresa para editar.');
    form.elements.cnpj.reportValidity();
    return;
  }
  const index = clients.findIndex(client => client.cnpj === editingClient);
  if (index < 0) clients.push(values);
  else clients[index] = values;
  activeClient = values.cnpj;
  saveClients();
  clearDownload();
  form.reset();
  showContract(storageUnavailable
    ? 'Cadastro disponível nesta aba. O navegador não permitiu salvar os dados.'
    : 'Cadastro salvo neste navegador.');
}

function removeRegistration() {
  if (!window.confirm('Remover o cadastro desta empresa deste navegador?')) return;
  const current = editingClient;
  restoreClients();
  clients = clients.filter(client => client.cnpj !== current);
  activeClient = clients[clients.length - 1]?.cnpj ?? '';
  saveClients();
  clearDownload();
  formDialog.querySelector('.contract-registration').reset();
  if (activeClient) showContract();
  else showRegistration();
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
      <h2 id="contract-dialog-title">Gerar contrato</h2>
      <button class="contract-close" type="button" aria-label="Fechar contrato">×</button>
    </div>
    <form class="contract-registration" method="dialog" autocomplete="off" hidden>
      <p class="contract-intro">Preencha os dados que vão constar no contrato. O cadastro fica neste navegador e pode ser reutilizado.</p>
      <div class="contract-fields">
        ${field('client', 'Razão social', 'maxlength="160"', true)}
        ${field('cnpj', 'CNPJ', 'maxlength="24" title="Informe o CNPJ com ou sem a pontuação."')}
        ${field('representative', 'Representante da empresa', 'maxlength="120"')}
        ${field('role', 'Cargo ou poderes de representação', 'maxlength="80" placeholder="Ex.: sócio-administrador"', true)}
        ${field('clientAddress', 'Endereço da empresa', 'maxlength="240" placeholder="Logradouro, número, município/UF e CEP"', true)}
      </div>
      <div class="contract-actions">
        <button class="btn btn-primary" type="submit">Salvar cadastro</button>
        <button class="btn btn-secondary" type="button" data-cancel-registration hidden>Voltar</button>
        <button class="btn btn-secondary" type="button" data-remove-client hidden>Remover cadastro</button>
      </div>
    </form>
    <form class="contract-form" method="dialog" autocomplete="off" hidden>
      <p class="contract-intro">Selecione a empresa e confira os dados da contratação para baixar o PDF.</p>
      <div class="contract-customer">
        <label>Empresa cadastrada<select name="customer" required></select></label>
        <p class="contract-client-summary"></p>
        <div class="contract-customer-actions">
          <button type="button" data-edit-client>Editar cadastro</button>
          <button type="button" data-new-client>Novo cadastro</button>
        </div>
      </div>
      <div class="contract-fields">
        <label class="contract-wide">Plano ou projeto<select name="plan" required></select></label>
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
        <button class="btn btn-primary" type="submit">Gerar e baixar PDF</button>
        <a class="btn btn-secondary contract-download" hidden>Baixar novamente</a>
      </div>
    </form>`;
  const form = dialog.querySelector('.contract-form');
  const registration = dialog.querySelector('.contract-registration');
  const select = form.elements.plan;
  for (const plan of plans) select.add(new Option(plan.name, plan.id));
  dialog.querySelector('.contract-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    generation += 1;
    clearDownload();
    form.reset();
    registration.reset();
    for (const input of form.elements) input.disabled = false;
    for (const status of dialog.querySelectorAll('.contract-status')) status.textContent = '';
    opener.focus();
  });
  registration.elements.cnpj.addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  registration.addEventListener('submit', saveRegistration);
  dialog.querySelector('[data-cancel-registration]').addEventListener('click', () => {
    registration.reset();
    showContract();
  });
  dialog.querySelector('[data-remove-client]').addEventListener('click', removeRegistration);
  dialog.querySelector('[data-new-client]').addEventListener('click', () => showRegistration());
  dialog.querySelector('[data-edit-client]').addEventListener('click', () =>
    showRegistration(clients.find(client => client.cnpj === activeClient)));
  form.elements.customer.addEventListener('change', event => {
    const chosen = event.currentTarget.value;
    restoreClients();
    if (clients.some(client => client.cnpj === chosen)) activeClient = chosen;
    saveClients();
    clearDownload();
    if (activeClient) showContract();
    else showRegistration();
  });
  form.addEventListener('input', () => {
    clearDownload();
    showPriceNote();
    form.querySelector('.contract-status').textContent = '';
  });
  select.addEventListener('change', applyPlan);
  form.addEventListener('submit', prepareDownload);
  document.body.append(dialog);
  return dialog;
}

async function prepareDownload(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = form.querySelector('.contract-status');
  const fields = [...form.elements];
  const contract = formValues(form);
  if (!contract) return;
  const client = clients.find(record => record.cnpj === contract.customer);
  if (!client) return;
  const values = { ...contract, ...client };
  values.amount = Number(values.amount);
  const plan = product;
  clearDownload();
  const request = ++generation;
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
    link.click();
    status.textContent = 'PDF gerado. Use Baixar novamente se o download não iniciar.';
    link.focus();
  } catch {
    if (formDialog.open && request === generation) status.textContent = 'Não foi possível gerar o PDF. Tente novamente.';
  } finally {
    if (request === generation) {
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
  generation += 1;
  clearDownload();
  restoreClients();
  const form = formDialog.querySelector('.contract-form');
  form.reset();
  for (const input of form.elements) input.disabled = false;
  const today = dateToday();
  for (const name of ['signed', 'start', 'due']) form.elements[name].value = today;
  form.elements.plan.value = selectedPlan || plans[0].id;
  applyPlan();
  formDialog.showModal();
  if (activeClient) showContract();
  else showRegistration();
  getAssets().catch(() => {});
});
