// Dados Mockados para o Sistema
const mockData = {
    compras: [
        { id: '#C001', fornecedor: 'Fornecedor A', itens: 15, valor: 'R$ 2.450,00', data: '23/04/2024', status: 'completed' },
        { id: '#C002', fornecedor: 'Fornecedor B', itens: 8, valor: 'R$ 1.230,00', data: '22/04/2024', status: 'pending' },
        { id: '#C003', fornecedor: 'Fornecedor C', itens: 20, valor: 'R$ 3.890,00', data: '21/04/2024', status: 'completed' },
        { id: '#C004', fornecedor: 'Fornecedor A', itens: 5, valor: 'R$ 890,00', data: '20/04/2024', status: 'cancelled' },
        { id: '#C005', fornecedor: 'Fornecedor D', itens: 12, valor: 'R$ 2.100,00', data: '19/04/2024', status: 'completed' }
    ],
    vendas: [
        { id: '#V001', cliente: 'João Silva', item: 'Rare HC Blue', quantidade: 1, valor: 'R$ 150,00', data: '23/04/2024', status: 'completed' },
        { id: '#V002', cliente: 'Maria Santos', item: 'Pingente Raro', quantidade: 2, valor: 'R$ 89,90', data: '23/04/2024', status: 'pending' },
        { id: '#V003', cliente: 'Pedro Costa', item: 'Móvel Limited', quantidade: 1, valor: 'R$ 299,00', data: '22/04/2024', status: 'completed' },
        { id: '#V004', cliente: 'Ana Oliveira', item: 'Badge Exclusiva', quantidade: 3, valor: 'R$ 45,00', data: '22/04/2024', status: 'completed' },
        { id: '#V005', cliente: 'Carlos Mendes', item: 'Moeda Rara', quantidade: 10, valor: 'R$ 250,00', data: '21/04/2024', status: 'completed' },
        { id: '#V006', cliente: 'Lucia Ferreira', item: 'Tapete Vintage', quantidade: 2, valor: 'R$ 78,00', data: '21/04/2024', status: 'cancelled' },
        { id: '#V007', cliente: 'Roberto Alves', item: 'Luminária Rare', quantidade: 1, valor: 'R$ 189,90', data: '20/04/2024', status: 'completed' }
    ],
    estoque: [
        { id: '#E001', nome: 'Rare HC Blue', categoria: 'rare', precoCusto: 'R$ 80,00', precoVenda: 'R$ 150,00', quantidade: 5, status: 'available' },
        { id: '#E002', nome: 'Pingente Raro', categoria: 'rare', precoCusto: 'R$ 45,00', precoVenda: 'R$ 89,90', quantidade: 12, status: 'available' },
        { id: '#E003', nome: 'Móvel Limited', categoria: 'mobiliario', precoCusto: 'R$ 150,00', precoVenda: 'R$ 299,00', quantidade: 3, status: 'low' },
        { id: '#E004', nome: 'Badge Exclusiva', categoria: 'badge', precoCusto: 'R$ 20,00', precoVenda: 'R$ 45,00', quantidade: 25, status: 'available' },
        { id: '#E005', nome: 'Moeda Rara', categoria: 'moeda', precoCusto: 'R$ 15,00', precoVenda: 'R$ 25,00', quantidade: 0, status: 'out' },
        { id: '#E006', nome: 'Tapete Vintage', categoria: 'mobiliario', precoCusto: 'R$ 35,00', precoVenda: 'R$ 78,00', quantidade: 8, status: 'available' },
        { id: '#E007', nome: 'Luminária Rare', categoria: 'mobiliario', precoCusto: 'R$ 90,00', precoVenda: 'R$ 189,90', quantidade: 2, status: 'low' }
    ],
    financeiro: [
        { id: '#F001', descricao: 'Venda #V001', tipo: 'receita', valor: 'R$ 150,00', data: '23/04/2024', categoria: 'Vendas' },
        { id: '#F002', descricao: 'Compra #C001', tipo: 'despesa', valor: 'R$ 2.450,00', data: '23/04/2024', categoria: 'Compras' },
        { id: '#F003', descricao: 'Venda #V003', tipo: 'receita', valor: 'R$ 299,00', data: '22/04/2024', categoria: 'Vendas' },
        { id: '#F004', descricao: 'Taxa de Serviço', tipo: 'despesa', valor: 'R$ 150,00', data: '22/04/2024', categoria: 'Taxas' },
        { id: '#F005', descricao: 'Venda #V005', tipo: 'receita', valor: 'R$ 250,00', data: '21/04/2024', categoria: 'Vendas' },
        { id: '#F006', descricao: 'Marketing', tipo: 'despesa', valor: 'R$ 500,00', data: '20/04/2024', categoria: 'Marketing' },
        { id: '#F007', descricao: 'Venda #V007', tipo: 'receita', valor: 'R$ 189,90', data: '20/04/2024', categoria: 'Vendas' }
    ],
    usuarios: [
        { id: '#U001', nome: 'Admin Principal', email: 'admin@habbostore.com', nivel: 'admin', status: 'active', ultimoAcesso: '23/04/2024 14:30' },
        { id: '#U002', nome: 'Gerente Vendas', email: 'gerente@habbostore.com', nivel: 'manager', status: 'active', ultimoAcesso: '23/04/2024 13:15' },
        { id: '#U003', nome: 'Atendente 1', email: 'atendente1@habbostore.com', nivel: 'user', status: 'active', ultimoAcesso: '23/04/2024 12:00' },
        { id: '#U004', nome: 'Atendente 2', email: 'atendente2@habbostore.com', nivel: 'user', status: 'inactive', ultimoAcesso: '22/04/2024 18:45' }
    ]
};

