const STORAGE_KEY = "habbo-gestao-pro-v2";
const BRL_PER_C = 0.16;

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "estoque", label: "Estoque", icon: "📦" },
  { id: "compras", label: "Compras", icon: "🛒" },
  { id: "vendas", label: "Vendas", icon: "💰" },
  { id: "financeiro", label: "Financeiro", icon: "🏦" },
  { id: "relatorios", label: "Relatorios", icon: "📈" },
  { id: "indicadores", label: "Indicadores MBA", icon: "🎯" }
];

const defaultState = {
  currentAccountId: null,
  currentTab: "dashboard",
  accounts: []
};

const state = loadState();
const uiState = {
  inventoryEditId: null,
  purchaseEditId: null,
  saleEditId: null,
  financeEditId: null,
  period: {
    preset: "30d",
    start: "",
    end: ""
  },
  tables: {
    inventory: { search: "", sortBy: "item", sortDir: "asc", page: 1, pageSize: 8 },
    purchases: { search: "", sortBy: "date", sortDir: "desc", page: 1, pageSize: 8 },
    sales: { search: "", sortBy: "date", sortDir: "desc", page: 1, pageSize: 8 },
    finance: { search: "", sortBy: "date", sortDir: "desc", page: 1, pageSize: 8 },
    itemProfit: { search: "", sortBy: "profitC", sortDir: "desc", page: 1, pageSize: 8 }
  }
};

const els = {
  loginForm: document.getElementById("loginForm"),
  loginName: document.getElementById("loginName"),
  ownerName: document.getElementById("ownerName"),
  accountList: document.getElementById("accountList"),
  clearDemo: document.getElementById("clearDemo"),
  periodForm: document.getElementById("periodForm"),
  periodPreset: document.getElementById("periodPreset"),
  periodStart: document.getElementById("periodStart"),
  periodEnd: document.getElementById("periodEnd"),
  navTabs: document.getElementById("navTabs"),
  sessionStatus: document.getElementById("sessionStatus"),
  heroTitle: document.getElementById("heroTitle"),
  heroSubtitle: document.getElementById("heroSubtitle"),
  views: {
    dashboard: document.getElementById("dashboardView"),
    estoque: document.getElementById("estoqueView"),
    compras: document.getElementById("comprasView"),
    vendas: document.getElementById("vendasView"),
    financeiro: document.getElementById("financeiroView"),
    relatorios: document.getElementById("relatoriosView"),
    indicadores: document.getElementById("indicadoresView")
  },
  emptyStateTemplate: document.getElementById("emptyStateTemplate")
};

initialize();

function initialize() {
  if (!state.currentAccountId && state.accounts.length) {
    state.currentAccountId = state.accounts[0].id;
  }

  buildTabs();
  bindEvents();
  render();
}

