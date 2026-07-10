document.addEventListener('DOMContentLoaded', () => {
    // Header Scroll Effect
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Intersection Observer for Scroll Animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-up');
    animatedElements.forEach(el => observer.observe(el));
});

// --- LÓGICA DO CARRINHO DE COMPRAS ---

let carrinho = [];

function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
}

function adicionarItem(nome, preco, detalhes = '') {
    carrinho.push({ nome, preco, detalhes });
    atualizarCarrinhoUI();
    
    // Pequena animação no botão
    const btnCart = document.getElementById('cart-btn');
    btnCart.style.transform = 'scale(1.2)';
    setTimeout(() => btnCart.style.transform = 'scale(1)', 200);
}

function removerItem(index) {
    carrinho.splice(index, 1);
    atualizarCarrinhoUI();
}

function atualizarCarrinhoUI() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total-price');
    const countEl = document.getElementById('cart-count');
    const headerCountEl = document.getElementById('header-cart-count');
    
    container.innerHTML = '';
    let total = 0;

    if (carrinho.length === 0) {
        container.innerHTML = '<p class="empty-cart">Seu carrinho está vazio.</p>';
    } else {
        carrinho.forEach((item, index) => {
            total += item.preco;
            
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item fade-up visible';
            itemEl.innerHTML = `
                <div class="item-details">
                    <h4>${item.nome}</h4>
                    ${item.detalhes ? `<p>${item.detalhes}</p>` : ''}
                    <span class="item-price">R$ ${item.preco.toFixed(2).replace('.', ',')}</span>
                </div>
                <button class="remove-item" onclick="removerItem(${index})">✖</button>
            `;
            container.appendChild(itemEl);
        });
    }

    totalEl.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
    countEl.innerText = carrinho.length;
    headerCountEl.innerText = carrinho.length;
}

// --- LÓGICA DO MONTE SEU COPO ---

function limiteAcompanhamentos(checkbox) {
    const selecionados = document.querySelectorAll('input[name="adicional"]:checked');
    if (selecionados.length > 5) {
        checkbox.checked = false;
        alert("Você pode escolher no máximo 5 acompanhamentos grátis!");
    }
}

function atualizarPrecoCopo() {
    const tamanhoEl = document.querySelector('input[name="tamanho"]:checked');
    let preco = 0;
    
    if(tamanhoEl && tamanhoEl.dataset.preco) {
        preco += parseFloat(tamanhoEl.dataset.preco);
    }
    
    const adicionaisPagos = document.querySelectorAll('input[name="adicional_pago"]:checked');
    adicionaisPagos.forEach(el => {
        if(el.dataset.preco) preco += parseFloat(el.dataset.preco);
    });
    
    const btnPrice = document.getElementById('preco-copo-btn');
    btnPrice.innerText = `- R$ ${preco.toFixed(2).replace('.', ',')}`;
    return preco;
}

function adicionarCopoAoCarrinho() {
    const tamanhoEl = document.querySelector('input[name="tamanho"]:checked');
    if(!tamanhoEl) {
        alert("Por favor, selecione o tamanho do açaí.");
        return;
    }
    
    const tamanho = tamanhoEl.value;
    const recheio = document.querySelector('input[name="recheio"]:checked').value;
    const talher = document.querySelector('input[name="talher"]:checked').value;
    
    const adicionais = Array.from(document.querySelectorAll('input[name="adicional"]:checked')).map(el => el.value);
    const adicionaisPagos = Array.from(document.querySelectorAll('input[name="adicional_pago"]:checked')).map(el => el.value);
    const obs = document.getElementById('observacao').value;
    
    const precoTotal = atualizarPrecoCopo();
    
    let detalhes = `${tamanho} | ${recheio} | ${talher}`;
    if(adicionais.length > 0) detalhes += `<br>Grátis: ${adicionais.join(', ')}`;
    if(adicionaisPagos.length > 0) detalhes += `<br>Extras: ${adicionaisPagos.join(', ')}`;
    if(obs) detalhes += `<br>Obs: ${obs}`;

    adicionarItem('Copo Montado (Premium)', precoTotal, detalhes);
    
    // Reset form after adding
    document.getElementById('monte-copo-form').reset();
    atualizarPrecoCopo(); // resets the button price
    alert("Copo adicionado ao carrinho!");
}

// --- CHECKOUT ---

function openCheckout() {
    if (carrinho.length === 0) {
        alert("Adicione itens ao carrinho primeiro!");
        return;
    }
    toggleCart(); // fecha o sidebar
    document.getElementById('checkout-modal').classList.add('show');
}

function closeCheckout() {
    document.getElementById('checkout-modal').classList.remove('show');
}

function toggleAddress(isDelivery) {
    const group = document.getElementById('endereco-group');
    if(isDelivery) {
        group.style.display = 'block';
    } else {
        group.style.display = 'none';
    }
}

function finalizarPedido() {
    const nome = document.getElementById('cliente-nome').value;
    const tipoEntrega = document.querySelector('input[name="tipo_entrega"]:checked').value;
    const endereco = document.getElementById('cliente-endereco').value;
    const pagamento = document.getElementById('cliente-pagamento').value;

    if(!nome) {
        alert("Por favor, digite seu nome.");
        return;
    }

    if(tipoEntrega === 'Delivery' && !endereco) {
        alert("Por favor, digite o endereço de entrega.");
        return;
    }

    let mensagem = `*NOVO PEDIDO - SITE*\n\n`;
    mensagem += `*Cliente:* ${nome}\n`;
    mensagem += `*Tipo:* ${tipoEntrega}\n`;
    if(tipoEntrega === 'Delivery') {
        mensagem += `*Endereço:* ${endereco}\n`;
    }
    mensagem += `*Pagamento:* ${pagamento}\n\n`;
    mensagem += `*ITENS DO PEDIDO:*\n`;

    let total = 0;
    carrinho.forEach((item, i) => {
        total += item.preco;
        mensagem += `\n${i+1}. *${item.nome}* - R$ ${item.preco.toFixed(2).replace('.', ',')}`;
        if(item.detalhes) {
            // Remove as tags <br> para formatação do whatsapp
            const detalhesTexto = item.detalhes.replace(/<br>/g, '\n   ↳ ');
            mensagem += `\n   ↳ ${detalhesTexto}`;
        }
    });

    mensagem += `\n\n*TOTAL: R$ ${total.toFixed(2).replace('.', ',')}*`;

    const whatsappNumero = "5516997835892"; 
    const url = `https://wa.me/${whatsappNumero}?text=${encodeURIComponent(mensagem)}`;
    
    // Limpar o carrinho e fechar
    carrinho = [];
    atualizarCarrinhoUI();
    closeCheckout();
    
    window.open(url, '_blank');
}