// Variáveis Globais
let salesChart, categoryChart, cashFlowChart;

// Inicialização do Sistema
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initCharts();
    loadTableData();
    initFilters();
    initModal();
    initSearch();
    initMenuToggle();
});

// Navegação entre Módulos
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const modules = document.querySelectorAll('.module');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active de todos
            navLinks.forEach(l => l.classList.remove('active'));
            modules.forEach(m => m.classList.remove('active'));
            
            // Adiciona active ao atual
            this.classList.add('active');
            const moduleId = this.getAttribute('data-module');
            document.getElementById(moduleId).classList.add('active');
            
            // Atualiza gráficos se for dashboard
            if (moduleId === 'dashboard') {
                updateCharts();
            }
        });
    });
}

// Inicialização dos Gráficos
function initCharts() {
    // Gráfico de Vendas (Linha)
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    salesChart = new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: ['17/04', '18/04', '19/04', '20/04', '21/04', '22/04', '23/04'],
            datasets: [{
                label: 'Vendas (R$)',
                data: [1250, 1890, 1450, 2100, 1780, 2450, 1950],
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });

    // Gráfico de Categorias (Doughnut)
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(categoryCtx, {
        type: 'doughnut',
        data: {
            labels: ['Raros', 'Mobiliário', 'Badges', 'Moedas'],
            datasets: [{
                data: [35, 25, 20, 20],
                backgroundColor: [
                    '#e74c3c',
                    '#3498db',
                    '#27ae60',
                    '#f39c12'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    // Gráfico de Fluxo de Caixa (Barra)
    const cashFlowCtx = document.getElementById('cashFlowChart').getContext('2d');
    cashFlowChart = new Chart(cashFlowCtx, {
        type: 'bar',
        data: {
            labels: ['Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr'],
            datasets: [
                {
                    label: 'Receitas',
                    data: [38000, 42000, 35000, 48000, 41000, 45230],
                    backgroundColor: '#27ae60'
                },
                {
                    label: 'Despesas',
                    data: [25000, 28000, 22000, 31000, 26000, 28450],
                    backgroundColor: '#e74c3c'
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Atualizar Gráficos
function updateCharts() {
    if (salesChart && categoryChart && cashFlowChart) {
        salesChart.update();
        categoryChart.update();
        cashFlowChart.update();
    }
}

// Carregar Dados nas Tabelas
function loadTableData() {
    loadComprasTable();
    loadVendasTable();
    loadEstoqueTable();
    loadFinanceiroTable();
    loadUsuariosTable();
}

function loadComprasTable() {
    const tbody = document.getElementById('comprasTableBody');
    tbody.innerHTML = mockData.compras.map(compra => `
        <tr>
            <td>${compra.id}</td>
            <td>${compra.fornecedor}</td>
            <td>${compra.itens}</td>
            <td>${compra.valor}</td>
            <td>${compra.data}</td>
            <td><span class="status ${compra.status}">${getStatusText(compra.status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Visualizar"><i class="fas fa-eye"></i></button>
                    <button class="action-btn" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" title="Excluir"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function loadVendasTable() {
    const tbody = document.getElementById('vendasTableBody');
    tbody.innerHTML = mockData.vendas.map(venda => `
        <tr>
            <td>${venda.id}</td>
            <td>${venda.cliente}</td>
            <td>${venda.item}</td>
            <td>${venda.quantidade}</td>
            <td>${venda.valor}</td>
            <td>${venda.data}</td>
            <td><span class="status ${venda.status}">${getStatusText(venda.status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Visualizar"><i class="fas fa-eye"></i></button>
                    <button class="action-btn" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" title="Excluir"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function loadEstoqueTable() {
    const tbody = document.getElementById('estoqueTableBody');
    tbody.innerHTML = mockData.estoque.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.nome}</td>
            <td>${getCategoriaName(item.categoria)}</td>
            <td>${item.precoCusto}</td>
            <td>${item.precoVenda}</td>
            <td class="${getStockClass(item.status)}">${item.quantidade}</td>
            <td><span class="status ${item.status === 'available' ? 'completed' : item.status === 'low' ? 'pending' : 'cancelled'}">${getStockStatusText(item.status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Visualizar"><i class="fas fa-eye"></i></button>
                    <button class="action-btn" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" title="Excluir"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function loadFinanceiroTable() {
    const tbody = document.getElementById('financeiroTableBody');
    tbody.innerHTML = mockData.financeiro.map(transacao => `
        <tr>
            <td>${transacao.id}</td>
            <td>${transacao.descricao}</td>
            <td><span class="${transacao.tipo === 'receita' ? 'text-success' : 'text-danger'}">${transacao.tipo.toUpperCase()}</span></td>
            <td class="${transacao.tipo === 'receita' ? 'text-success' : 'text-danger'}">${transacao.valor}</td>
            <td>${transacao.data}</td>
            <td>${transacao.categoria}</td>
        </tr>
    `).join('');
}

function loadUsuariosTable() {
    const tbody = document.getElementById('usuariosTableBody');
    tbody.innerHTML = mockData.usuarios.map(usuario => `
        <tr>
            <td>${usuario.id}</td>
            <td>${usuario.nome}</td>
            <td>${usuario.email}</td>
            <td>${getNivelName(usuario.nivel)}</td>
            <td><span class="status ${usuario.status}">${usuario.status === 'active' ? 'Ativo' : 'Inativo'}</span></td>
            <td>${usuario.ultimoAcesso}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Visualizar"><i class="fas fa-eye"></i></button>
                    <button class="action-btn" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" title="Excluir"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Funções Auxiliares
function getStatusText(status) {
    const statusMap = {
        'completed': 'Concluído',
        'pending': 'Pendente',
        'cancelled': 'Cancelado'
    };
    return statusMap[status] || status;
}

function getCategoriaName(categoria) {
    const categoriaMap = {
        'rare': 'Raros',
        'mobiliario': 'Mobiliário',
        'badge': 'Badges',
        'moeda': 'Moedas'
    };
    return categoriaMap[categoria] || categoria;
}

function getStockClass(status) {
    const stockMap = {
        'available': 'stock-available',
        'low': 'stock-low',
        'out': 'stock-out'
    };
    return stockMap[status] || '';
}

function getStockStatusText(status) {
    const statusMap = {
        'available': 'Disponível',
        'low': 'Baixo',
        'out': 'Esgotado'
    };
    return statusMap[status] || status;
}

function getNivelName(nivel) {
    const nivelMap = {
        'admin': 'Administrador',
        'manager': 'Gerente',
        'user': 'Usuário'
    };
    return nivelMap[nivel] || nivel;
}

// Inicialização dos Filtros
function initFilters() {
    // Filtro de Vendas
    const vendasSearch = document.getElementById('vendasSearch');
    const vendasStatusFilter = document.getElementById('vendasStatusFilter');
    const vendasDateFilter = document.getElementById('vendasDateFilter');

    if (vendasSearch) {
        vendasSearch.addEventListener('input', filterVendas);
    }
    if (vendasStatusFilter) {
        vendasStatusFilter.addEventListener('change', filterVendas);
    }
    if (vendasDateFilter) {
        vendasDateFilter.addEventListener('change', filterVendas);
    }

    // Filtro de Estoque
    const estoqueSearch = document.getElementById('estoqueSearch');
    const estoqueCategoryFilter = document.getElementById('estoqueCategoryFilter');
    const estoqueStockFilter = document.getElementById('estoqueStockFilter');

    if (estoqueSearch) {
        estoqueSearch.addEventListener('input', filterEstoque);
    }
    if (estoqueCategoryFilter) {
        estoqueCategoryFilter.addEventListener('change', filterEstoque);
    }
    if (estoqueStockFilter) {
        estoqueStockFilter.addEventListener('change', filterEstoque);
    }
}

function filterVendas() {
    const search = document.getElementById('vendasSearch').value.toLowerCase();
    const status = document.getElementById('vendasStatusFilter').value;
    const date = document.getElementById('vendasDateFilter').value;

    let filtered = mockData.vendas;

    if (search) {
        filtered = filtered.filter(v => 
            v.cliente.toLowerCase().includes(search) || 
            v.item.toLowerCase().includes(search) ||
            v.id.toLowerCase().includes(search)
        );
    }

    if (status) {
        filtered = filtered.filter(v => v.status === status);
    }

    if (date) {
        filtered = filtered.filter(v => v.data.split('/').reverse().join('-') === date);
    }

    const tbody = document.getElementById('vendasTableBody');
    tbody.innerHTML = filtered.map(venda => `
        <tr>
            <td>${venda.id}</td>
            <td>${venda.cliente}</td>
            <td>${venda.item}</td>
            <td>${venda.quantidade}</td>
            <td>${venda.valor}</td>
            <td>${venda.data}</td>
            <td><span class="status ${venda.status}">${getStatusText(venda.status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Visualizar"><i class="fas fa-eye"></i></button>
                    <button class="action-btn" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" title="Excluir"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filterEstoque() {
    const search = document.getElementById('estoqueSearch').value.toLowerCase();
    const category = document.getElementById('estoqueCategoryFilter').value;
    const stock = document.getElementById('estoqueStockFilter').value;

    let filtered = mockData.estoque;

    if (search) {
        filtered = filtered.filter(e => e.nome.toLowerCase().includes(search));
    }

    if (category) {
        filtered = filtered.filter(e => e.categoria === category);
    }

    if (stock) {
        filtered = filtered.filter(e => e.status === stock);
    }

    const tbody = document.getElementById('estoqueTableBody');
    tbody.innerHTML = filtered.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.nome}</td>
            <td>${getCategoriaName(item.categoria)}</td>
            <td>${item.precoCusto}</td>
            <td>${item.precoVenda}</td>
            <td class="${getStockClass(item.status)}">${item.quantidade}</td>
            <td><span class="status ${item.status === 'available' ? 'completed' : item.status === 'low' ? 'pending' : 'cancelled'}">${getStockStatusText(item.status)}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Visualizar"><i class="fas fa-eye"></i></button>
                    <button class="action-btn" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" title="Excluir"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Inicialização do Modal
function initModal() {
    const modal = document.getElementById('genericModal');
    const closeBtn = modal.querySelector('.modal-close');

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    // Adicionar eventos aos botões de ação
    document.addEventListener('click', (e) => {
        if (e.target.closest('.action-btn')) {
            const btn = e.target.closest('.action-btn');
            const action = btn.title;
            showModal(action, 'Detalhes da operação: ' + action);
        }
    });
}

function showModal(title, content) {
    const modal = document.getElementById('genericModal');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = `<p>${content}</p>`;
    modal.classList.add('active');
}

// Inicialização da Busca Global
function initSearch() {
    const globalSearch = document.getElementById('globalSearch');
    
    if (globalSearch) {
        globalSearch.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            
            if (searchTerm.length >= 3) {
                // Busca em todos os módulos
                const results = {
                    vendas: mockData.vendas.filter(v => 
                        v.cliente.toLowerCase().includes(searchTerm) || 
                        v.item.toLowerCase().includes(searchTerm)
                    ),
                    estoque: mockData.estoque.filter(e => 
                        e.nome.toLowerCase().includes(searchTerm)
                    ),
                    usuarios: mockData.usuarios.filter(u => 
                        u.nome.toLowerCase().includes(searchTerm) || 
                        u.email.toLowerCase().includes(searchTerm)
                    )
                };

                console.log('Resultados da busca:', results);
                // Aqui poderia mostrar um dropdown com resultados
            }
        });
    }
}

// Toggle do Menu Lateral
function initMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');

    menuToggle.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            sidebar.classList.toggle('active');
        } else {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
        }
    });
}

// Funções para Botões de Ação (CRUD Simulado)
document.addEventListener('click', function(e) {
    // Botão Nova Venda
    if (e.target.closest('button')?.textContent.includes('Nova Venda')) {
        showModal('Nova Venda', `
            <form id="novaVendaForm">
                <div class="form-group">
                    <label>Cliente</label>
                    <input type="text" placeholder="Nome do cliente">
                </div>
                <div class="form-group">
                    <label>Item</label>
                    <select>
                        <option>Selecione um item</option>
                        ${mockData.estoque.map(i => `<option>${i.nome}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Quantidade</label>
                    <input type="number" min="1" value="1">
                </div>
                <div class="form-group">
                    <label>Valor Total</label>
                    <input type="text" placeholder="R$ 0,00">
                </div>
                <button type="submit" class="btn-primary">Salvar Venda</button>
            </form>
        `);
    }

    // Botão Novo Item (Estoque)
    if (e.target.closest('button')?.textContent.includes('Novo Item')) {
        showModal('Novo Item', `
            <form id="novoItemForm">
                <div class="form-group">
                    <label>Nome do Item</label>
                    <input type="text" placeholder="Nome do item">
                </div>
                <div class="form-group">
                    <label>Categoria</label>
                    <select>
                        <option value="rare">Raros</option>
                        <option value="mobiliario">Mobiliário</option>
                        <option value="badge">Badges</option>
                        <option value="moeda">Moedas</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Preço de Custo</label>
                    <input type="text" placeholder="R$ 0,00">
                </div>
                <div class="form-group">
                    <label>Preço de Venda</label>
                    <input type="text" placeholder="R$ 0,00">
                </div>
                <div class="form-group">
                    <label>Quantidade Inicial</label>
                    <input type="number" min="0" value="0">
                </div>
                <button type="submit" class="btn-primary">Salvar Item</button>
            </form>
        `);
    }

    // Botão Nova Compra
    if (e.target.closest('button')?.textContent.includes('Nova Compra')) {
        showModal('Nova Compra', `
            <form id="novaCompraForm">
                <div class="form-group">
                    <label>Fornecedor</label>
                    <input type="text" placeholder="Nome do fornecedor">
                </div>
                <div class="form-group">
                    <label>Itens</label>
                    <input type="number" min="1" value="1">
                </div>
                <div class="form-group">
                    <label>Valor Total</label>
                    <input type="text" placeholder="R$ 0,00">
                </div>
                <button type="submit" class="btn-primary">Salvar Compra</button>
            </form>
        `);
    }

    // Botão Nova Transação
    if (e.target.closest('button')?.textContent.includes('Nova Transação')) {
        showModal('Nova Transação', `
            <form id="novaTransacaoForm">
                <div class="form-group">
                    <label>Descrição</label>
                    <input type="text" placeholder="Descrição da transação">
                </div>
                <div class="form-group">
                    <label>Tipo</label>
                    <select>
                        <option value="receita">Receita</option>
                        <option value="despesa">Despesa</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Valor</label>
                    <input type="text" placeholder="R$ 0,00">
                </div>
                <div class="form-group">
                    <label>Categoria</label>
                    <input type="text" placeholder="Categoria">
                </div>
                <button type="submit" class="btn-primary">Salvar Transação</button>
            </form>
        `);
    }

    // Botão Gerar Relatório
    if (e.target.closest('.report-card button')) {
        const reportType = e.target.closest('.report-card').querySelector('h3').textContent;
        showModal(reportType, `
            <p>Relatório sendo gerado...</p>
            <div class="mt-20">
                <button class="btn-primary"><i class="fas fa-download"></i> Baixar PDF</button>
                <button class="btn-secondary"><i class="fas fa-file-excel"></i> Baixar Excel</button>
            </div>
        `);
    }
});

// Exportar dados (simulação)
function exportData(type) {
    console.log(`Exportando dados: ${type}`);
    alert(`Dados exportados com sucesso! Formato: ${type}`);
}

// Notificações (simulação)
document.querySelector('.notifications')?.addEventListener('click', function() {
    showModal('Notificações', `
        <div style="display: flex; flex-direction: column; gap: 15px;">
            <div style="padding: 15px; background: #f8f9fa; border-radius: 5px; border-left: 4px solid #3498db;">
                <strong>Nova venda realizada!</strong>
                <p style="margin: 5px 0 0 0; font-size: 0.9rem; color: #666;">Venda #V008 - R$ 199,90</p>
            </div>
            <div style="padding: 15px; background: #f8f9fa; border-radius: 5px; border-left: 4px solid #f39c12;">
                <strong>Estoque baixo!</strong>
                <p style="margin: 5px 0 0 0; font-size: 0.9rem; color: #666;">Item "Móvel Limited" com apenas 3 unidades</p>
            </div>
            <div style="padding: 15px; background: #f8f9fa; border-radius: 5px; border-left: 4px solid #e74c3c;">
                <strong>Item esgotado!</strong>
                <p style="margin: 5px 0 0 0; font-size: 0.9rem; color: #666;">Item "Moeda Rara" está sem estoque</p>
            </div>
        </div>
    `);
});

// Perfil do Usuário (simulação)
document.querySelector('.user-profile')?.addEventListener('click', function() {
    showModal('Perfil do Usuário', `
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="https://via.placeholder.com/100" alt="User" style="border-radius: 50%; margin-bottom: 15px;">
            <h3>Admin</h3>
            <p style="color: #666;">admin@habbostore.com</p>
        </div>
        <button class="btn-primary" style="width: 100%;">Editar Perfil</button>
        <button class="btn-danger" style="width: 100%; margin-top: 10px;">Sair</button>
    `);
});

console.log('Habbo Manager - Sistema inicializado com sucesso!');