function cloneDefaultState() {
  return {
    currentAccountId: defaultState.currentAccountId,
    currentTab: defaultState.currentTab,
    accounts: []
  };
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeAccount(account, index = 0) {
  const safeLogin = `${account?.login || `Conta ${index + 1}`}`.trim();
  const safeOwner = `${account?.owner || "Responsavel"}`.trim();

  return {
    id: `${account?.id || slugify(safeLogin) || createId()}`,
    login: safeLogin,
    owner: safeOwner,
    createdAt: account?.createdAt || new Date().toISOString(),
    inventory: Array.isArray(account?.inventory) ? account.inventory : [],
    purchases: Array.isArray(account?.purchases) ? account.purchases : [],
    sales: Array.isArray(account?.sales) ? account.sales : [],
    finance: Array.isArray(account?.finance) ? account.finance : []
  };
}

function normalizeState(parsed) {
  const accounts = Array.isArray(parsed?.accounts)
    ? parsed.accounts.map((account, index) => normalizeAccount(account, index))
    : [];
  const currentAccountId = accounts.some((account) => account.id === parsed?.currentAccountId)
    ? parsed.currentAccountId
    : accounts[0]?.id || null;
  const currentTab = tabs.some((tab) => tab.id === parsed?.currentTab)
    ? parsed.currentTab
    : defaultState.currentTab;

  return {
    currentAccountId,
    currentTab,
    accounts
  };
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return cloneDefaultState();
  }

  try {
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return cloneDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function bindEvents() {
  // Chips de período
  document.querySelectorAll("#periodChips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const preset = chip.dataset.preset;
      uiState.period.preset = preset;
      els.periodPreset.value = preset;
      document.querySelectorAll("#periodChips .chip").forEach(c => c.classList.toggle("active", c === chip));
      resetTablePages();
      render();
    });
  });

  // Mobile toggle
  const mobileToggle = document.getElementById("mobileToggle");
  const sidebar = document.querySelector(".sidebar");
  mobileToggle?.addEventListener("click", () => sidebar?.classList.toggle("open"));
  document.addEventListener("click", (e) => {
    if (window.innerWidth > 900) return;
    if (!sidebar?.contains(e.target) && e.target !== mobileToggle && !mobileToggle?.contains(e.target)) {
      sidebar?.classList.remove("open");
    }
  });

  // Atalhos de teclado
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select")) return;
    if (e.key === "/") { e.preventDefault(); document.querySelector(`[data-table-search]`)?.focus(); }
    if (e.key.toLowerCase() === "n") {
      const tab = state.currentTab;
      if (tab === "vendas") document.querySelector("#salesForm input[name='customer']")?.focus();
      else if (tab === "compras") document.querySelector("#purchaseForm input[name='supplier']")?.focus();
    }
  });

  els.loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const login = els.loginName.value.trim();
    const owner = els.ownerName.value.trim();
    if (!login || !owner) return;

    let account = state.accounts.find((entry) => entry.login.toLowerCase() === login.toLowerCase());
    if (!account) {
      account = {
        id: slugify(login) || createId(),
        login,
        owner,
        createdAt: new Date().toISOString(),
        inventory: [],
        purchases: [],
        sales: [],
        finance: []
      };
      state.accounts.push(account);
    } else {
      account.owner = owner;
    }

    state.currentAccountId = account.id;
    saveState();
    els.loginForm.reset();
    render();
    showToast(`Sessao iniciada: <strong>${account.login}</strong>`, { kind: "success" });
  });

  els.clearDemo.addEventListener("click", () => {
    if (!confirm("Tem certeza que quer apagar todos os dados locais?")) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  els.periodForm.addEventListener("input", () => {
    uiState.period.preset = els.periodPreset.value;
    uiState.period.start = els.periodStart.value;
    uiState.period.end = els.periodEnd.value;
    resetTablePages();
    render();
  });
}

function buildTabs() {
  const navMenu = document.querySelector('.nav-menu');
  if (!navMenu) return;
  
  navMenu.innerHTML = tabs.map((tab) => `
    <button type="button" class="nav-item ${tab.id === state.currentTab ? "active" : ""}" data-tab="${tab.id}">
      <span class="nav-icon">${tab.icon}</span>
      <span class="nav-label">${tab.label}</span>
    </button>
  `).join("");

  [...navMenu.querySelectorAll("[data-tab]")].forEach((button) => {
    button.addEventListener("click", () => {
      state.currentTab = button.dataset.tab;
      updateBreadcrumb(button.dataset.tab);
      saveState();
      render();
    });
  });
}

function updateBreadcrumb(moduleId) {
  const breadcrumbEl = document.getElementById('currentModule');
  if (breadcrumbEl) {
    const tab = tabs.find(t => t.id === moduleId);
    breadcrumbEl.textContent = tab ? tab.label : moduleId;
  }
}

function render() {
  buildTabs();
  renderAccounts();
  syncPeriodForm();

  const account = getCurrentAccount();
  const allViews = Object.entries(els.views);

  allViews.forEach(([id, element]) => {
    element.classList.toggle("active", id === state.currentTab);
  });

  if (!account) {
    els.sessionStatus.textContent = "Offline";
    els.heroTitle.textContent = "Operacao Habbo orientada por dados";
    els.heroSubtitle.textContent = "Acompanhe margens, giro, fluxo e decisoes por conta.";
    allViews.forEach(([, element]) => {
      element.innerHTML = "";
      element.appendChild(els.emptyStateTemplate.content.cloneNode(true));
    });
    return;
  }

  els.sessionStatus.textContent = `Online: ${account.login}`;
  els.heroTitle.textContent = `${account.login} | ${account.owner}`;
  els.heroSubtitle.textContent = `Visao integrada de estoque, margem, liquidez e performance operacional. Periodo: ${formatPeriodLabel()}.`;

  const scopedAccount = scopeAccountByPeriod(account);
  const metrics = computeMetrics(account, scopedAccount);
  renderDashboard(scopedAccount, metrics);
  renderInventory(account, metrics);
  renderPurchases(account, scopedAccount, metrics);
  renderSales(account, scopedAccount, metrics);
  renderFinance(account, scopedAccount, metrics);
  renderReports(account, scopedAccount, metrics);
}

function renderAccounts() {
  els.accountList.innerHTML = state.accounts.map((account) => {
    const metrics = computeMetrics(account);
    return `
      <div class="account-item ${account.id === state.currentAccountId ? "active" : ""}">
        <strong>${account.login}</strong>
        <div class="muted">${account.owner}</div>
        <div class="muted">Saldo: ${formatCurrencyC(metrics.netCashC)} | Receita: ${formatCurrencyC(metrics.revenueC)}</div>
        <button class="btn btn-secondary" type="button" data-account="${account.id}">Abrir conta</button>
      </div>
    `;
  }).join("");

  [...els.accountList.querySelectorAll("[data-account]")].forEach((button) => {
    button.addEventListener("click", () => {
      state.currentAccountId = button.dataset.account;
      saveState();
      render();
    });
  });
}

function renderDashboard(account, metrics) {
  const salesByItem = aggregateBy(account.sales, "item", (sale) => sale.quantity);
  const revenueSeries = periodSeries(account.sales, (sale) => saleTotalRevenue(sale));
  const purchaseSeries = periodSeries(account.purchases, (purchase) => purchaseTotalCost(purchase));

  // ===== Variação vs período anterior =====
  const baseAccount = getCurrentAccount();
  const prevRange = getPreviousPeriodRange();
  const prevAccount = scopeAccountByRange(baseAccount, prevRange);
  const prevMetrics = prevAccount ? computeMetrics(baseAccount, prevAccount) : null;
  const dRev = prevMetrics ? deltaBadge(metrics.revenueC, prevMetrics.revenueC) : "";
  const dProfit = prevMetrics ? deltaBadge(metrics.operationalProfitC, prevMetrics.operationalProfitC) : "";
  const dStock = prevMetrics ? deltaBadge(metrics.inventoryValueC, prevMetrics.inventoryValueC) : "";
  const dMargin = prevMetrics ? deltaBadge(metrics.marginPct, prevMetrics.marginPct) : "";

  // ===== Sparkline saldo líquido diário =====
  const cashSeries = netCashSeries(account);
  const cumulativeCash = cumulativeSeries(cashSeries);
  const sparkRev = sparkline(revenueSeries, "#1d6b66");
  const sparkProfit = sparkline(cashSeries, "#bf5b2c");

  const financeMix = [
    { label: "Receita", value: metrics.revenueC, color: "#1d6b66" },
    { label: "Compras", value: metrics.purchaseCostC, color: "#bf5b2c" },
    { label: "Despesas", value: metrics.expensesC, color: "#d8a228" }
  ];

  els.views.dashboard.innerHTML = `
    <div class="grid kpis">
      ${kpiCard("Receita bruta", formatCurrencyC(metrics.revenueC) + dRev, formatBrl(metrics.revenueBRL), "Vendas convertidas em C e BRL")}
      ${kpiCard("Lucro operacional", formatCurrencyC(metrics.operationalProfitC) + dProfit, formatBrl(metrics.operationalProfitBRL) + sparkProfit, "Receita - compras - despesas")}
      ${kpiCard("Estoque avaliado", formatCurrencyC(metrics.inventoryValueC) + dStock, formatBrl(metrics.inventoryValueBRL), "Valor medio do inventario")}
      ${kpiCard("Margem media", `${metrics.marginPct.toFixed(1)}%` + dMargin, `${metrics.sellThroughPct.toFixed(1)}% giro` + sparkRev, "Margem e giro do estoque")}
    </div>

    <!-- KPIs MBA -->
    <div class="grid kpis">
      ${kpiCard("ROI", `${metrics.roiPct.toFixed(1)}%`, `Retorno sobre investimento`, "Lucro / Investimento total")}
      ${kpiCard("Giro de Estoque", `${metrics.inventoryTurnover.toFixed(2)}x`, `Dias: ${isFinite(metrics.daysInventory) ? metrics.daysInventory.toFixed(0) : '∞'}`, "Quantas vezes o estoque renovou")}
      ${kpiCard("Ponto de Equilíbrio", formatCurrencyC(metrics.breakEvenC), `Margem contrib.: ${metrics.contributionMarginPct.toFixed(1)}%`, "Receita mínima para cobrir custos")}
      ${kpiCard("Liquidez Corrente", `${metrics.currentRatio.toFixed(2)}x`, `Ativo Circulante / Passivo`, isFinite(metrics.currentRatio) && metrics.currentRatio >= 1 ? "Saudável" : "Atenção")}
    </div>

    <div class="grid two">
      <article class="chart-card panel">
        <div class="card-head">
          <div>
            <p class="section-label">Receita x custo</p>
            <h3>Periodo selecionado em C</h3>
          </div>
          <span class="pill">MBA view</span>
        </div>
        <div class="chart-shell">${lineChart([revenueSeries, purchaseSeries], ["Receita", "Compras"], ["#1d6b66", "#bf5b2c"])}</div>
      </article>

      <article class="chart-card panel">
        <div class="card-head">
          <div>
            <p class="section-label">Mix financeiro</p>
            <h3>Composicao da operacao</h3>
          </div>
          <span class="pill warn">Leitura rapida</span>
        </div>
        <div class="chart-shell">${donutChart(financeMix)}</div>
      </article>
    </div>

    <!-- Análise MBA Avançada -->
    <div class="grid two">
      <article class="panel module-card">
        <div class="card-head">
          <div>
            <p class="section-label">Indicadores Financeiros</p>
            <h3>EBITDA e Custos</h3>
          </div>
          <span class="pill">Avançado</span>
        </div>
        <div class="quick-stats">
          ${metricCard("EBITDA", formatCurrencyC(metrics.ebitdaC), `Equivale a ${formatBrl(cToBrl(metrics.ebitdaC))}`)}
          ${metricCard("Custo Oportunidade (mês)", formatCurrencyC(metrics.opportunityCostMonthly), "2% do estoque parado")}
          ${metricCard("Custo Oportunidade (dia)", formatCurrencyC(metrics.opportunityCostDaily), "Impacto diário do estoque")}
          ${metricCard("Concentração Top 3", `${metrics.top3ConcentrationPct.toFixed(1)}%`, "Dependência dos principais itens")}
        </div>
      </article>

      <article class="panel module-card">
        <div class="card-head">
          <div>
            <p class="section-label">Ticket Médio por Categoria</p>
            <h3>Análise de Segmentos</h3>
          </div>
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Categoria</th>
                <th>Ticket Médio (C)</th>
                <th>Ticket Médio (BRL)</th>
              </tr>
            </thead>
            <tbody>
              ${metrics.avgTicketByCategory.length > 0 
                ? metrics.avgTicketByCategory.map(cat => `
                  <tr>
                    <td>${cat.category}</td>
                    <td>${formatCurrencyC(cat.avgTicket)}</td>
                    <td>${formatBrl(cToBrl(cat.avgTicket))}</td>
                  </tr>`).join("")
                : '<tr><td colspan="3" class="muted">Sem dados de categorias</td></tr>'
              }
            </tbody>
          </table>
        </div>
      </article>
    </div>

    <div class="grid two">
      <article class="chart-card panel">
        <div class="card-head">
          <div>
            <p class="section-label">Curva de vendas</p>
            <h3>Itens mais vendidos</h3>
          </div>
        </div>
        <div class="chart-shell">${barChart(salesByItem, "#d8a228", " unidades")}</div>
      </article>

      <article class="panel module-card">
        <div class="card-head">
          <div>
            <p class="section-label">Radar executivo</p>
            <h3>Leituras-chave</h3>
          </div>
        </div>
        <div class="quick-stats">
          ${metricCard("Ticket medio", formatCurrencyC(metrics.avgTicketC), "Valor medio por venda")}
          ${metricCard("Markup medio", `${metrics.markupPct.toFixed(1)}%`, "Preco medio versus custo medio")}
          ${metricCard("Saldo liquido", formatCurrencyC(metrics.netCashC), `Equivale a ${formatBrl(metrics.netCashBRL)}`)}
          ${metricCard("Itens em risco", `${metrics.lowStockCount}`, "Produtos com estoque abaixo de 5 unidades")}
        </div>
      </article>
    </div>
  `;
}

function renderInventory(account, metrics) {
  const liveInventory = computeLiveInventory(account);
  const editingEntry = account.inventory.find((entry) => entry.id === uiState.inventoryEditId) || null;
  const inventoryTable = buildTableView(
    liveInventory,
    "inventory",
    ["item", "category"],
    {
      item: (entry) => entry.item,
      category: (entry) => entry.category,
      quantity: (entry) => entry.quantity,
      avgCostC: (entry) => entry.avgCostC,
      valueC: (entry) => entry.quantity * entry.avgCostC
    }
  );

  els.views.estoque.innerHTML = `
    <div class="split">
      <article class="panel form-card">
        <div class="card-head">
          <div>
            <p class="section-label">Cadastro</p>
            <h3>${editingEntry ? "Editar item base" : "Novo item de estoque"}</h3>
          </div>
          <span class="pill">Base em C</span>
        </div>
        <form id="inventoryForm" class="stack-form">
          <label>Item<input name="item" required placeholder="Nome do mobi" value="${editingEntry?.item || ""}"></label>
          <label>Categoria<input name="category" required placeholder="Luxo, Evento, Decoracao" value="${editingEntry?.category || ""}"></label>
          <label>Quantidade base<input name="quantity" type="number" min="1" step="1" required value="${editingEntry?.quantity || ""}"></label>
          <label>Custo medio unitario em C<input name="avgCostC" type="number" min="0" step="0.01" required value="${editingEntry?.avgCostC || ""}"></label>
          <label>Preco sugerido unitario em C<input name="suggestedPriceC" type="number" min="0" step="0.01" required value="${editingEntry?.suggestedPriceC || ""}"></label>
          <div class="action-row">
            <button type="submit" class="btn btn-primary">${editingEntry ? "Atualizar item" : "Salvar item"}</button>
            ${editingEntry ? `<button type="button" class="btn btn-ghost" id="cancelInventoryEdit">Cancelar</button>` : ""}
          </div>
        </form>
      </article>

      <article class="panel table-card">
        <div class="card-head">
          <div>
            <p class="section-label">Inventario</p>
            <h3>Visao de estoque</h3>
          </div>
          <span class="pill ${metrics.lowStockCount ? "danger" : ""}">${metrics.lowStockCount} itens baixos</span>
        </div>
        ${tableToolbar("inventory", "Buscar item ou categoria", [
          { value: "item", label: "Ordenar por item" },
          { value: "category", label: "Ordenar por categoria" },
          { value: "quantity", label: "Ordenar por quantidade" },
          { value: "avgCostC", label: "Ordenar por custo unit." },
          { value: "valueC", label: "Ordenar por valor estoque" }
        ], inventoryTable)}
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                ${sortableHeader("inventory","item","Item")}
                ${sortableHeader("inventory","category","Categoria")}
                ${sortableHeader("inventory","quantity","Qtd")}
                ${sortableHeader("inventory","avgCostC","Custo unit.")}
                <th>Preco sugerido</th>
                ${sortableHeader("inventory","valueC","Valor estoque")}
                <th>Valor BRL</th>
                <th>Acoes</th>
              </tr>
            </thead>
            <tbody>
              ${inventoryTable.items.map((entry) => `
                <tr class="${entry.quantity < 5 ? "row-critical" : entry.quantity < 10 ? "row-warning" : ""}">
                  <td>${entry.item}</td>
                  <td>${entry.category}</td>
                  <td>${entry.quantity}</td>
                  <td>${formatCurrencyC(entry.avgCostC)}</td>
                  <td>${formatCurrencyC(entry.suggestedPriceC)}</td>
                  <td>${formatCurrencyC(entry.quantity * entry.avgCostC)}</td>
                  <td>${formatBrl(cToBrl(entry.quantity * entry.avgCostC))}</td>
                  <td class="actions-cell">
                    ${entry.source === "base" ? `<button type="button" class="btn btn-secondary table-action" data-edit-inventory="${entry.id}">Editar</button>` : `<span class="muted">Derivado</span>`}
                    ${entry.source === "base" ? `<button type="button" class="btn btn-ghost table-action" data-delete-inventory="${entry.id}">Excluir</button>` : ""}
                  </td>
                </tr>
              `).join("") || `<tr><td colspan="8" class="muted">Nenhum item encontrado.</td></tr>`}
            </tbody>
          </table>
        </div>
        ${tablePagination("inventory", inventoryTable)}
      </article>
    </div>

    <div class="grid two">
      <article class="chart-card panel">
        <div class="card-head">
          <div>
            <p class="section-label">Curva 80/20 (Pareto)</p>
            <h3>Onde seu capital esta concentrado</h3>
          </div>
          <span class="pill">Top 10</span>
        </div>
        <div class="chart-shell">${paretoChart(liveInventory.map((entry) => ({
          label: entry.item,
          value: entry.quantity * entry.avgCostC
        })), "#1d6b66")}</div>
      </article>

      <article class="panel module-card">
        <div class="card-head">
          <div>
            <p class="section-label">Indicadores</p>
            <h3>Saude do inventario</h3>
          </div>
        </div>
        <div class="quick-stats">
          ${metricCard("Valor total", formatCurrencyC(metrics.inventoryValueC), formatBrl(metrics.inventoryValueBRL))}
          ${metricCard("Custo medio", formatCurrencyC(metrics.avgInventoryCostC), "Media por SKU cadastrado")}
          ${metricCard("Itens distintos", `${liveInventory.length}`, "Numero de SKUs ativos")}
          ${metricCard("Risco de ruptura", `${metrics.lowStockCount}`, "Itens com menos de 5 unidades")}
        </div>
      </article>
    </div>
  `;

  document.getElementById("inventoryForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const payload = {
      item: form.get("item").trim(),
      category: form.get("category").trim(),
      quantity: Number(form.get("quantity")),
      avgCostC: Number(form.get("avgCostC")),
      suggestedPriceC: Number(form.get("suggestedPriceC")),
      updatedAt: today()
    };

    const wasEdit = !!uiState.inventoryEditId;
    if (uiState.inventoryEditId) {
      const target = account.inventory.find((entry) => entry.id === uiState.inventoryEditId);
      if (target) Object.assign(target, payload);
      uiState.inventoryEditId = null;
    } else {
      account.inventory.push({ id: createId(), ...payload });
    }

    saveState();
    render();
    showToast(`${wasEdit ? "Item atualizado" : "Item cadastrado"}: <strong>${payload.item}</strong>`, { kind: "success" });
  });

  document.getElementById("cancelInventoryEdit")?.addEventListener("click", () => {
    uiState.inventoryEditId = null;
    render();
  });

  els.views.estoque.querySelectorAll("[data-edit-inventory]").forEach((button) => {
    button.addEventListener("click", () => {
      uiState.inventoryEditId = button.dataset.editInventory;
      render();
    });
  });

  els.views.estoque.querySelectorAll("[data-delete-inventory]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.deleteInventory;
      const removed = account.inventory.find((e) => e.id === id);
      account.inventory = account.inventory.filter((entry) => entry.id !== id);
      if (uiState.inventoryEditId === id) uiState.inventoryEditId = null;
      saveState();
      render();
      if (removed) showToast(`Item removido: <strong>${removed.item}</strong>`, {
        kind: "warn",
        undo: () => { account.inventory.push(removed); saveState(); render(); }
      });
    });
  });

  bindTableControls(els.views.estoque, "inventory");
}

