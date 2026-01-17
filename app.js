// ======== SISTEMA LOCAL ========
const Storage = {
  salvar(chave, dados) {
    localStorage.setItem(chave, JSON.stringify(dados));
  },
  carregar(chave, padrao = []) {
    const dado = localStorage.getItem(chave);
    return dado ? JSON.parse(dado) : padrao;
  }
};

// ======== PRODUTOS BASE ========
const Produtos = {
  lista: [
    { id: "c330", nome: "Copo 330ml", custo: 11.74, frete: 4.00, margem: 0.40 },
    { id: "c400", nome: "Copo 400ml", custo: 13.39, frete: 4.00, margem: 0.40 },
    { id: "g500", nome: "Garrafa 500ml", custo: 17.02, frete: 4.00, margem: 0.40 }
  ],

  calcularPreco(p) {
    const custoTotal = p.custo + p.frete;
    return (custoTotal / (1 - p.margem));
  }
};

// ======== ADICIONAIS ========
const Adicionais = {
  lista: [
    { id: "banana", nome: "Banana", preco: 2.00 },
    { id: "morango", nome: "Morango", preco: 3.00 },
    { id: "ninho", nome: "Leite Ninho", preco: 2.00 },
    { id: "condensado", nome: "Leite Condensado", preco: 2.00 },
    { id: "granola", nome: "Granola", preco: 1.50 },
    { id: "ovomaltine", nome: "Ovomaltine", preco: 2.50 },
    { id: "nutella", nome: "Nutella / Creme de Avelã", preco: 3.50 },
    { id: "bis", nome: "Bis", preco: 2.00 },
    { id: "kitkat", nome: "KitKat", preco: 2.50 }
  ]
};

// ======== PEDIDOS ========
const Pedidos = {
  lista: Storage.carregar("pedidos"),

  novo(cliente, endereco, produtoId, adicionaisSelecionados) {
    const produto = Produtos.lista.find(p => p.id === produtoId);
    const base = Produtos.calcularPreco(produto);

    let somaAdicionais = 0;
    adicionaisSelecionados.forEach(id => {
      const a = Adicionais.lista.find(x => x.id === id);
      somaAdicionais += a.preco;
    });

    const total = (base + somaAdicionais).toFixed(2);

    const pedido = {
      id: Date.now(),
      cliente,
      endereco,
      produto: produto.nome,
      adicionais: adicionaisSelecionados,
      total,
      status: "pendente",
      data: new Date().toLocaleString()
    };

    Pedidos.lista.push(pedido);
    Storage.salvar("pedidos", Pedidos.lista);
  }
};

// ======== INTERFACE ========
const UI = {

  novoPedido() {
    conteudo.innerHTML = `
      <div class="card">
        <h2>Novo Pedido</h2>

        <input id="cliente" placeholder="Nome do cliente">
        <input id="endereco" placeholder="Endereço">

        <select id="produto">
          ${Produtos.lista.map(p => `<option value="${p.id}">${p.nome}</option>`).join("")}
        </select>

        <h3>Adicionais:</h3>
        <div class="adicionais-grid">
          ${Adicionais.lista.map(a => `
            <div class="add-card" data-id="${a.id}" onclick="UI.toggleAdicional(this)">
              <span class="add-nome">${a.nome}</span>
              <span class="add-preco">R$ ${a.preco.toFixed(2)}</span>
            </div>
          `).join("")}
        </div>

        <button onclick="UI.salvarPedido()">Confirmar Pedido</button>
      </div>
    `;
  },

  toggleAdicional(card) {
    card.classList.toggle("selecionado");
  },

  salvarPedido() {
    const cliente = document.getElementById("cliente").value;
    const endereco = document.getElementById("endereco").value;
    const produto = document.getElementById("produto").value;

    const adicionaisSelecionados = [...document.querySelectorAll(".add-card.selecionado")]
      .map(el => el.getAttribute("data-id"));

    if (!cliente || !endereco) {
      alert("Preencha nome e endereço!");
      return;
    }

    Pedidos.novo(cliente, endereco, produto, adicionaisSelecionados);
    UI.listarPedidos();
  },

  listarPedidos() {
    let html = `<h2>Pedidos</h2>`;

    if (Pedidos.lista.length === 0) {
      html += `<p style="opacity:0.7;">Nenhum pedido ainda</p>`;
    }

    Pedidos.lista.forEach(p => {
      html += `
        <div class="card pedido">
          <strong>${p.cliente}</strong><br>
          Produto: ${p.produto}<br>
          Adicionais: ${
            p.adicionais.length > 0 
            ? p.adicionais.map(a => `<span class="adicionais-tag">${Adicionais.lista.find(x=>x.id===a).nome}</span>`).join(" ")
            : "Nenhum"
          }<br>
          Total: <strong>R$ ${p.total}</strong><br>
          Endereço: ${p.endereco}<br>
          <span class="status">${p.status}</span><br>
          <small>${p.data}</small>
        </div>
      `;
    });

    conteudo.innerHTML = html;
  },

  listarProdutos() {
    let html = `<h2>Produtos</h2>`;
    Produtos.lista.forEach(p => {
      html += `
        <div class="card">
          <strong>${p.nome}</strong><br>
          Preço base: R$ ${Produtos.calcularPreco(p).toFixed(2)}
        </div>
      `;
    });
    conteudo.innerHTML = html;
  },

  configuracoes() {
    conteudo.innerHTML = `<h2>Configurações (em construção)</h2>`;
  }
};

// ======== START ========
window.onload = () => UI.listarPedidos();
