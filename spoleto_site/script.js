// Interações da página Spoleto — projeto demonstrativo.
const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const cart = [];
const cartPanel = document.getElementById('cart-panel');
const cartOverlay = document.getElementById('cart-overlay');
const cartItems = document.getElementById('cart-items');

function addItem(name, price, details='') {
  cart.push({name, price:Number(price), details});
  renderCart();
  openCart();
}
function renderCart() {
  document.getElementById('cart-count').textContent = cart.length;
  document.getElementById('cart-total').textContent = money(cart.reduce((sum,item)=>sum+item.price,0));
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Seu carrinho está vazio.</p>';
    return;
  }
  cartItems.innerHTML = cart.map((item,index)=>`
    <div class="cart-row">
      <div><b>${escapeHTML(item.name)}</b><small>${escapeHTML(item.details || 'Item do cardápio')}</small><strong>${money(item.price)}</strong></div>
      <button data-remove="${index}" aria-label="Remover ${escapeHTML(item.name)}">Remover ×</button>
    </div>`).join('');
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char]));
}
function openCart(){cartPanel.classList.add('open');cartPanel.setAttribute('aria-hidden','false');cartOverlay.classList.add('show')}
function closeCart(){cartPanel.classList.remove('open');cartPanel.setAttribute('aria-hidden','true');cartOverlay.classList.remove('show')}
document.getElementById('cart-open').addEventListener('click',openCart);
document.getElementById('cart-close').addEventListener('click',closeCart);
cartOverlay.addEventListener('click',closeCart);
cartItems.addEventListener('click',event=>{
  const button=event.target.closest('[data-remove]');
  if(button){cart.splice(Number(button.dataset.remove),1);renderCart()}
});
document.querySelectorAll('.add-btn').forEach(button=>button.addEventListener('click',()=>{
  addItem(button.dataset.name,button.dataset.price,'Item ilustrativo do cardápio');
}));

// Filtros do cardápio
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));
  button.classList.add('active');
  const filter=button.dataset.filter;
  document.querySelectorAll('.dish-card').forEach(card=>{
    card.classList.toggle('hidden',filter!=='todos'&&!card.dataset.category.split(' ').includes(filter));
  });
}));

// Montador de prato e cálculo estimado
const pasta=document.getElementById('pasta');
const sauce=document.getElementById('sauce');
const protein=document.getElementById('protein');
const extras=[...document.querySelectorAll('.checks input')];
const totalDisplay=document.getElementById('build-total');
function buildPrice(){
  return Number(pasta.value)+Number(sauce.value)+Number(protein.value)+extras.filter(input=>input.checked).reduce((sum,input)=>sum+Number(input.value),0);
}
function updateBuild(){totalDisplay.textContent=money(buildPrice())}
[pasta,sauce,protein,...extras].forEach(input=>input.addEventListener('change',updateBuild));
document.getElementById('add-custom').addEventListener('click',()=>{
  const feedback=document.getElementById('builder-feedback');
  if(Number(pasta.value)===0){feedback.textContent='Escolha uma massa para montar seu prato.';pasta.focus();return}
  const sauceName=sauce.options[sauce.selectedIndex].text;
  const proteinName=protein.options[protein.selectedIndex].text;
  const extraNames=extras.filter(input=>input.checked).map(input=>input.dataset.extra);
  const details=[sauceName,proteinName,...extraNames].filter(Boolean).join(' • ');
  addItem(pasta.options[pasta.selectedIndex].text.split(' — ')[0],buildPrice(),details);
  feedback.textContent='Prato adicionado ao seu pedido demonstrativo!';
});

// Menu mobile
const menuToggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuToggle.addEventListener('click',()=>{
  const isOpen=nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded',String(isOpen));
  menuToggle.textContent=isOpen?'×':'☰';
});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.textContent='☰';
}));

document.getElementById('finish-order').addEventListener('click',()=>{
  alert('Esta é uma demonstração: nenhum pedido real foi enviado. Consulte a unidade para informações e pedidos.');
});
document.getElementById('year').textContent=new Date().getFullYear();

// Animação discreta de entrada conforme as seções aparecem
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}
    });
  },{threshold:.12});
  document.querySelectorAll('.dish-card,.intro-copy,.review-grid blockquote,.visit-copy').forEach(element=>{
    element.classList.add('reveal');observer.observe(element);
  });
}