function renderPurchases(account, scopedAccount, metrics) {
  const editingEntry = account.purchases.find((entry) => entry.id === uiState.purchaseEditId) || null;
  const purchasesTable = buildTableView(
    scopedAccount.purchases,
    "purchases",
    ["date", "item", "supplier", "notes", "category"],
    {
      date: (entry) => entry.date,
      item: (entry) => entry.item,
      supplier: (entry) => entry.supplier,
      quantity: (entry) => entry.quantity,
      unitCost: (entry) => purchaseUnitCost(entry),
      totalCost: (entry) => purchaseTotalCost(entry)
    }
  );
  els.views.compras.innerHTML = `
    <div class="split">
      <article class="panel form-card">
        <div class="card-head">
          <div>
            <p class="section-label">Entrada</p>
            <h3>${editingEntry ? "Editar compra" : "Registrar compra"}</h3>
          </div>
        </div>
        <form id="purchaseForm" class="stack-form">
          <label>Data<input name="date" type="date" value="${editingEntry?.date || today()}" required></label>
          <label>Fornecedor<input name="supplier" required placeholder="Origem da compra" value="${editingEntry?.supplier || ""}"></label>
          <div class="card-head">
            <div>
              <p class="section-label">Compra em lote</p>
              <h3>${editingEntry ? "Registro individual em edicao" : "Varios itens no mesmo lancamento"}</h3>
            </div>
            ${editingEntry ? `<span class="pill warn">Edicao unica</span>` : `<button type="button" class="btn btn-secondary" id="addPurchaseRow">Adicionar item</button>`}
          </div>
          <div id="purchaseRows" class="stack-form"></div>
          <label>Observacoes<input name="notes" placeholder="Ex.: 2 por 0,44c" value="${editingEntry?.notes || ""}"></label>
          <div class="action-row">
            <button type="submit" class="btn btn-primary">${editingEntry ? "Atualizar compra" : "Lancar compra"}</button>
            ${editingEntry ? `<button type="button" class="btn btn-ghost" id="cancelPurchaseEdit">Cancelar</button>` : ""}
          </div>
        </form>
      </article>

      <article class="panel table-card">
        <div class="card-head">
          <div>
            <p class="section-label">Historico</p>
            <h3>Compras registradas</h3>
          </div>
          <span class="pill">${formatCurrencyC(metrics.purchaseCostC)} investidos</span>
        </div>
        ${tableToolbar("purchases", "Buscar item, fornecedor ou observacao", [
          { value: "date", label: "Ordenar por data" },
          { value: "item", label: "Ordenar por item" },
          { value: "supplier", label: "Ordenar por fornecedor" },
          { value: "quantity", label: "Ordenar por quantidade" },
          { value: "unitCost", label: "Ordenar por custo unit." },
          { value: "totalCost", label: "Ordenar por custo total" }
        ], purchasesTable)}
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                ${sortableHeader("purchases","date","Data")}
                ${sortableHeader("purchases","item","Item")}
                ${sortableHeader("purchases","supplier","Fornecedor")}
                ${sortableHeader("purchases","quantity","Qtd")}
                <th>Oferta</th>
                ${sortableHeader("purchases","unitCost","Custo unit.")}
                ${sortableHeader("purchases","totalCost","Custo total")}
                <th>Total BRL</th>
                <th>Acoes</th>
              </tr>
            </thead>
            <tbody>
              ${purchasesTable.items.map((entry) => `
                <tr>
                  <td>${formatDate(entry.date)}</td>
                  <td>${entry.item}</td>
                  <td>${entry.supplier}</td>
                  <td>${entry.quantity}</td>
                  <td>${offerLabel(entry.packSize, entry.offerPriceC ?? entry.totalCostC)}</td>
                  <td>${formatCurrencyC(purchaseUnitCost(entry))}</td>
                  <td>${formatCurrencyC(purchaseTotalCost(entry))}</td>
                  <td>${formatBrl(cToBrl(purchaseTotalCost(entry)))}</td>
                  <td class="actions-cell">
                    <button type="button" class="btn btn-secondary table-action" data-edit-purchase="${entry.id}">Editar</button>
                    <button type="button" class="btn btn-ghost table-action" data-delete-purchase="${entry.id}">Excluir</button>
                  </td>
                </tr>
              `).join("") || `<tr><td colspan="9" class="muted">Nenhuma compra encontrada.</td></tr>`}
            </tbody>
          </table>
        </div>
        ${tablePagination("purchases", purchasesTable)}
      </article>
    </div>

    <div class="grid two">
      <article class="chart-card panel">
        <div class="card-head">
          <div>
            <p class="section-label">Compras por fornecedor / mes</p>
            <h3>Concentracao da cadeia (6 meses)</h3>
          </div>
        </div>
        <div class="chart-shell">${stackedBarBySupplierMonth(account.purchases)}</div>
      </article>

      <article class="panel module-card">
        <div class="card-head">
          <div>
            <p class="section-label">Leituras</p>
            <h3>Analise de compras</h3>
          </div>
        </div>
        <div class="quick-stats">
          ${metricCard("Total investido", formatCurrencyC(metrics.purchaseCostC), formatBrl(metrics.purchaseCostBRL))}
          ${metricCard("Compra media", formatCurrencyC(metrics.avgPurchaseC), "Media por lancamento")}
          ${metricCard("Fornecedores", `${uniqueCount(scopedAccount.purchases, "supplier")}`, "Parceiros distintos")}
          ${metricCard("Preco medio unit.", formatCurrencyC(metrics.weightedPurchaseUnitC), "Custo medio real por unidade")}
        </div>
      </article>
    </div>
  `;

  const purchaseRows = document.getElementById("purchaseRows");
  const addPurchaseRowButton = document.getElementById("addPurchaseRow");

  const addPurchaseRow = (rowData = {}) => {
    const row = document.createElement("div");
    row.className = "purchase-row panel";
    row.innerHTML = `
      <div class="grid two">
        <label>Item<input name="rowItem" required placeholder="Nome do mobi" value="${rowData.item || ""}"></label>
        <label>Categoria<input name="rowCategory" placeholder="Luxo, Decoracao, Evento" value="${rowData.category || ""}"></label>
      </div>
      <div class="grid three">
        <label>Quantidade total<input name="rowQuantity" type="number" min="1" step="1" required value="${rowData.quantity || ""}"></label>
        <label>Oferta base<input name="rowPackSize" type="number" min="1" step="1" value="${rowData.packSize || 1}" required></label>
        <label>Preco da oferta em C<input name="rowOfferPriceC" type="number" min="0" step="0.01" value="${rowData.offerPriceC ?? rowData.totalCostC ?? 1}" required></label>
      </div>
      <div class="grid three">
        <div class="inline-stat"><strong data-unit-cost>-</strong><span>Custo unitario</span></div>
        <div class="inline-stat"><strong data-total-cost>-</strong><span>Custo total em C</span></div>
        <div class="inline-stat"><strong data-total-brl>-</strong><span>Total em BRL</span></div>
      </div>
      <button type="button" class="btn btn-ghost" data-remove-purchase-row>Remover item</button>
    `;
    purchaseRows.appendChild(row);

    bindOfferPreview(row, "purchase");
    row.querySelector("[data-remove-purchase-row]").addEventListener("click", () => {
      if (purchaseRows.children.length > 1) {
        row.remove();
      }
    });
  };

  if (editingEntry) {
    addPurchaseRow(editingEntry);
  } else {
    addPurchaseRow();
    addPurchaseRowButton.addEventListener("click", () => addPurchaseRow());
  }

  document.getElementById("purchaseForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const rows = [...purchaseRows.querySelectorAll(".purchase-row")];

    if (editingEntry) {
      account.purchases = account.purchases.filter((entry) => entry.id !== editingEntry.id);
    }

    rows.forEach((row) => {
      const item = row.querySelector("[name='rowItem']").value.trim();
      const category = row.querySelector("[name='rowCategory']").value.trim();
      const quantity = Number(row.querySelector("[name='rowQuantity']").value);
      const packSize = Number(row.querySelector("[name='rowPackSize']").value);
      const offerPriceC = Number(row.querySelector("[name='rowOfferPriceC']").value);

      if (!item || !quantity || !packSize || !offerPriceC) {
        return;
      }

      account.purchases.unshift({
        id: editingEntry?.id || createId(),
        date: form.get("date"),
        item,
        category,
        supplier: form.get("supplier").trim(),
        quantity,
        packSize,
        offerPriceC,
        notes: form.get("notes").trim()
      });
    });

    uiState.purchaseEditId = null;
    saveState();
    render();
    showToast(`${rows.length > 1 ? rows.length + " itens" : "Compra"} ${editingEntry ? "atualizada" : "registrada"}`, { kind: "success" });
  });

  document.getElementById("cancelPurchaseEdit")?.addEventListener("click", () => {
    uiState.purchaseEditId = null;
    render();
  });

  els.views.compras.querySelectorAll("[data-edit-purchase]").forEach((button) => {
    button.addEventListener("click", () => {
      uiState.purchaseEditId = button.dataset.editPurchase;
      render();
    });
  });

  els.views.compras.querySelectorAll("[data-delete-purchase]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.deletePurchase;
      const removed = account.purchases.find((e) => e.id === id);
      account.purchases = account.purchases.filter((entry) => entry.id !== id);
      if (uiState.purchaseEditId === id) uiState.purchaseEditId = null;
      saveState();
      render();
      if (removed) showToast(`Compra removida (${formatCurrencyC(purchaseTotalCost(removed))})`, {
        kind: "warn",
        undo: () => { account.purchases.unshift(removed); saveState(); render(); }
      });
    });
  });

  bindTableControls(els.views.compras, "purchases");
}

