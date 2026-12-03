const products = [
  { id: "x-salada", name: "X-Salada", price: 18, image: "/images/x-salada.png" },
  { id: "x-bacon", name: "X-Bacon", price: 22, image: "/images/x-bacon.png" },
  { id: "batata", name: "Batata frita", price: 12, image: "/images/batata-frita.png" },
  { id: "refrigerante", name: "Refrigerante lata", price: 6, image: "/images/refrigerante.png" },
  { id: "suco", name: "Suco natural", price: 8, image: "/images/suco-natural.png" },
];

const searchTargets = [
  { label: "Cardápio", terms: "cardapio menu comidas lanches bebidas", target: "cardapio" },
  { label: "X-Salada", terms: "x salada hamburguer queijo alface tomate", target: "x-salada" },
  { label: "X-Bacon", terms: "x bacon hamburguer carne queijo", target: "x-bacon" },
  { label: "Batata frita", terms: "batata frita porcao acompanhamento", target: "batata" },
  { label: "Refrigerante lata", terms: "refrigerante lata bebida gelada", target: "refrigerante" },
  { label: "Suco natural", terms: "suco natural bebida fruta", target: "suco" },
  { label: "Monte seu pedido", terms: "pedido comprar quantidade subtotal desconto total", target: "pedido" },
  { label: "Orçamento para festas", terms: "festa evento orcamento formulario", target: "festas" },
  { label: "Endereço e horário", terms: "endereco rua antonio scherer sao jose horario funcionamento contato", target: "contato" },
];

const quantities = Object.fromEntries(products.map((product) => [product.id, 0]));
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const orderList = document.querySelector("#order-list");
const orderContent = document.querySelector("#order-content");
const orderToggle = document.querySelector("#toggle-order");
const partyWrapper = document.querySelector("#party-form-wrapper");
const partyToggle = document.querySelector("#toggle-party");

function renderOrderList() {
  orderList.innerHTML = products.map((product) => `
    <div class="order-list__item">
      <img src="${product.image}" alt="" />
      <div class="order-list__info"><h3>${product.name}</h3><small>${currency.format(product.price)} cada</small></div>
      <div class="quantity">
        <button type="button" data-action="minus" data-id="${product.id}" aria-label="Diminuir ${product.name}">−</button>
        <span id="quantity-${product.id}">${quantities[product.id]}</span>
        <button type="button" data-action="plus" data-id="${product.id}" aria-label="Adicionar ${product.name}">+</button>
      </div>
    </div>
  `).join("");
}

function updateSummary() {
  const subtotal = products.reduce((sum, product) => sum + product.price * quantities[product.id], 0);
  const discount = subtotal > 50 ? subtotal * 0.1 : 0;
  document.querySelector("#subtotal").textContent = currency.format(subtotal);
  document.querySelector("#discount").textContent = `− ${currency.format(discount)}`;
  document.querySelector("#total").textContent = currency.format(subtotal - discount);
  const notice = document.querySelector("#discount-notice");
  notice.textContent = discount ? "Você ganhou 10% de desconto neste pedido!" : "Ganhe 10% de desconto em pedidos acima de R$ 50,00.";
  notice.classList.toggle("active", discount > 0);
}

renderOrderList();
orderList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;
  const id = button.dataset.id;
  quantities[id] = Math.max(0, quantities[id] + (button.dataset.action === "plus" ? 1 : -1));
  document.querySelector(`#quantity-${id}`).textContent = quantities[id];
  updateSummary();
});

orderToggle.addEventListener("click", () => {
  const open = orderContent.hidden;
  orderContent.hidden = !open;
  orderToggle.setAttribute("aria-expanded", String(open));
});

partyToggle.addEventListener("click", () => {
  const open = partyWrapper.hidden;
  partyWrapper.hidden = !open;
  partyToggle.setAttribute("aria-expanded", String(open));
});

const partyForm = document.querySelector("#party-form");
const successMessage = document.querySelector("#success-message");
partyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  partyForm.reset();
  partyForm.hidden = true;
  successMessage.hidden = false;
});
document.querySelector("#new-request").addEventListener("click", () => {
  successMessage.hidden = true;
  partyForm.hidden = false;
});

const searchModal = document.querySelector("#search-modal");
const searchInput = document.querySelector("#search-input");
const resultsList = document.querySelector("#results-list");
const resultsTitle = document.querySelector("#results-title");

function normalize(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function getResults() {
  const query = normalize(searchInput.value);
  return query
    ? searchTargets.filter((item) => normalize(`${item.label} ${item.terms}`).includes(query))
    : searchTargets.slice(0, 5);
}

function renderResults() {
  const results = getResults();
  resultsTitle.textContent = searchInput.value ? "Resultados encontrados" : "Pesquisas rápidas";
  resultsList.innerHTML = results.length
    ? results.map((item) => `<button class="result-button" type="button" data-target="${item.target}"><span>⌕ &nbsp; ${item.label}</span><span>›</span></button>`).join("")
    : `<div class="no-results"><strong>Nada encontrado</strong><p>Tente buscar por “X-Bacon”, “festas”, “endereço” ou “pedido”.</p></div>`;
}

function openSearch() {
  searchModal.hidden = false;
  renderResults();
  requestAnimationFrame(() => searchInput.focus());
}

function closeSearch() {
  searchModal.hidden = true;
  searchInput.value = "";
}

function goToTarget(target) {
  if (target === "pedido") {
    orderContent.hidden = false;
    orderToggle.setAttribute("aria-expanded", "true");
  }
  if (target === "festas") {
    partyWrapper.hidden = false;
    partyToggle.setAttribute("aria-expanded", "true");
  }
  closeSearch();
  setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
}

document.querySelector("#open-search").addEventListener("click", openSearch);
document.querySelector("#close-search").addEventListener("click", closeSearch);
searchInput.addEventListener("input", renderResults);
resultsList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-target]");
  if (button) goToTarget(button.dataset.target);
});
document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const first = getResults()[0];
  if (first) goToTarget(first.target);
});
searchModal.addEventListener("click", (event) => {
  if (event.target === searchModal) closeSearch();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !searchModal.hidden) closeSearch();
});
