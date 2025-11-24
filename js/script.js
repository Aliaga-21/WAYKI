const LS_PRODUCTS = "wayki_products";
const LS_CART = "wayki_cart";
const LS_ORDERS = "wayki_orders";
const LS_DELETED = "wayki_deleted_products";

/* ---------- Seed inicial ---------- */
function seedProducts(){
  const existing = JSON.parse(localStorage.getItem(LS_PRODUCTS));
  if(existing && existing.length) return;

  const base = [
    { id: crypto.randomUUID(), name:"Whisky Black Label", category:"whisky", price:120, img:"imagen/whisky.png" },
    { id: crypto.randomUUID(), name:"Pisco Quebranta", category:"pisco", price:45, img:"imagen/pisco.png" },
    { id: crypto.randomUUID(), name:"Cerveza Cusqueña", category:"cervezas", price:8, img:"imagen/cerveza.png" },
  ];

  localStorage.setItem(LS_PRODUCTS, JSON.stringify(base));
}

/* ---------- Helpers ---------- */
function getProducts(){ return JSON.parse(localStorage.getItem(LS_PRODUCTS)) || []; }
function saveProducts(list){ localStorage.setItem(LS_PRODUCTS, JSON.stringify(list)); }

function getCart(){ return JSON.parse(localStorage.getItem(LS_CART)) || []; }
function saveCart(list){ localStorage.setItem(LS_CART, JSON.stringify(list)); }

function getOrders(){ return JSON.parse(localStorage.getItem(LS_ORDERS)) || []; }
function saveOrders(list){ localStorage.setItem(LS_ORDERS, JSON.stringify(list)); }

function getDeleted(){ return JSON.parse(localStorage.getItem(LS_DELETED)) || []; }
function saveDeleted(list){ localStorage.setItem(LS_DELETED, JSON.stringify(list)); }

/* ---------- (NUEVO) Render opciones del select en contacto ---------- */
function renderProductOptions(){
  const select = document.getElementById("productSelect");
  if(!select) return;

  const products = getProducts();

  if(products.length === 0){
    select.innerHTML = `<option value="">No hay productos disponibles</option>`;
    return;
  }

  select.innerHTML = `
    <option value="">Selecciona un producto</option>
    ${products.map(p => `
      <option value="${p.name}">${p.name} (${p.category})</option>
    `).join("")}
  `;
}

/* ---------- Splash ingresar ---------- */
const btnIngresar = document.getElementById("btnIngresar");
if(btnIngresar){
  btnIngresar.addEventListener("click", ()=> window.location.href = "home.html");
}

/* ---------- Contador carrito ---------- */
function updateCartCount(){
  const countEl = document.getElementById("cartCount");
  if(!countEl) return;
  const cart = getCart();
  countEl.textContent = cart.reduce((acc, it)=> acc + it.qty, 0);
}

/* ---------- Placeholder SVG ---------- */
function placeholderSVG(){
  return `
    <svg viewBox="0 0 24 24" class="placeholder-icon" aria-hidden="true">
      <path d="M9 2h6v2l-1 2v3.5c0 .6.2 1.1.6 1.5l2.1 2.1c.8.8 1.3 1.9 1.3 3v3.8c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2V18c0-1.1.4-2.2 1.2-3l2.1-2.1c.4-.4.6-.9.6-1.5V6l-1-2V2zm2 6v3.6c0 1.1-.4 2.2-1.2 3l-2 2c-.4.4-.6.9-.6 1.4V21h10v-2.9c0-.5-.2-1-.6-1.4l-2-2c-.8-.8-1.2-1.9-1.2-3V8h-2z"/>
    </svg>
  `;
}

/* ---------- Render Productos ---------- */
function renderProductsGrid(list){
  const grid = document.getElementById("productsGrid");
  if(!grid) return;

  grid.innerHTML = list.map(p => `
    <div class="product-card">
      <div class="product-photo">
        ${p.img ? `<img src="${encodeURI(p.img)}" alt="${p.name}">` : placeholderSVG()}
      </div>

      <div class="product-name">${p.name}</div>
      <div class="product-meta">${p.category.toUpperCase()}</div>
      <div class="product-price">S/ ${Number(p.price).toFixed(2)}</div>

      <div class="product-actions">
        <button class="btn btn-primary" onclick="addToCart('${p.id}')">Añadir</button>
        <button class="btn btn-outline" onclick="removeProduct('${p.id}')">Eliminar</button>
      </div>
    </div>
  `).join("");
}