function renderSales(account, scopedAccount, metrics) {
  const editingEntry = account.sales.find((entry) => entry.id === uiState.saleEditId) || null;
  const salesTable = buildTableView(
    scopedAccount.sales,
    "sales",
    ["date", "item", "customer", "notes"],
    {
      date: (entry) => entry.date,
      item: (entry) => entry.item,
      customer: (entry) => entry.customer,
      quantity: (entry) => entry.quantity,
      unitPrice: (entry) => saleUnitPrice(entry),
      totalRevenue: (entry) => saleTotalRevenue(entry)
    }
  );
  els.views.vendas.innerHTML = `
    <div class="split">
      <article class="panel form-card">
        <div class="card-head">
          <div>
            <p class="section-label">Saida</p>
            <h3>${editingEntry ? "Editar venda" : "Registrar venda"}</h3>
          </div>
        </div>
        <form id="salesForm" class="stack-form">
          <label>Data<input name="date" type="date" value="${editingEntry?.date || today()}" required></label>
          <label>Cliente<input name="customer" required placeholder="Comprador" value="${editingEntry?.customer || ""}"></label>
          <div class="card-head">
            <div>
              <p class="section-label">Venda em lote</p>
              <h3>${editingEntry ? "Registro individual em edicao" : "Varios itens no mesmo lancamento"}</h3>
            </div>
            ${editingEntry ? `<span class="pill warn">Edicao unica</span>` : `<button type="button" class="btn btn-secondary" id="addSalesRow">Adicionar item</button>`}
          </div>
          <div id="salesRows" class="stack-form"></div>
          <label>Observacoes<input name="notes" placeholder="Ex.: 2 por 1c = 0,5c unidade" value="${editingEntry?.notes || ""}"></label>
          <div class="action-row">
            <button type="submit" class="btn btn-primary">${editingEntry ? "Atualizar venda" : "Lancar venda"}</button>
            ${editingEntry ? `<button type="button" class="btn btn-ghost" id="cancelSaleEdit">Cancelar</button>` : ""}
          </div>
        </form>
      </article>

      <article class="panel table-card">
        <div class="card-head">
          <div>
            <p class="section-label">Historico</p>
            <h3>Vendas registradas</h3>
          </div>
          <span class="pill">${formatCurrencyC(metrics.revenueC)} vendidos</span>
        </div>
        ${tableToolbar("sales", "Buscar item, cliente ou observacao", [
          { value: "date", label: "Ordenar por data" },
          { value: "item", label: "Ordenar por item" },
          { value: "customer", label: "Ordenar por cliente" },
          { value: "quantity", label: "Ordenar por quantidade" },
          { value: "unitPrice", label: "Ordenar por valor unit." },
          { value: "totalRevenue", label: "Ordenar por receita total" }
        ], salesTable)}
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                ${sortableHeader("sales","date","Data")}
                ${sortableHeader("sales","item","Item")}
                ${sortableHeader("sales","customer","Cliente")}
                ${sortableHeader("sales","quantity","Qtd")}
                <th>Oferta</th>
                ${sortableHeader("sales","unitPrice","Unitario")}
                ${sortableHeader("sales","totalRevenue","Total")}
                <th>Total BRL</th>
                <th>Acoes</th>
              </tr>
            </thead>
            <tbody>
              ${salesTable.items.map((entry) => {
                const unitPrice = saleUnitPrice(entry);
                return `
                  <tr>
                    <td>${formatDate(entry.date)}</td>
                    <td>${entry.item}</td>
                    <td>${entry.customer}</td>
                    <td>${entry.quantity}</td>
                    <td>${offerLabel(entry.bundleSize, entry.bundlePriceC)}</td>
                    <td>${formatCurrencyC(unitPrice)}</td>
                    <td>${formatCurrencyC(saleTotalRevenue(entry))}</td>
                    <td>${formatBrl(cToBrl(saleTotalRevenue(entry)))}</td>
                    <td class="actions-cell">
                      <button type="button" class="btn btn-secondary table-action" data-edit-sale="${entry.id}">Editar</button>
                      <button type="button" class="btn btn-ghost table-action" data-delete-sale="${entry.id}">Excluir</button>
                    </td>
                  </tr>
                `;
              }).join("") || `<tr><td colspan="9" class="muted">Nenhuma venda encontrada.</td></tr>`}
            </tbody>
          </table>
        </div>
        ${tablePagination("sales", salesTable)}
      </article>
    </div>

    <div class="grid two">
      <article class="chart-card panel">
        <div class="card-head">
          <div>
            <p class="section-label">Performance comercial</p>
            <h3>Receita por item</h3>
          </div>
        </div>
        <div class="chart-shell">${barChart(aggregateBy(account.sales, "item", (entry) => saleTotalRevenue(entry)), "#1d6b66", "c")}</div>
      </article>

      <article class="panel module-card">
        <div class="card-head">
          <div>
            <p class="section-label">Leituras</p>
            <h3>Analise de vendas</h3>
          </div>
        </div>
        <div class="quick-stats">
          ${metricCard("Receita total", formatCurrencyC(metrics.revenueC), formatBrl(metrics.revenueBRL))}
          ${metricCard("Ticket medio", formatCurrencyC(metrics.avgTicketC), "Media por venda")}
          ${metricCard("Preco medio unit.", formatCurrencyC(metrics.weightedSaleUnitC), "Considera regras 2 por 1c, 4 por x")}
          ${metricCard("Clientes", `${uniqueCount(scopedAccount.sales, "customer")}`, "Carteira atendida")}
        </div>
      </article>
    </div>
  `;

  const salesRows = document.getElementById("salesRows");
  const addSalesRowButton = document.getElementById("addSalesRow");

  const addSalesRow = (rowData = {}) => {
    const row = document.createElement("div");
    row.className = "purchase-row panel";
    row.innerHTML = `
      <div class="grid two">
        <label>Item<input name="rowItem" required placeholder="Nome do mobi" value="${rowData.item || ""}"></label>
        <label>Quantidade vendida<input name="rowQuantity" type="number" min="1" step="1" required value="${rowData.quantity || ""}"></label>
      </div>
      <div class="grid two">
        <label>Oferta base<input name="rowBundleSize" type="number" min="1" step="1" value="${rowData.bundleSize || 1}" required></label>
        <label>Preco da oferta em C<input name="rowBundlePriceC" type="number" min="0" step="0.01" value="${rowData.bundlePriceC || 1}" required></label>
      </div>
      <div class="grid three">
        <div class="inline-stat"><strong data-unit-cost>-</strong><span>Valor unitario</span></div>
        <div class="inline-stat"><strong data-total-cost>-</strong><span>Total em C</span></div>
        <div class="inline-stat"><strong data-total-brl>-</strong><span>Total em BRL</span></div>
      </div>
      <button type="button" class="btn btn-ghost" data-remove-sales-row>Remover item</button>
    `;
    salesRows.appendChild(row);

    bindOfferPreview(row, "sale");
    row.querySelector("[data-remove-sales-row]").addEventListener("click", () => {
      if (salesRows.children.length > 1) {
        row.remove();
      }
    });
  };

  if (editingEntry) {
    addSalesRow(editingEntry);
  } else {
    addSalesRow();
    addSalesRowButton.addEventListener("click", () => addSalesRow());
  }

  document.getElementById("salesForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const rows = [...salesRows.querySelectorAll(".purchase-row")];

    if (editingEntry) {
      account.sales = account.sales.filter((entry) => entry.id !== editingEntry.id);
    }

    rows.forEach((row) => {
      const item = row.querySelector("[name='rowItem']").value.trim();
      const quantity = Number(row.querySelector("[name='rowQuantity']").value);
      const bundleSize = Number(row.querySelector("[name='rowBundleSize']").value);
      const bundlePriceC = Number(row.querySelector("[name='rowBundlePriceC']").value);

      if (!item || !quantity || !bundleSize || !bundlePriceC) {
        return;
      }

      account.sales.unshift({
        id: editingEntry?.id || createId(),
        date: form.get("date"),
        item,
        customer: form.get("customer").trim(),
        quantity,
        bundleSize,
        bundlePriceC,
        notes: form.get("notes").trim()
      });
    });

    uiState.saleEditId = null;
    saveState();
    render();
    showToast(`${rows.length > 1 ? rows.length + " itens" : "Venda"} ${editingEntry ? "atualizada" : "registrada"}`, { kind: "success" });
  });

  document.getElementById("cancelSaleEdit")?.addEventListener("click", () => {
    uiState.saleEditId = null;
    render();
  });

  els.views.vendas.querySelectorAll("[data-edit-sale]").forEach((button) => {
    button.addEventListener("click", () => {
      uiState.saleEditId = button.dataset.editSale;
      render();
    });
  });

  els.views.vendas.querySelectorAll("[data-delete-sale]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.deleteSale;
      const removed = account.sales.find((e) => e.id === id);
      account.sales = account.sales.filter((entry) => entry.id !== id);
      if (uiState.saleEditId === id) uiState.saleEditId = null;
      saveState();
      render();
      if (removed) showToast(`Venda removida (${formatCurrencyC(saleTotalRevenue(removed))})`, {
        kind: "warn",
        undo: () => { account.sales.unshift(removed); saveState(); render(); }
      });
    });
  });

  bindTableControls(els.views.vendas, "sales");
}

function renderFinance(account, scopedAccount, metrics) {
  const editingEntry = account.finance.find((entry) => entry.id === uiState.financeEditId) || null;
  const entriesSeries = periodSeries(scopedAccount.finance.filter((entry) => entry.type === "entrada"), (entry) => entry.amountC);
  const exitsSeries = periodSeries(scopedAccount.finance.filter((entry) => entry.type === "saida"), (entry) => entry.amountC);
  const cashFlowSeries = entriesSeries.map((e, i) => ({ label: e.label, value: e.value - exitsSeries[i].value }));
  const cumulativeCashSeries = cumulativeSeries(cashFlowSeries);
  const financeTable = buildTableView(
    scopedAccount.finance,
    "finance",
    ["date", "type", "category", "description"],
    {
      date: (entry) => entry.date,
      type: (entry) => entry.type,
      category: (entry) => entry.category,
      amountC: (entry) => entry.amountC
    }
  );

  els.views.financeiro.innerHTML = `
    <div class="split">
      <article class="panel form-card">
        <div class="card-head">
          <div>
            <p class="section-label">Fluxo</p>
            <h3>${editingEntry ? "Editar movimento" : "Lancar entrada ou saida"}</h3>
          </div>
        </div>
        <form id="financeForm" class="stack-form">
          <label>Data<input name="date" type="date" value="${editingEntry?.date || today()}" required></label>
          <label>Tipo
            <select name="type">
              <option value="entrada" ${editingEntry?.type === "entrada" ? "selected" : ""}>Entrada</option>
              <option value="saida" ${editingEntry?.type === "saida" ? "selected" : ""}>Saida</option>
            </select>
          </label>
          <label>Categoria<input name="category" required placeholder="Aporte, Taxa, Publicidade" value="${editingEntry?.category || ""}"></label>
          <label>Valor em C<input name="amountC" type="number" min="0" step="0.01" required value="${editingEntry?.amountC || ""}"></label>
          <label>Descricao<input name="description" placeholder="Detalhes do movimento" value="${editingEntry?.description || ""}"></label>
          <div class="action-row">
            <button type="submit" class="btn btn-primary">${editingEntry ? "Atualizar movimento" : "Salvar movimento"}</button>
            ${editingEntry ? `<button type="button" class="btn btn-ghost" id="cancelFinanceEdit">Cancelar</button>` : ""}
          </div>
        </form>
      </article>

      <article class="panel table-card">
        <div class="card-head">
          <div>
            <p class="section-label">Caixa</p>
            <h3>Extrato financeiro</h3>
          </div>
          <span class="pill">${formatCurrencyC(metrics.netCashC)} saldo</span>
        </div>
        ${tableToolbar("finance", "Buscar categoria, tipo ou descricao", [
          { value: "date", label: "Ordenar por data" },
          { value: "type", label: "Ordenar por tipo" },
          { value: "category", label: "Ordenar por categoria" },
          { value: "amountC", label: "Ordenar por valor" }
        ], financeTable)}
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Categoria</th>
                <th>Valor</th>
                <th>BRL</th>
                <th>Descricao</th>
                <th>Acoes</th>
              </tr>
            </thead>
            <tbody>
              ${financeTable.items.map((entry) => `
                <tr>
                  <td>${formatDate(entry.date)}</td>
                  <td>${entry.type}</td>
                  <td>${entry.category}</td>
                  <td>${formatCurrencyC(entry.amountC)}</td>
                  <td>${formatBrl(cToBrl(entry.amountC))}</td>
                  <td>${entry.description}</td>
                  <td class="actions-cell">
                    <button type="button" class="btn btn-secondary table-action" data-edit-finance="${entry.id}">Editar</button>
                    <button type="button" class="btn btn-ghost table-action" data-delete-finance="${entry.id}">Excluir</button>
                  </td>
                </tr>
              `).join("") || `<tr><td colspan="7" class="muted">Nenhum movimento encontrado.</td></tr>`}
            </tbody>
          </table>
        </div>
        ${tablePagination("finance", financeTable)}
      </article>
    </div>

    <div class="grid two">
      <article class="chart-card panel">
        <div class="card-head">
          <div>
            <p class="section-label">Fluxo diario</p>
            <h3>Entradas e saidas no periodo</h3>
          </div>
        </div>
        <div class="chart-shell">${lineChart([entriesSeries, exitsSeries], ["Entradas", "Saidas"], ["#1d6b66", "#a63f2c"])}</div>
      </article>

      <article class="panel module-card">
        <div class="card-head">
          <div>
            <p class="section-label">Leituras</p>
            <h3>Resumo financeiro</h3>
          </div>
        </div>
        <div class="quick-stats">
          ${metricCard("Saldo liquido", formatCurrencyC(metrics.netCashC), formatBrl(metrics.netCashBRL))}
          ${metricCard("Despesas", formatCurrencyC(metrics.expensesC), formatBrl(metrics.expensesBRL))}
          ${metricCard("Aportes", formatCurrencyC(metrics.financeIncomeC), "Entradas manuais")}
          ${metricCard("Runway", `${metrics.expensesC ? (metrics.netCashC / metrics.expensesC).toFixed(1) : "inf"}x`, "Saldo / despesas")}
        </div>
      </article>
    </div>

    <article class="chart-card panel">
      <div class="card-head">
        <div>
          <p class="section-label">Fluxo de caixa acumulado</p>
          <h3>Saldo do periodo dia a dia</h3>
        </div>
        <span class="pill">Entradas - Saidas</span>
      </div>
      <div class="chart-shell">${areaChart(cumulativeCashSeries, "#2f7a4b")}</div>
    </article>
  `;

  document.getElementById("financeForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const payload = {
      date: form.get("date"),
      type: form.get("type"),
      category: form.get("category").trim(),
      amountC: Number(form.get("amountC")),
      description: form.get("description").trim()
    };

    if (editingEntry) {
      const target = account.finance.find((entry) => entry.id === editingEntry.id);
      if (target) Object.assign(target, payload);
      uiState.financeEditId = null;
    } else {
      account.finance.unshift({ id: createId(), ...payload });
    }

    saveState();
    render();
  });

  document.getElementById("cancelFinanceEdit")?.addEventListener("click", () => {
    uiState.financeEditId = null;
    render();
  });

  els.views.financeiro.querySelectorAll("[data-edit-finance]").forEach((button) => {
    button.addEventListener("click", () => {
      uiState.financeEditId = button.dataset.editFinance;
      render();
    });
  });

  els.views.financeiro.querySelectorAll("[data-delete-finance]").forEach((button) => {
    button.addEventListener("click", () => {
      account.finance = account.finance.filter((entry) => entry.id !== button.dataset.deleteFinance);
      if (uiState.financeEditId === button.dataset.deleteFinance) uiState.financeEditId = null;
      saveState();
      render();
    });
  });

  bindTableControls(els.views.financeiro, "finance");
}

