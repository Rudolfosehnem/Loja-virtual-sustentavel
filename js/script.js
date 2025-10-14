/* =========================
   Eco Energy — script.js
   E-commerce simulado usando LocalStorage
   ========================= */

/* ---------- Dados de produtos (fácil de editar) ---------- */
const PRODUCTS = [
  {
    id: 'p-kinetic-01',
    title: 'Carregador Cinético',
    price: 149.90,
    img: 'img/carregador.cinetico.png',
    desc: 'Converte movimento em energia. Compacto e sustentável.'
  },
  {
    id: 'p-candle-01',
    title: 'Vela Aromática (Cera vegetal)',
    price: 39.90,
    img: 'img/vela.aromatica.png',
    desc: 'Feita com essências naturais e embalagem reciclável.'
  },
  {
    id: 'p-notebook-01',
    title: 'Caderno Reciclado',
    price: 24.50,
    img: 'img/caderno.png',
    desc: 'Papel 100% reciclado, capa impressa com tinta vegetal.'
  },
  {
    id: 'p-ecobag-01',
    title: 'Ecobag Estampada',
    price: 29.90,
    img: 'img/bolsa-ecologica.jpg',
    desc: 'Algodão orgânico, resistente e dobrável.'
  },
  {
    id: 'p-copo-01',
    title: 'Copo Reutilizável de Bambu',
    price: 34.90,
    img: 'img/copo.png',
    desc: 'Feito com fibras naturais de bambu. Leve, durável e ecológico.'
  },
  {
    id: 'p-kit-horta-01',
    title: 'Mini Horta Sustentável',
    price: 59.90,
    img: 'img/horta.png',
    desc: 'Cultive temperos em casa com materiais biodegradáveis.'
  },
  {
    id: 'p-garrafa-01',
    title: 'Garrafa Térmica Inox Eco',
    price: 89.90,
    img: 'img/garrafa.jfif',
    desc: 'Mantém a bebida fria ou quente por horas, livre de plástico.'
  },
  {
    id: 'p-sabonete-01',
    title: 'Sabonete Natural Vegano',
    price: 19.90,
    img: 'img/sabonete.jfif',
    desc: 'Produzido artesanalmente com óleos vegetais e essências naturais.'
  }
];

/* ---------- Utilitários ---------- */
const $ = selector => document.querySelector(selector);
const formatMoney = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});

/* ---------- Estado do carrinho (persistido) ---------- */
const CART_KEY = 'ecoenergy_cart_v1';
let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');

function saveCart(){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
  renderMiniCart();
}

/* ---------- Renderiza produtos na página ---------- */
function renderProducts(){
  const grid = $('#productsGrid');
  grid.innerHTML = '';
  PRODUCTS.forEach(p=>{
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-image"><img src="${p.img}" alt="${p.title}" loading="lazy"></div>
      <div class="product-info">
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="product-meta">
          <div class="price">${formatMoney(p.price)}</div>
          <div>
            <button class="primary-btn add-to-cart" data-id="${p.id}">Adicionar</button>
          </div>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  // liga eventos de adicionar ao carrinho
  document.querySelectorAll('.add-to-cart').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const id = e.currentTarget.dataset.id;
      addToCart(id, 1);
      showToast('Produto adicionado ao carrinho');
    });
  });
}

/* ---------- Funções do carrinho ---------- */
function findProduct(id){ return PRODUCTS.find(p => p.id === id); }

function addToCart(id, qty = 1){
  const idx = cart.findIndex(i => i.id === id);
  if(idx > -1){
    cart[idx].quantity += qty;
  } else {
    const prod = findProduct(id);
    cart.push({ id, quantity: qty, title: prod.title, price: prod.price, img: prod.img });
  }
  saveCart();
}

function removeFromCart(id){
  cart = cart.filter(i => i.id !== id);
  saveCart();
}

function updateQty(id, qty){
  const item = cart.find(i => i.id === id);
  if(!item) return;
  item.quantity = Math.max(0, Math.floor(qty));
  if(item.quantity === 0) removeFromCart(id);
  saveCart();
}

function cartTotals(){
  const subtotal = cart.reduce((s,i)=> s + i.price * i.quantity, 0);
  const shipping = subtotal > 0 ? 12.90 : 0; // regra simples
  const total = subtotal + shipping;
  return { subtotal, shipping, total };
}