/* ---------- Admin Panel ---------- */
function setupAdminPanel(){
  const toggleBtn = document.getElementById("toggleAdmin");
  const panel = document.getElementById("adminPanel");
  const form = document.getElementById("adminForm");
  const msg = document.getElementById("adminMsg");

  if(toggleBtn && panel){
    toggleBtn.addEventListener("click", ()=> panel.classList.toggle("show"));
  }

  if(form){
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      msg.textContent = "";

      const data = new FormData(form);
      const imgUrl = (data.get("img") || "").trim().toLowerCase();

      // Validación estricta: imagen/ + .png
      const isPng = imgUrl.endsWith(".png");
      const isLocal = imgUrl.startsWith("imagen/");

      if(!isLocal || !isPng){
        msg.textContent = "La imagen debe estar en carpeta imagen/ y ser .png. Ej: imagen/whisky.png";
        return;
      }

      const newP = {
        id: crypto.randomUUID(),
        name: data.get("name").trim(),
        category: data.get("category"),
        price: parseFloat(data.get("price")),
        img: imgUrl
      };

      const products = getProducts();
      products.unshift(newP);
      saveProducts(products);

      form.reset();
      refreshCatalog();
      msg.textContent = "Producto agregado correctamente.";
    });
  }
}

function renderAdminList(){
  const adminList = document.getElementById("adminList");
  if(!adminList) return;

  const products = getProducts();
  adminList.innerHTML = products.map(p=>`
    <div class="admin-item">
      <div>
        <strong>${p.name}</strong>
        <span class="product-meta">(${p.category})</span>
      </div>
      <button class="btn btn-outline" onclick="removeProduct('${p.id}')">Eliminar</button>
    </div>
  `).join("");
}

/* ---------- Papelera / Restaurar ---------- */
function renderDeletedList(){
  const deletedList = document.getElementById("deletedList");
  if(!deletedList) return;

  const deleted = getDeleted();
  if(deleted.length === 0){
    deletedList.innerHTML = `<p class="product-meta">No hay productos eliminados.</p>`;
    return;
  }

  deletedList.innerHTML = deleted.map(p=>`
    <div class="admin-item">
      <div>
        <strong>${p.name}</strong>
        <span class="product-meta">(${p.category})</span>
      </div>
      <button class="btn btn-primary" onclick="restoreProduct('${p.id}')">Restaurar</button>
    </div>
  `).join("");
}

window.restoreProduct = function(id){
  const deleted = getDeleted();
  const prod = deleted.find(d=>d.id===id);
  if(!prod) return;

  const products = getProducts();
  products.unshift(prod);
  saveProducts(products);

  saveDeleted(deleted.filter(d=>d.id!==id));
  refreshCatalog();
};

/* ---------- Eliminar Producto (guardar en papelera) ---------- */
window.removeProduct = function(id){
  const products = getProducts();
  const prod = products.find(p=>p.id===id);
  if(!prod) return;

  const deleted = getDeleted();
  deleted.unshift(prod);
  saveDeleted(deleted);

  saveProducts(products.filter(p=>p.id !== id));
  refreshCatalog();
};

/* ---------- Filtros / Búsqueda ---------- */
function setupFilters(){
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  if(!searchInput && !categoryFilter) return;

  function apply(){
    const q = (searchInput?.value || "").toLowerCase();
    const cat = categoryFilter?.value || "all";
    let list = getProducts();

    if(cat !== "all") list = list.filter(p=>p.category === cat);
    if(q) list = list.filter(p=>p.name.toLowerCase().includes(q));

    renderProductsGrid(list);
  }

  searchInput?.addEventListener("input", apply);
  categoryFilter?.addEventListener("change", apply);
}

/* ---------- Catálogo refresh ---------- */
function refreshCatalog(){
  renderProductsGrid(getProducts());
  renderAdminList();
  renderDeletedList();
  updateCartCount();
  renderProductOptions(); // (NUEVO) actualiza select si existe
}

/* ---------- Carrito ---------- */
window.addToCart = function(id){
  const products = getProducts();
  const prod = products.find(p=>p.id === id);
  if(!prod) return;

  const cart = getCart();
  const item = cart.find(i=>i.id === id);
  if(item) item.qty++;
  else cart.push({ id, qty:1 });

  saveCart(cart);
  updateCartCount();
};

window.removeFromCart = function(id){
  saveCart(getCart().filter(i=>i.id !== id));
  renderCart();
  updateCartCount();
};

window.changeQty = function(id, delta){
  const cart = getCart();
  const it = cart.find(i=>i.id===id);
  if(!it) return;

  it.qty += delta;
  if(it.qty <= 0) saveCart(cart.filter(x=>x.id!==id));
  else saveCart(cart);

  renderCart();
  updateCartCount();
};