function renderReports(account, scopedAccount, metrics) {
  const topMargin = topMarginItems(scopedAccount, account);
  const itemMix = aggregateBy(metrics.liveInventory, "category", (entry) => entry.quantity);
  const itemProfitRows = computeItemProfitRows(scopedAccount, account);
  const itemProfitTable = buildTableView(
    itemProfitRows,
    "itemProfit",
    ["item", "category"],
    {
      item: (entry) => entry.item,
      category: (entry) => entry.category,
      soldUnits: (entry) => entry.soldUnits,
      revenueC: (entry) => entry.revenueC,
      profitC: (entry) => entry.profitC,
      marginPct: (entry) => entry.marginPct
    }
  );

  els.views.relatorios.innerHTML = `
    <div class="report-grid">
      <article class="panel chart-card">
        <div class="card-head">
          <div>
            <p class="section-label">Relatorio executivo</p>
            <h3>Mix por categoria</h3>
          </div>
        </div>
        <div class="chart-shell">${donutChart(itemMix.map((item, index) => ({
          ...item,
          color: ["#1d6b66", "#bf5b2c", "#d8a228", "#4c341a", "#6784a4"][index % 5]
        })))}</div>
      </article>

      <article class="panel chart-card">
        <div class="card-head">
          <div>
            <p class="section-label">Rentabilidade</p>
            <h3>Top itens por margem</h3>
          </div>
        </div>
        <div class="chart-shell">${barChart(topMargin, "#1d6b66", "%")}</div>
      </article>
    </div>

    <div class="grid three">
      <div class="report-highlight">
        <p class="section-label">Resumo</p>
        <h3>${formatCurrencyC(metrics.revenueC)}</h3>
        <p>Receita acumulada equivalente a ${formatBrl(metrics.revenueBRL)}.</p>
      </div>
      <div class="report-highlight">
        <p class="section-label">Eficiencia</p>
        <h3>${metrics.marginPct.toFixed(1)}%</h3>
        <p>Margem operacional sobre a receita total.</p>
      </div>
      <div class="report-highlight">
        <p class="section-label">Conversao</p>
        <h3>${metrics.sellThroughPct.toFixed(1)}%</h3>
        <p>Relacao entre unidades vendidas e unidades compradas.</p>
      </div>
    </div>

    <article class="panel table-card">
      <div class="card-head">
        <div>
          <p class="section-label">Leitura detalhada</p>
          <h3>Resumo analitico</h3>
        </div>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Indicador</th>
              <th>Valor em C</th>
              <th>Valor em BRL</th>
              <th>Observacao</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Receita</td><td>${formatCurrencyC(metrics.revenueC)}</td><td>${formatBrl(metrics.revenueBRL)}</td><td>Vendas totais</td></tr>
            <tr><td>Compras</td><td>${formatCurrencyC(metrics.purchaseCostC)}</td><td>${formatBrl(metrics.purchaseCostBRL)}</td><td>Reposicao de inventario</td></tr>
            <tr><td>Despesas</td><td>${formatCurrencyC(metrics.expensesC)}</td><td>${formatBrl(metrics.expensesBRL)}</td><td>Saidas financeiras manuais</td></tr>
            <tr><td>Lucro operacional</td><td>${formatCurrencyC(metrics.operationalProfitC)}</td><td>${formatBrl(metrics.operationalProfitBRL)}</td><td>Resultado do periodo</td></tr>
            <tr><td>Estoque atual</td><td>${formatCurrencyC(metrics.inventoryValueC)}</td><td>${formatBrl(metrics.inventoryValueBRL)}</td><td>Capital alocado</td></tr>
            <tr><td>Saldo liquido</td><td>${formatCurrencyC(metrics.netCashC)}</td><td>${formatBrl(metrics.netCashBRL)}</td><td>Receita + aportes - compras - despesas</td></tr>
          </tbody>
        </table>
      </div>
    </article>

    <article class="chart-card panel">
      <div class="card-head">
        <div>
          <p class="section-label">Curva ABC</p>
          <h3>Itens A (80% receita), B (15%), C (5%)</h3>
        </div>
        <span class="pill">Por receita</span>
      </div>
      <div class="chart-shell">${paretoChart(itemProfitRows.map(r => ({ label: r.item, value: r.revenueC })), "#d8a228")}</div>
    </article>

    <article class="panel table-card">
      <div class="card-head">
        <div>
          <p class="section-label">Lucro por mobi</p>
          <h3>Rentabilidade detalhada por item</h3>
        </div>
        <span class="pill">${itemProfitRows.length} itens analisados</span>
      </div>
      ${tableToolbar("itemProfit", "Buscar mobi ou categoria", [
        { value: "item", label: "Ordenar por item" },
        { value: "category", label: "Ordenar por categoria" },
        { value: "soldUnits", label: "Ordenar por unidades vendidas" },
        { value: "revenueC", label: "Ordenar por receita" },
        { value: "profitC", label: "Ordenar por lucro" },
        { value: "marginPct", label: "Ordenar por margem" }
      ], itemProfitTable)}
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              ${sortableHeader("itemProfit","item","Item")}
              ${sortableHeader("itemProfit","category","Categoria")}
              ${sortableHeader("itemProfit","soldUnits","Vendidos")}
              ${sortableHeader("itemProfit","revenueC","Receita C")}
              <th>Custo C</th>
              ${sortableHeader("itemProfit","profitC","Lucro C")}
              <th>Lucro BRL</th>
              ${sortableHeader("itemProfit","marginPct","Margem")}
              <th>Estoque atual</th>
            </tr>
          </thead>
          <tbody>
            ${(() => {
              if (!itemProfitTable.items.length) return `<tr><td colspan="9" class="muted">Nenhum item com vendas para analisar.</td></tr>`;
              const maxProfit = Math.max(...itemProfitTable.items.map(e => Math.abs(e.profitC)), 1);
              return itemProfitTable.items.map((entry) => `
              <tr class="${entry.currentStock < 5 ? "row-warning" : ""}">
                <td>${entry.item}</td>
                <td>${entry.category}</td>
                <td>${entry.soldUnits}</td>
                <td>${formatCurrencyC(entry.revenueC)}</td>
                <td>${formatCurrencyC(entry.costC)}</td>
                <td>${inCellBar(entry.profitC, maxProfit, { format: (v) => formatCurrencyC(v) })}</td>
                <td>${formatBrl(cToBrl(entry.profitC))}</td>
                <td>${entry.marginPct.toFixed(1)}%</td>
                <td>${entry.currentStock}</td>
              </tr>`).join("");
            })()}
          </tbody>
        </table>
      </div>
      ${tablePagination("itemProfit", itemProfitTable)}
    </article>
  `;

  bindTableControls(els.views.relatorios, "itemProfit");
}