/* ---------- Render carrinho (painel) e mini-cart ---------- */
function renderCartPanel(){
  const container = $('#cartItems');
  container.innerHTML = '';

  if(cart.length === 0){
    container.innerHTML = `<p class="small-note">Seu carrinho está vazio.</p>`;
    $('#cartSubtotal').textContent = formatMoney(0);
    $('#cartShipping').textContent = formatMoney(0);
    $('#cartTotal').textContent = formatMoney(0);
    return;
  }

  cart.forEach(item=>{
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <img src="${item.img}" alt="${item.title}" loading="lazy">
      <div class="meta">
        <div style="font-weight:700">${item.title}</div>
        <div style="color:var(--muted)">${formatMoney(item.price)}</div>
      </div>
      <div>
        <div class="qty-controls">
          <button class="secondary-btn qty-minus" data-id="${item.id}">−</button>
          <span style="min-width:28px;text-align:center;display:inline-block">${item.quantity}</span>
          <button class="secondary-btn qty-plus" data-id="${item.id}">+</button>
        </div>
        <div style="margin-top:6px;text-align:right">${formatMoney(item.price * item.quantity)}</div>
        <div style="margin-top:6px;text-align:right"><button class="secondary-btn remove-item" data-id="${item.id}">Remover</button></div>
      </div>
    `;
    container.appendChild(el);
  });

  // Totais
  const {subtotal, shipping, total} = cartTotals();
  $('#cartSubtotal').textContent = formatMoney(subtotal);
  $('#cartShipping').textContent = formatMoney(shipping);
  $('#cartTotal').textContent = formatMoney(total);

  // events
  container.querySelectorAll('.qty-plus').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.currentTarget.dataset.id;
      const it = cart.find(x=>x.id===id);
      updateQty(id, it.quantity + 1);
      renderCartPanel(); // re-render
    });
  });
  container.querySelectorAll('.qty-minus').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.currentTarget.dataset.id;
      const it = cart.find(x=>x.id===id);
      updateQty(id, it.quantity - 1);
      renderCartPanel();
    });
  });
  container.querySelectorAll('.remove-item').forEach(b=>{
    b.addEventListener('click', e=>{
      removeFromCart(e.currentTarget.dataset.id);
      renderCartPanel();
    });
  });
}

function renderMiniCart(){
  const mini = $('#miniCart');
  mini.innerHTML = '';
  if(cart.length === 0){
    mini.innerHTML = '<p class="small-note">Carrinho vazio.</p>';
    return;
  }
  cart.slice(0,3).forEach(i=>{
    const div = document.createElement('div');
    div.style.display = 'flex'; div.style.justifyContent='space-between'; div.style.marginBottom='8px';
    div.innerHTML = `<div>${i.title} x ${i.quantity}</div><div>${formatMoney(i.price * i.quantity)}</div>`;
    mini.appendChild(div);
  });
  if(cart.length > 3){
    const more = document.createElement('div');
    more.className = 'small-note';
    more.textContent = `+ ${cart.length - 3} itens adicionais...`;
    mini.appendChild(more);
  }
  const totals = cartTotals();
  const totalLine = document.createElement('div');
  totalLine.style.marginTop = '10px';
  totalLine.style.fontWeight = '700';
  totalLine.textContent = `Total: ${formatMoney(totals.total)}`;
  mini.appendChild(totalLine);
}

/* ---------- UI: Toast simples ---------- */
let toastTimeout;
function showToast(txt){
  const existing = document.getElementById('siteToast');
  if(existing) existing.remove();
  const t = document.createElement('div');
  t.id = 'siteToast';
  t.style.position = 'fixed';
  t.style.right = '20px';
  t.style.bottom = '20px';
  t.style.background = 'rgba(0,0,0,0.8)';
  t.style.color = '#fff';
  t.style.padding = '10px 14px';
  t.style.borderRadius = '10px';
  t.style.zIndex = 2000;
  t.textContent = txt;
  document.body.appendChild(t);
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(()=> t.remove(), 2500);
}

/* ---------- Controles de abrir/fechar carrinho ---------- */
const cartBtn = document.getElementById('cartBtn');
const cartPanel = document.getElementById('cartPanel');
const overlay = document.getElementById('overlay');
const closeCartBtn = document.getElementById('closeCart');
const goToCartBtn = document.getElementById('goToCart');
const clearCartBtn = document.getElementById('clearCart');
const checkoutBtn = document.getElementById('checkoutBtn');

function openCart(){
  cartPanel.classList.add('open');
  overlay.hidden = false;
  overlay.style.display = 'block';
  cartPanel.setAttribute('aria-hidden', 'false');
  renderCartPanel();
}
function closeCart(){
  cartPanel.classList.remove('open');
  overlay.hidden = true;
  overlay.style.display = 'none';
  cartPanel.setAttribute('aria-hidden', 'true');
}

cartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
goToCartBtn.addEventListener('click', openCart);

clearCartBtn.addEventListener('click', ()=>{
  cart = [];
  saveCart();
  renderCartPanel();
});

/* ---------- Checkout simulado ---------- */
checkoutBtn.addEventListener('click', ()=>{
  if(cart.length === 0){
    showToast('Seu carrinho está vazio.');
    return;
  }

  // formulário simples por prompt (simulação)
  const nome = prompt('Nome para o pedido:');
  if(!nome) return showToast('Pagamento cancelado.');
  const endereco = prompt('Endereço de entrega:');
  if(!endereco) return showToast('Pagamento cancelado.');

  // simula processamento
  showToast('Processando pagamento...');
  setTimeout(()=>{
    const orderId = 'ORD' + Math.floor(Math.random()*900000 + 100000);
    const totals = cartTotals();
    $('#orderMsg').textContent = `Pedido ${orderId} confirmado! Total ${formatMoney(totals.total)}. Obrigado, ${nome}.`;
    cart = []; saveCart(); renderCartPanel();
  }, 1100);
});

/* ---------- Atualiza contador do carrinho ---------- */
function updateCartCount(){
  const count = cart.reduce((s,i)=> s + i.quantity, 0);
  $('#cartCount').textContent = count;
}

/* ---------- Formulário de contato (simples) ---------- */
$('#contactForm').addEventListener('submit', e=>{
  e.preventDefault();
  const nome = $('#nome').value.trim();
  const email = $('#email').value.trim();
  const msg = $('#mensagem').value.trim();
  if(!nome || !email || !msg){ $('#contactMsg').textContent = 'Preencha todos os campos.'; return; }
  $('#contactMsg').textContent = 'Mensagem enviada. Obrigado!';
  $('#contactForm').reset();
  setTimeout(()=> $('#contactMsg').textContent = '', 3500);
});

/* ---------- Banner rotativo com indicadores ---------- */
(function bannerInit(){
  const track = document.getElementById('bannerTrack');
  const items = track.querySelectorAll('.banner-item');
  const dots = document.getElementById('bannerDots');
  let idx = 0;
  // criar indicadores
  items.forEach((_, i)=>{
    const d = document.createElement('button');
    d.className = 'banner-dot';
    d.setAttribute('aria-label', `Slide ${i+1}`);
    d.addEventListener('click', ()=> {
      idx = i; move();
    });
    dots.appendChild(d);
  });

  function move(){
    track.style.transform = `translateX(-${idx * 100}%)`;
    Array.from(dots.children).forEach((dot, i)=> dot.classList.toggle('active', i === idx));
  }
  move();
  setInterval(()=>{ idx = (idx + 1) % items.length; move(); }, 4500);
})();

/* ---------- Fade-in com IntersectionObserver ---------- */
const sections = document.querySelectorAll('.section');
const observer = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting) e.target.classList.add('active');
  });
},{threshold:0.18});
sections.forEach(s=>observer.observe(s));

/* ---------- Blog / FAQ toggle (com transição) ---------- */
document.querySelectorAll('.blog-item, .faq-item').forEach(item=>{
  const h = item.querySelector('h3');
  h.addEventListener('click', ()=> item.classList.toggle('active'));
});

/* ---------- Back-to-top ---------- */
const topBtn = document.getElementById('topBtn');
window.addEventListener('scroll', ()=>{
  if(window.pageYOffset > 220) topBtn.style.display = 'block';
  else topBtn.style.display = 'none';
});
topBtn.addEventListener('click', ()=> window.scrollTo({top:0,behavior:'smooth'}));

/* ---------- Init (render e listeners) ---------- */
renderProducts();
renderMiniCart();
renderCartPanel();
updateCartCount();

/* ---------- Resize: recalcular se necessário (ex.: slider) ---------- */
window.addEventListener('resize', ()=>{
  // futuro: recalcular tamanhos de sliders se adicionados
});