function renderCart(){
  const listEl = document.getElementById("cartList");
  const totalEl = document.getElementById("cartTotal");
  if(!listEl || !totalEl) return;

  const products = getProducts();
  const cart = getCart();

  if(cart.length === 0){
    listEl.innerHTML = `<p class="product-meta">Tu carrito está vacío.</p>`;
    totalEl.textContent = "S/ 0.00";
    return;
  }

  let total = 0;

  listEl.innerHTML = cart.map(c=>{
    const p = products.find(x=>x.id===c.id);
    const sub = p ? p.price * c.qty : 0;
    total += sub;

    return `
      <div class="cart-item">
        <div class="cart-left">
          <div class="cart-thumb">
            ${p?.img ? `<img src="${encodeURI(p.img)}">` : placeholderSVG()}
          </div>
          <div>
            <div class="product-name">${p?.name || "Producto retirado"}</div>
            <div class="product-meta">S/ ${(p?.price||0).toFixed(2)} c/u</div>
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:6px;">
          <button class="btn btn-outline" onclick="changeQty('${c.id}',-1)">-</button>
          <strong>${c.qty}</strong>
          <button class="btn btn-outline" onclick="changeQty('${c.id}',1)">+</button>
          <button class="btn btn-outline" onclick="removeFromCart('${c.id}')">Eliminar</button>
        </div>
      </div>
    `;
  }).join("");

  totalEl.textContent = `S/ ${total.toFixed(2)}`;
}

/* ---------- Finalizar compra + historial ---------- */
const checkoutBtn = document.getElementById("checkoutBtn");
if(checkoutBtn){
  checkoutBtn.addEventListener("click", ()=>{
    const cart = getCart();
    const products = getProducts();

    if(cart.length === 0){
      alert("Tu carrito está vacío.");
      return;
    }

    const orderItems = cart.map(c=>{
      const p = products.find(x=>x.id===c.id);
      return {
        id: c.id,
        name: p ? p.name : "Producto retirado",
        price: p ? p.price : 0,
        qty: c.qty
      };
    });

    const total = orderItems.reduce((acc, it)=> acc + it.price*it.qty, 0);

    const order = {
      date: new Date().toLocaleString(),
      items: orderItems,
      total
    };

    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);

    saveCart([]);
    renderCart();
    updateCartCount();
    renderOrders();

    alert("Pedido finalizado y guardado en historial.");
  });
}

/* ---------- Render historial ---------- */
function renderOrders(){
  const ordersEl = document.getElementById("ordersList");
  if(!ordersEl) return;

  const orders = getOrders();
  if(orders.length === 0){
    ordersEl.innerHTML = `<p class="product-meta">Aún no tienes pedidos.</p>`;
    return;
  }

  ordersEl.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-head">
        <div class="order-date">${o.date}</div>
        <div class="order-total">Total: S/ ${o.total.toFixed(2)}</div>
      </div>
      <div class="order-items">
        ${o.items.map(it => `
          <div class="order-item">
            <div>${it.name} <span>x${it.qty}</span></div>
            <div>S/ ${(it.price * it.qty).toFixed(2)}</div>
          </div>
        `).join("")}
      </div>
    </div>
  `).join("");
}

/* ---------- Destacados Home ---------- */
function renderFeatured(){
  const grid = document.getElementById("featuredGrid");
  if(!grid) return;

  const list = getProducts().slice(0,4);
  grid.innerHTML = list.map(p=>`
    <div class="product-card">
      <div class="product-photo">
        ${p.img ? `<img src="${encodeURI(p.img)}">` : placeholderSVG()}
      </div>
      <div class="product-name">${p.name}</div>
      <div class="product-price">S/ ${p.price.toFixed(2)}</div>
      <div class="product-actions">
        <button class="btn btn-primary" onclick="addToCart('${p.id}')">Añadir</button>
        <a class="btn btn-outline" href="products.html">Ver más</a>
      </div>
    </div>
  `).join("");
}

/* ---------- (NUEVO) Contacto por WhatsApp con select ---------- */
function setupContactForm(){
  const form = document.getElementById("contactForm");
  const msg = document.getElementById("contactMsg");
  if(!form) return;

  const phoneNumber = "51983011813"; // tu número

  renderProductOptions();

  window.addEventListener("storage", (e)=>{
    if(e.key === LS_PRODUCTS){
      renderProductOptions();
    }
  });

  form.addEventListener("submit", (e)=>{
    e.preventDefault();

    const data = new FormData(form);
    const name = (data.get("name") || "").trim();
    const product = (data.get("product") || "").trim();
    const message = (data.get("message") || "").trim();

    if(!name || !product || !message){
      msg.textContent = "Completa todos los campos.";
      return;
    }

    const text =
      `Hola WAYKI, soy ${name}.
Producto: ${product}.
Mensaje: ${message}`;

    const waUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank");

    msg.textContent = "Abriendo WhatsApp...";
    form.reset();
  });
}

/* ---------- INIT ---------- */
seedProducts();
updateCartCount();
setupAdminPanel();
setupFilters();
refreshCatalog();
renderFeatured();
renderCart();
setupContactForm();
renderOrders();