function computeMetrics(account, scopedAccount = account) {
  const liveInventory = computeLiveInventory(account);
  const revenueC = sum(scopedAccount.sales.map((sale) => saleTotalRevenue(sale)));
  const purchaseCostC = sum(scopedAccount.purchases.map((purchase) => purchaseTotalCost(purchase)));
  const expensesC = sum(scopedAccount.finance.filter((entry) => entry.type === "saida").map((entry) => entry.amountC));
  const financeIncomeC = sum(scopedAccount.finance.filter((entry) => entry.type === "entrada").map((entry) => entry.amountC));
  const inventoryValueC = sum(liveInventory.map((item) => item.quantity * item.avgCostC));
  const soldUnits = sum(scopedAccount.sales.map((sale) => sale.quantity));
  const purchasedUnits = sum(scopedAccount.purchases.map((purchase) => purchase.quantity));
  const lowStockCount = liveInventory.filter((item) => item.quantity < 5).length;
  const operationalProfitC = revenueC - purchaseCostC - expensesC;
  const netCashC = revenueC + financeIncomeC - purchaseCostC - expensesC;
  const marginPct = revenueC ? (operationalProfitC / revenueC) * 100 : 0;
  const avgTicketC = scopedAccount.sales.length ? revenueC / scopedAccount.sales.length : 0;
  const avgPurchaseC = scopedAccount.purchases.length ? purchaseCostC / scopedAccount.purchases.length : 0;
  const avgInventoryCostC = liveInventory.length ? inventoryValueC / liveInventory.length : 0;
  const weightedPurchaseUnitC = purchasedUnits ? purchaseCostC / purchasedUnits : 0;
  const weightedSaleUnitC = soldUnits ? revenueC / soldUnits : 0;
  const markupPct = weightedPurchaseUnitC ? ((weightedSaleUnitC - weightedPurchaseUnitC) / weightedPurchaseUnitC) * 100 : 0;
  const sellThroughPct = purchasedUnits ? (soldUnits / purchasedUnits) * 100 : 0;

  // ===== MÉTRICAS DE NÍVEL MBA =====
  // ROI (Return on Investment) - Retorno sobre investimento
  const totalInvestmentC = purchaseCostC + expensesC;
  const roiPct = totalInvestmentC ? ((operationalProfitC / totalInvestmentC) * 100) : 0;

  // Giro de Estoque (Inventory Turnover)
  const avgInventoryAtCost = inventoryValueC;
  const inventoryTurnover = avgInventoryAtCost ? (purchaseCostC / avgInventoryAtCost) : 0;

  // Dias de Estoque Disponível (Days Sales of Inventory)
  const daysInventory = inventoryTurnover ? (365 / inventoryTurnover) : Infinity;

  // Ponto de Equilíbrio (Break-even em C)
  const contributionMarginPct = revenueC ? (((revenueC - purchaseCostC) / revenueC) * 100) : 0;
  const breakEvenC = contributionMarginPct ? (expensesC / (contributionMarginPct / 100)) : 0;

  // Custo de Oportunidade do Estoque (2% ao mês referência)
  const opportunityCostMonthly = inventoryValueC * 0.02;
  const opportunityCostDaily = opportunityCostMonthly / 30;

  // EBITDA simplificado (Lucro antes de juros, impostos, depreciação)
  const ebitdaC = operationalProfitC;

  // Liquidez Corrente (Ativo Circulante / Passivo Circulante)
  const currentAssetsC = inventoryValueC + netCashC;
  const currentLiabilitiesC = expensesC;
  const currentRatio = currentLiabilitiesC ? (currentAssetsC / currentLiabilitiesC) : Infinity;

  // Ticket Médio por Categoria
  const salesByCategory = aggregateBy(scopedAccount.sales, "category", (sale) => saleTotalRevenue(sale));
  const avgTicketByCategory = salesByCategory.map(cat => ({
    category: cat.label,
    avgTicket: cat.value / scopedAccount.sales.filter(s => s.category === cat.label).length || 0
  }));

  // Concentração de Receita (Top 3 itens / Total)
  const top3Items = aggregateBy(scopedAccount.sales, "item", (sale) => saleTotalRevenue(sale)).slice(0, 3);
  const top3ConcentrationPct = revenueC ? ((sum(top3Items.map(i => i.value)) / revenueC) * 100) : 0;

  return {
    revenueC,
    revenueBRL: cToBrl(revenueC),
    purchaseCostC,
    purchaseCostBRL: cToBrl(purchaseCostC),
    expensesC,
    expensesBRL: cToBrl(expensesC),
    financeIncomeC,
    inventoryValueC,
    inventoryValueBRL: cToBrl(inventoryValueC),
    operationalProfitC,
    operationalProfitBRL: cToBrl(operationalProfitC),
    netCashC,
    netCashBRL: cToBrl(netCashC),
    marginPct,
    avgTicketC,
    avgPurchaseC,
    avgInventoryCostC,
    weightedPurchaseUnitC,
    weightedSaleUnitC,
    markupPct,
    sellThroughPct,
    lowStockCount,
    liveInventory,
    // Métricas MBA
    roiPct,
    inventoryTurnover,
    daysInventory,
    breakEvenC,
    opportunityCostMonthly,
    opportunityCostDaily,
    ebitdaC,
    currentRatio,
    avgTicketByCategory,
    top3ConcentrationPct,
    contributionMarginPct
  };
}

function topMarginItems(account, baseAccount = account) {
  const inventoryMap = new Map(computeLiveInventory(baseAccount).map((entry) => [entry.item.toLowerCase(), entry]));
  const margins = aggregateBy(account.sales, "item", (sale) => {
    const unitSale = saleUnitPrice(sale);
    const item = inventoryMap.get(sale.item.toLowerCase());
    const cost = item ? item.avgCostC : 0;
    return unitSale && cost ? ((unitSale - cost) / unitSale) * 100 : 0;
  });
  return margins.slice(0, 6);
}

function aggregateBy(list, key, calc) {
  const map = new Map();
  list.forEach((entry) => {
    const bucket = entry[key];
    map.set(bucket, (map.get(bucket) || 0) + calc(entry));
  });
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
}

function lastSevenDaysSeries(list, calc) {
  const days = [...Array(7)].map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date.toISOString().slice(0, 10);
  });

  return days.map((day) => ({
    label: day.slice(5).split("-").reverse().join("/"),
    value: sum(list.filter((entry) => entry.date === day).map(calc))
  }));
}

function periodSeries(list, calc) {
  const { start, end } = resolvePeriodRange();
  const startValue = start || shiftDate(today(), -29);
  const endValue = end || today();
  const days = [];
  let cursor = startValue;

  while (cursor <= endValue && days.length < 31) {
    days.push(cursor);
    cursor = shiftDate(cursor, 1);
  }

  return days.map((day) => ({
    label: day.slice(5).split("-").reverse().join("/"),
    value: sum(list.filter((entry) => normalizeDateInput(entry.date) === day).map(calc))
  }));
}

function lineChart(seriesList, labels, colors) {
  const width = 520;
  const height = 240;
  const padding = 28;
  const allValues = seriesList.flat().map((entry) => entry.value);
  const maxValue = Math.max(...allValues, 1);

  const lines = seriesList.map((series, index) => {
    const points = series.map((point, pointIndex) => {
      const x = padding + (pointIndex * (width - padding * 2)) / Math.max(series.length - 1, 1);
      const y = height - padding - (point.value / maxValue) * (height - padding * 2);
      return `${x},${y}`;
    }).join(" ");

    return `<polyline fill="none" stroke="${colors[index]}" stroke-width="4" points="${points}" stroke-linecap="round" stroke-linejoin="round" />`;
  }).join("");

  const labelsMarkup = seriesList[0].map((point, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(seriesList[0].length - 1, 1);
    return `<text x="${x}" y="${height - 6}" text-anchor="middle" font-size="11" fill="#73614a">${point.label}</text>`;
  }).join("");

  const grid = [...Array(4)].map((_, index) => {
    const y = padding + index * ((height - padding * 2) / 3);
    return `<line x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}" stroke="rgba(98,75,42,0.15)" />`;
  }).join("");

  return `
    <svg viewBox="0 0 ${width} ${height}" class="svg-chart" role="img" aria-label="Grafico de linhas">
      ${grid}
      ${lines}
      ${labelsMarkup}
    </svg>
    <div class="legend">
      ${labels.map((label, index) => `<span><i style="background:${colors[index]}"></i>${label}</span>`).join("")}
    </div>
  `;
}

function barChart(items, color, suffix = "") {
  if (!items.length) {
    return `<div class="empty-state"><p class="muted">Sem dados suficientes para o grafico.</p></div>`;
  }

  const width = 520;
  const height = 260;
  const padding = 26;
  const maxValue = Math.max(...items.map((item) => item.value), 1);
  const barWidth = (width - padding * 2) / items.length - 10;

  const bars = items.map((item, index) => {
    const valueHeight = (item.value / maxValue) * (height - padding * 2);
    const x = padding + index * ((width - padding * 2) / items.length);
    const y = height - padding - valueHeight;
    return `
      <rect x="${x}" y="${y}" width="${Math.max(barWidth, 18)}" height="${valueHeight}" rx="8" fill="${color}" opacity="0.88"></rect>
      <text x="${x + Math.max(barWidth, 18) / 2}" y="${height - 8}" text-anchor="middle" font-size="10" fill="#73614a">${truncate(item.label, 11)}</text>
      <text x="${x + Math.max(barWidth, 18) / 2}" y="${Math.max(y - 8, 12)}" text-anchor="middle" font-size="10" fill="#2e2418">${item.value.toFixed(1)}${suffix}</text>
    `;
  }).join("");

  return `<svg viewBox="0 0 ${width} ${height}" class="svg-chart" role="img" aria-label="Grafico de barras">${bars}</svg>`;
}

function donutChart(items) {
  if (!items.length || !sum(items.map((item) => item.value))) {
    return `<div class="empty-state"><p class="muted">Sem dados suficientes para o grafico.</p></div>`;
  }

  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const total = sum(items.map((item) => item.value));
  let cumulative = 0;

  const segments = items.map((item) => {
    const segment = (item.value / total) * circumference;
    const dashArray = `${segment} ${circumference - segment}`;
    const dashOffset = -cumulative;
    cumulative += segment;
    return `<circle cx="110" cy="110" r="${radius}" fill="none" stroke="${item.color}" stroke-width="26" stroke-dasharray="${dashArray}" stroke-dashoffset="${dashOffset}" transform="rotate(-90 110 110)"></circle>`;
  }).join("");

  return `
    <svg viewBox="0 0 220 220" class="svg-chart" role="img" aria-label="Grafico de rosca">
      <circle cx="110" cy="110" r="${radius}" fill="none" stroke="rgba(98,75,42,0.12)" stroke-width="26"></circle>
      ${segments}
      <text x="110" y="104" text-anchor="middle" font-size="13" fill="#73614a">Total</text>
      <text x="110" y="126" text-anchor="middle" font-size="18" fill="#2e2418">${total.toFixed(1)}c</text>
    </svg>
    <div class="legend">
      ${items.map((item) => `<span><i style="background:${item.color}"></i>${item.label}: ${item.value.toFixed(1)}c</span>`).join("")}
    </div>
  `;
}

function metricCard(title, value, detail) {
  return `
    <article class="metric-card panel">
      <small>${title}</small>
      <strong>${value}</strong>
      <div class="muted">${detail}</div>
    </article>
  `;
}

function kpiCard(title, value, detail, helper) {
  return `
    <article class="kpi-card panel">
      <small>${title}</small>
      <strong>${value}</strong>
      <div class="muted">${detail}</div>
      <div class="delta">${helper}</div>
    </article>
  `;
}

function getCurrentAccount() {
  return state.accounts.find((account) => account.id === state.currentAccountId) || null;
}

function normalizedUnitPrice(bundleSize, bundlePriceC) {
  return bundleSize ? bundlePriceC / bundleSize : bundlePriceC;
}

function purchaseUnitCost(entry) {
  if (entry.offerPriceC != null) {
    return normalizedUnitPrice(entry.packSize, entry.offerPriceC);
  }
  return entry.quantity ? entry.totalCostC / entry.quantity : 0;
}

function purchaseTotalCost(entry) {
  if (entry.offerPriceC != null) {
    return entry.quantity * purchaseUnitCost(entry);
  }
  return entry.totalCostC || 0;
}

function saleUnitPrice(entry) {
  return normalizedUnitPrice(entry.bundleSize, entry.bundlePriceC);
}

function saleTotalRevenue(entry) {
  return entry.quantity * saleUnitPrice(entry);
}

function offerLabel(size, priceC) {
  return `${size} a ${formatCurrencyC(priceC)}`;
}

function computeLiveInventory(account) {
  const map = new Map();

  account.inventory.forEach((entry) => {
    const key = entry.item.toLowerCase();
    const existing = map.get(key);

    if (!existing) {
      map.set(key, {
        ...entry,
        source: "base"
      });
      return;
    }

    const previousValue = existing.quantity * existing.avgCostC;
    const entryValue = entry.quantity * entry.avgCostC;
    const nextQuantity = existing.quantity + entry.quantity;
    existing.quantity = nextQuantity;
    existing.avgCostC = nextQuantity ? (previousValue + entryValue) / nextQuantity : existing.avgCostC;
    existing.suggestedPriceC = Math.max(existing.suggestedPriceC, entry.suggestedPriceC);
  });

  account.purchases.forEach((entry) => {
    const key = entry.item.toLowerCase();
    const unitCost = purchaseUnitCost(entry);
    const existing = map.get(key);

    if (!existing) {
      map.set(key, {
        id: `derived-${entry.id}`,
        item: entry.item,
        category: entry.category || "Sem categoria",
        quantity: entry.quantity,
        avgCostC: unitCost,
        suggestedPriceC: unitCost * 1.3,
        updatedAt: entry.date,
        source: "derived"
      });
      return;
    }

    const previousValue = existing.quantity * existing.avgCostC;
    const purchaseValue = entry.quantity * unitCost;
    const nextQuantity = existing.quantity + entry.quantity;
    existing.avgCostC = nextQuantity ? (previousValue + purchaseValue) / nextQuantity : existing.avgCostC;
    existing.quantity = nextQuantity;
    if ((existing.category === "Sem categoria" || !existing.category) && entry.category) {
      existing.category = entry.category;
    }
  });

  account.sales.forEach((entry) => {
    const key = entry.item.toLowerCase();
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        id: `derived-sale-${entry.id}`,
        item: entry.item,
        category: "Sem categoria",
        quantity: 0,
        avgCostC: 0,
        suggestedPriceC: saleUnitPrice(entry),
        updatedAt: entry.date,
        source: "derived"
      });
      return;
    }
    existing.quantity = Math.max(0, existing.quantity - entry.quantity);
  });

  return [...map.values()].sort((a, b) => a.item.localeCompare(b.item));
}

function bindOfferPreview(row, mode) {
  const quantityInput = row.querySelector(mode === "sale" ? "[name='rowQuantity']" : "[name='rowQuantity']");
  const sizeInput = row.querySelector(mode === "sale" ? "[name='rowBundleSize']" : "[name='rowPackSize']");
  const priceInput = row.querySelector(mode === "sale" ? "[name='rowBundlePriceC']" : "[name='rowOfferPriceC']");
  const unitTarget = row.querySelector("[data-unit-cost]");
  const totalTarget = row.querySelector("[data-total-cost]");
  const brlTarget = row.querySelector("[data-total-brl]");

  const update = () => {
    const quantity = Number(quantityInput.value) || 0;
    const packSize = Number(sizeInput.value) || 1;
    const offerPriceC = Number(priceInput.value) || 0;
    const unitPrice = normalizedUnitPrice(packSize, offerPriceC);
    const totalC = quantity * unitPrice;

    unitTarget.textContent = formatCurrencyC(unitPrice);
    totalTarget.textContent = formatCurrencyC(totalC);
    brlTarget.textContent = formatBrl(cToBrl(totalC));
  };

  [quantityInput, sizeInput, priceInput].forEach((input) => input.addEventListener("input", update));
  update();
}

function buildTableView(items, key, searchFields, sortMap) {
  const config = uiState.tables[key];
  const filtered = items.filter((entry) => {
    if (!config.search) return true;
    const haystack = searchFields.map((field) => `${entry[field] ?? ""}`.toLowerCase()).join(" ");
    return haystack.includes(config.search.toLowerCase());
  });

  const sortGetter = sortMap[config.sortBy] || (() => "");
  const sorted = [...filtered].sort((left, right) => compareValues(sortGetter(left), sortGetter(right), config.sortDir));
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / config.pageSize));
  config.page = Math.min(config.page, totalPages);
  const start = (config.page - 1) * config.pageSize;

  return {
    items: sorted.slice(start, start + config.pageSize),
    totalItems,
    totalPages,
    page: config.page,
    pageSize: config.pageSize
  };
}

function compareValues(left, right, sortDir) {
  const direction = sortDir === "asc" ? 1 : -1;

  if (typeof left === "number" && typeof right === "number") {
    return (left - right) * direction;
  }

  const leftDate = Date.parse(left);
  const rightDate = Date.parse(right);
  if (!Number.isNaN(leftDate) && !Number.isNaN(rightDate)) {
    return (leftDate - rightDate) * direction;
  }

  return `${left}`.localeCompare(`${right}`, "pt-BR", { sensitivity: "base" }) * direction;
}

function tableToolbar(key, placeholder, sortOptions, tableState) {
  const config = uiState.tables[key];
  return `
    <div class="table-toolbar">
      <input type="search" placeholder="${placeholder}" value="${config.search}" data-table-search="${key}">
      <select data-table-sort="${key}">
        ${sortOptions.map((option) => `<option value="${option.value}" ${config.sortBy === option.value ? "selected" : ""}>${option.label}</option>`).join("")}
      </select>
      <button type="button" class="btn btn-ghost toolbar-btn" data-table-dir="${key}">
        ${config.sortDir === "asc" ? "Asc" : "Desc"}
      </button>
      <select data-table-size="${key}">
        ${[5, 8, 10, 15, 20].map((size) => `<option value="${size}" ${config.pageSize === size ? "selected" : ""}>${size} por pagina</option>`).join("")}
      </select>
      <span class="table-meta">${tableState.totalItems} registros</span>
    </div>
  `;
}

function tablePagination(key, tableState) {
  return `
    <div class="table-pagination">
      <span class="table-meta">Pagina ${tableState.page} de ${tableState.totalPages}</span>
      <div class="action-row">
        <button type="button" class="btn btn-ghost toolbar-btn" data-table-page="${key}" data-page-action="prev" ${tableState.page <= 1 ? "disabled" : ""}>Anterior</button>
        <button type="button" class="btn btn-ghost toolbar-btn" data-table-page="${key}" data-page-action="next" ${tableState.page >= tableState.totalPages ? "disabled" : ""}>Proxima</button>
      </div>
    </div>
  `;
}

function bindTableControls(container, key) {
  bindSortableHeaders(container, key);
  container.querySelector(`[data-table-search="${key}"]`)?.addEventListener("input", (event) => {
    uiState.tables[key].search = event.target.value;
    uiState.tables[key].page = 1;
    render();
  });

  container.querySelector(`[data-table-sort="${key}"]`)?.addEventListener("change", (event) => {
    uiState.tables[key].sortBy = event.target.value;
    uiState.tables[key].page = 1;
    render();
  });

  container.querySelector(`[data-table-dir="${key}"]`)?.addEventListener("click", () => {
    uiState.tables[key].sortDir = uiState.tables[key].sortDir === "asc" ? "desc" : "asc";
    render();
  });

  container.querySelector(`[data-table-size="${key}"]`)?.addEventListener("change", (event) => {
    uiState.tables[key].pageSize = Number(event.target.value);
    uiState.tables[key].page = 1;
    render();
  });

  container.querySelectorAll(`[data-table-page="${key}"]`).forEach((button) => {
    button.addEventListener("click", () => {
      uiState.tables[key].page += button.dataset.pageAction === "next" ? 1 : -1;
      render();
    });
  });
}

function computeItemProfitRows(account, baseAccount = account) {
  const liveInventoryMap = new Map(computeLiveInventory(baseAccount).map((entry) => [entry.item.toLowerCase(), entry]));
  const baseMap = new Map();

  baseAccount.inventory.forEach((entry) => {
    const key = entry.item.toLowerCase();
    const bucket = baseMap.get(key) || {
      item: entry.item,
      category: entry.category || "Sem categoria",
      baseUnits: 0,
      baseCost: 0
    };
    bucket.baseUnits += entry.quantity;
    bucket.baseCost += entry.quantity * entry.avgCostC;
    baseMap.set(key, bucket);
  });

  baseAccount.purchases.forEach((entry) => {
    const key = entry.item.toLowerCase();
    const bucket = baseMap.get(key) || {
      item: entry.item,
      category: entry.category || "Sem categoria",
      baseUnits: 0,
      baseCost: 0
    };
    bucket.item = entry.item;
    bucket.category = bucket.category || entry.category || "Sem categoria";
    bucket.baseUnits += entry.quantity;
    bucket.baseCost += purchaseTotalCost(entry);
    baseMap.set(key, bucket);
  });

  const salesMap = new Map();
  account.sales.forEach((entry) => {
    const key = entry.item.toLowerCase();
    const bucket = salesMap.get(key) || {
      item: entry.item,
      soldUnits: 0,
      revenueC: 0
    };
    bucket.soldUnits += entry.quantity;
    bucket.revenueC += saleTotalRevenue(entry);
    salesMap.set(key, bucket);
  });

  return [...salesMap.entries()].map(([key, sales]) => {
    const supply = baseMap.get(key) || { category: "Sem categoria", baseUnits: sales.soldUnits, baseCost: 0 };
    const avgCost = supply.baseUnits ? supply.baseCost / supply.baseUnits : 0;
    const costC = sales.soldUnits * avgCost;
    const profitC = sales.revenueC - costC;
    const liveInventory = liveInventoryMap.get(key);

    return {
      item: sales.item,
      category: supply.category || liveInventory?.category || "Sem categoria",
      soldUnits: sales.soldUnits,
      revenueC: sales.revenueC,
      costC,
      profitC,
      marginPct: sales.revenueC ? (profitC / sales.revenueC) * 100 : 0,
      currentStock: liveInventory?.quantity || 0
    };
  });
}

function syncPeriodForm() {
  document.querySelectorAll("#periodChips .chip").forEach(c => {
    c.classList.toggle("active", c.dataset.preset === uiState.period.preset);
  });

  els.periodPreset.value = uiState.period.preset;
  els.periodStart.value = uiState.period.start;
  els.periodEnd.value = uiState.period.end;

  const isCustom = uiState.period.preset === "custom";
  els.periodStart.disabled = !isCustom;
  els.periodEnd.disabled = !isCustom;
}

function resetTablePages() {
  Object.values(uiState.tables).forEach((table) => {
    table.page = 1;
  });
}

function scopeAccountByPeriod(account) {
  return {
    ...account,
    purchases: account.purchases.filter((entry) => isInSelectedPeriod(entry.date)),
    sales: account.sales.filter((entry) => isInSelectedPeriod(entry.date)),
    finance: account.finance.filter((entry) => isInSelectedPeriod(entry.date))
  };
}

function isInSelectedPeriod(dateValue) {
  const { start, end } = resolvePeriodRange();
  const value = normalizeDateInput(dateValue);
  if (!value) return false;
  if (start && value < start) return false;
  if (end && value > end) return false;
  return true;
}

function resolvePeriodRange() {
  const todayValue = today();

  if (uiState.period.preset === "today") {
    return { start: todayValue, end: todayValue };
  }

  if (uiState.period.preset === "7d") {
    return { start: shiftDate(todayValue, -6), end: todayValue };
  }

  if (uiState.period.preset === "30d") {
    return { start: shiftDate(todayValue, -29), end: todayValue };
  }

  if (uiState.period.preset === "90d") {
    return { start: shiftDate(todayValue, -89), end: todayValue };
  }

  return {
    start: uiState.period.start || "",
    end: uiState.period.end || ""
  };
}

function formatPeriodLabel() {
  const { start, end } = resolvePeriodRange();
  if (!start && !end) return "Livre";
  if (start && !end) return `A partir de ${formatDate(start)}`;
  if (!start && end) return `Ate ${formatDate(end)}`;
  if (start && end && start === end) return formatDate(start);
  return `${formatDate(start)} ate ${formatDate(end)}`;
}

function shiftDate(dateValue, deltaDays) {
  const date = new Date(`${dateValue}T00:00:00`);
  date.setDate(date.getDate() + deltaDays);
  return toDateInputValue(date);
}

function normalizeDateInput(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return toDateInputValue(new Date(value));
}

function toDateInputValue(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function sum(list) {
  return list.reduce((total, value) => total + value, 0);
}

function cToBrl(value) {
  return value * BRL_PER_C;
}

function formatCurrencyC(value) {
  return `${value.toFixed(2)}c`;
}

function formatBrl(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

function truncate(text, size) {
  return text.length > size ? `${text.slice(0, size - 3)}...` : text;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function uniqueCount(list, key) {
  return new Set(list.map((entry) => entry[key])).size;
}


/* ============================================================
   MELHORIAS UI/UX — Toast, sparkline, helpers de variação
   ============================================================ */

const _toastTimers = new Map();
function showToast(message, opts = {}) {
  const stack = document.getElementById("toastStack");
  if (!stack) { console.log("[toast]", message); return; }
  const kind = opts.kind || "info";
  const id = `t${Date.now()}${Math.random().toString(36).slice(2,5)}`;
  const wrap = document.createElement("div");
  wrap.className = `toast ${kind}`;
  wrap.dataset.id = id;
  wrap.innerHTML = `
    <span class="toast-msg">${message}</span>
    ${opts.undo ? `<button class="toast-undo" type="button">Desfazer</button>` : ""}
    <button class="toast-close" type="button" aria-label="Fechar">×</button>
  `;
  stack.appendChild(wrap);
  const close = () => {
    clearTimeout(_toastTimers.get(id));
    _toastTimers.delete(id);
    wrap.style.opacity = "0";
    wrap.style.transition = "opacity 0.18s";
    setTimeout(() => wrap.remove(), 200);
  };
  wrap.querySelector(".toast-close").addEventListener("click", close);
  if (opts.undo) {
    wrap.querySelector(".toast-undo").addEventListener("click", () => {
      try { opts.undo(); } catch(e) { console.error(e); }
      close();
    });
  }
  _toastTimers.set(id, setTimeout(close, opts.duration || 5000));
}

function getPreviousPeriodRange() {
  const { start, end } = resolvePeriodRange();
  if (!start || !end) return null;
  const sd = new Date(`${start}T00:00:00`);
  const ed = new Date(`${end}T00:00:00`);
  const days = Math.round((ed - sd) / 86400000) + 1;
  const prevEnd = shiftDate(start, -1);
  const prevStart = shiftDate(prevEnd, -(days - 1));
  return { start: prevStart, end: prevEnd };
}

function scopeAccountByRange(account, range) {
  if (!range) return null;
  const inRange = (d) => {
    const v = normalizeDateInput(d);
    return v && v >= range.start && v <= range.end;
  };
  return {
    ...account,
    purchases: account.purchases.filter((e) => inRange(e.date)),
    sales: account.sales.filter((e) => inRange(e.date)),
    finance: account.finance.filter((e) => inRange(e.date))
  };
}

function deltaBadge(current, previous, opts = {}) {
  if (previous == null || previous === 0) {
    return `<span class="kpi-delta flat" title="Sem base anterior">—</span>`;
  }
  const diff = current - previous;
  const pct = (diff / Math.abs(previous)) * 100;
  const inverted = opts.inverted === true; // ex.: despesas (queda é boa)
  const isUp = diff >= 0;
  const isGood = inverted ? !isUp : isUp;
  const cls = Math.abs(pct) < 0.5 ? "flat" : (isGood ? "up" : "down");
  const arrow = Math.abs(pct) < 0.5 ? "→" : (isUp ? "▲" : "▼");
  return `<span class="kpi-delta ${cls}" title="vs periodo anterior">${arrow} ${Math.abs(pct).toFixed(1)}%</span>`;
}

function sparkline(series, color = "#1d6b66") {
  const values = series.map((p) => p.value);
  if (!values.length) return "";
  const w = 200, h = 36, pad = 2;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(values.length - 1, 1);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const area = `M${pts[0].split(",")[0]},${h - pad} L${pts.join(" L")} L${pts[pts.length-1].split(",")[0]},${h - pad} Z`;
  return `<svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${area}" fill="${color}" opacity="0.18"></path>
    <polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></polyline>
  </svg>`;
}

function netCashSeries(scopedAccount) {
  return periodSeries([], () => 0).map((day) => {
    const dStr = day.label.split("/").reverse().join("-");
    return day;
  }).map((day, i, arr) => {
    // Reconstruir baseado em data normalizada
    const dayKey = (() => {
      const { start } = resolvePeriodRange();
      const base = start || shiftDate(today(), -29);
      return shiftDate(base, i);
    })();
    const rev = sum(scopedAccount.sales.filter((s) => normalizeDateInput(s.date) === dayKey).map((s) => saleTotalRevenue(s)));
    const cost = sum(scopedAccount.purchases.filter((s) => normalizeDateInput(s.date) === dayKey).map((s) => purchaseTotalCost(s)));
    const inc = sum(scopedAccount.finance.filter((s) => normalizeDateInput(s.date) === dayKey && s.type === "entrada").map((s) => s.amountC));
    const exp = sum(scopedAccount.finance.filter((s) => normalizeDateInput(s.date) === dayKey && s.type === "saida").map((s) => s.amountC));
    return { label: day.label, value: rev + inc - cost - exp };
  });
}

function cumulativeSeries(series) {
  let acc = 0;
  return series.map((p) => ({ label: p.label, value: (acc += p.value) }));
}

function paretoChart(items, color = "#1d6b66") {
  if (!items.length) return `<div class="empty-state"><p class="muted">Sem dados.</p></div>`;
  const sorted = [...items].sort((a, b) => b.value - a.value).slice(0, 10);
  const total = sum(sorted.map((i) => i.value)) || 1;
  const w = 520, h = 260, pad = 28;
  const maxBar = Math.max(...sorted.map((i) => i.value), 1);
  const barW = (w - pad * 2) / sorted.length - 8;

  let cum = 0;
  const cumPts = sorted.map((it, i) => {
    cum += it.value;
    const pct = cum / total;
    const x = pad + i * ((w - pad * 2) / sorted.length) + barW / 2;
    const y = pad + (1 - pct) * (h - pad * 2);
    return { x, y, pct };
  });

  const bars = sorted.map((it, i) => {
    const vh = (it.value / maxBar) * (h - pad * 2);
    const x = pad + i * ((w - pad * 2) / sorted.length);
    const y = h - pad - vh;
    return `<rect x="${x}" y="${y}" width="${Math.max(barW, 14)}" height="${vh}" rx="6" fill="${color}" opacity="0.85"></rect>
      <text x="${x + Math.max(barW, 14)/2}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#73614a">${truncate(it.label, 9)}</text>`;
  }).join("");

  const line = `<polyline points="${cumPts.map(p => `${p.x},${p.y}`).join(" ")}" fill="none" stroke="#bf5b2c" stroke-width="2.5"></polyline>` +
    cumPts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#bf5b2c"></circle>`).join("");

  // Linha 80%
  const y80 = pad + 0.2 * (h - pad * 2);
  const line80 = `<line x1="${pad}" y1="${y80}" x2="${w - pad}" y2="${y80}" stroke="rgba(166,63,44,0.4)" stroke-dasharray="4 4"></line>
    <text x="${w - pad - 4}" y="${y80 - 4}" text-anchor="end" font-size="10" fill="#a63f2c">80%</text>`;

  return `<svg viewBox="0 0 ${w} ${h}" class="svg-chart" role="img" aria-label="Pareto">
    ${line80}${bars}${line}
  </svg>
  <div class="pareto-legend">
    <span><i style="background:${color}"></i>Valor por item</span>
    <span><i style="background:#bf5b2c"></i>% acumulado</span>
  </div>`;
}

function stackedBarBySupplierMonth(purchases) {
  if (!purchases.length) return `<div class="empty-state"><p class="muted">Sem compras no periodo.</p></div>`;
  const months = {};
  const suppliers = new Set();
  purchases.forEach((p) => {
    const d = normalizeDateInput(p.date);
    if (!d) return;
    const m = d.slice(0, 7);
    months[m] = months[m] || {};
    const sup = p.supplier || "—";
    suppliers.add(sup);
    months[m][sup] = (months[m][sup] || 0) + purchaseTotalCost(p);
  });
  const monthKeys = Object.keys(months).sort().slice(-6);
  const supList = [...suppliers].slice(0, 6);
  const palette = ["#bf5b2c", "#1d6b66", "#d8a228", "#a63f2c", "#73614a", "#2f7a4b"];
  const totals = monthKeys.map((m) => sum(supList.map((s) => months[m][s] || 0)));
  const maxT = Math.max(...totals, 1);
  const w = 520, h = 240, pad = 30;
  const barW = (w - pad * 2) / monthKeys.length - 12;

  const bars = monthKeys.map((m, i) => {
    const x = pad + i * ((w - pad * 2) / monthKeys.length) + 6;
    let yCursor = h - pad;
    const segs = supList.map((s, si) => {
      const v = months[m][s] || 0;
      if (!v) return "";
      const segH = (v / maxT) * (h - pad * 2);
      yCursor -= segH;
      return `<rect x="${x}" y="${yCursor}" width="${barW}" height="${segH}" fill="${palette[si % palette.length]}" opacity="0.9"></rect>`;
    }).join("");
    return segs + `<text x="${x + barW/2}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#73614a">${m.slice(2).replace("-","/")}</text>`;
  }).join("");

  const legend = supList.map((s, i) => `<span><i style="background:${palette[i % palette.length]}"></i>${s}</span>`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" class="svg-chart">${bars}</svg><div class="legend">${legend}</div>`;
}

function areaChart(series, color = "#2f7a4b") {
  if (!series.length) return `<div class="empty-state"><p class="muted">Sem dados.</p></div>`;
  const w = 520, h = 240, pad = 28;
  const max = Math.max(...series.map(p => p.value), 1);
  const min = Math.min(...series.map(p => p.value), 0);
  const range = max - min || 1;
  const pts = series.map((p, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(series.length - 1, 1);
    const y = h - pad - ((p.value - min) / range) * (h - pad * 2);
    return { x, y, label: p.label, value: p.value };
  });
  const polyArea = `M${pts[0].x},${h - pad} L${pts.map(p => `${p.x},${p.y}`).join(" L")} L${pts[pts.length-1].x},${h - pad} Z`;
  const polyLine = pts.map(p => `${p.x},${p.y}`).join(" ");
  const labels = pts.filter((_, i) => i % Math.ceil(pts.length / 8) === 0)
    .map(p => `<text x="${p.x}" y="${h - 6}" text-anchor="middle" font-size="10" fill="#73614a">${p.label}</text>`).join("");
  // Linha do zero
  const yZero = h - pad - ((0 - min) / range) * (h - pad * 2);
  return `<svg viewBox="0 0 ${w} ${h}" class="svg-chart">
    <line x1="${pad}" y1="${yZero}" x2="${w - pad}" y2="${yZero}" stroke="rgba(98,75,42,0.25)" stroke-dasharray="3 3"></line>
    <path d="${polyArea}" fill="${color}" opacity="0.20"></path>
    <polyline points="${polyLine}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></polyline>
    ${labels}
  </svg>`;
}

function inCellBar(value, max, opts = {}) {
  const pct = max ? Math.min(Math.abs(value) / max, 1) * 100 : 0;
  const negative = value < 0;
  const display = opts.format ? opts.format(value) : value.toFixed(2);
  return `<div class="cell-bar ${negative ? 'negative' : ''}"><span style="width:${pct}%"></span><em>${display}</em></div>`;
}


function sortableHeader(key, sortKey, label) {
  const cfg = uiState.tables[key];
  const active = cfg.sortBy === sortKey;
  const arrow = active ? (cfg.sortDir === "asc" ? "▲" : "▼") : "↕";
  return `<th class="sortable ${active ? "active" : ""}" data-table-th="${key}" data-th-key="${sortKey}">${label}<span class="sort-arrow">${arrow}</span></th>`;
}

function bindSortableHeaders(container, key) {
  container.querySelectorAll(`[data-table-th="${key}"]`).forEach((th) => {
    th.addEventListener("click", () => {
      const sortKey = th.dataset.thKey;
      const cfg = uiState.tables[key];
      if (cfg.sortBy === sortKey) {
        cfg.sortDir = cfg.sortDir === "asc" ? "desc" : "asc";
      } else {
        cfg.sortBy = sortKey;
        cfg.sortDir = "asc";
      }
      cfg.page = 1;
      render();
    });
  });
}
