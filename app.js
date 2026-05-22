const fallbackProducts = [
  {
    id: 1,
    title: "Urban Utility Jacket",
    price: 56.99,
    category: "men's clothing",
    image: "",
    rating: { rate: 4.8, count: 128 }
  },
  {
    id: 2,
    title: "Minimal Leather Backpack",
    price: 84.5,
    category: "accessories",
    image: "",
    rating: { rate: 4.6, count: 91 }
  },
  {
    id: 3,
    title: "Wireless Desk Headphones",
    price: 119.99,
    category: "electronics",
    image: "",
    rating: { rate: 4.7, count: 204 }
  },
  {
    id: 4,
    title: "Classic Gold Hoops",
    price: 38.75,
    category: "jewelery",
    image: "",
    rating: { rate: 4.5, count: 77 }
  },
  {
    id: 5,
    title: "Everyday Knit Pullover",
    price: 42.0,
    category: "women's clothing",
    image: "",
    rating: { rate: 4.4, count: 162 }
  },
  {
    id: 6,
    title: "Compact Travel Charger",
    price: 24.99,
    category: "electronics",
    image: "",
    rating: { rate: 4.3, count: 330 }
  },
  {
    id: 7,
    title: "Tailored Weekend Shirt",
    price: 31.45,
    category: "men's clothing",
    image: "",
    rating: { rate: 4.1, count: 63 }
  },
  {
    id: 8,
    title: "Pearl Accent Necklace",
    price: 62.35,
    category: "jewelery",
    image: "",
    rating: { rate: 4.9, count: 56 }
  }
];

const state = {
  products: [],
  activeCategory: "all",
  query: "",
  sort: "featured",
  maxPrice: 999,
  cart: JSON.parse(localStorage.getItem("shopcart.cart") || "{}")
};

const productGrid = document.querySelector("#productGrid");
const categoryStrip = document.querySelector("#categoryStrip");
const resultCount = document.querySelector("#resultCount");
const resultTitle = document.querySelector("#resultTitle");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const priceRange = document.querySelector("#priceRange");
const priceOutput = document.querySelector("#priceOutput");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartSubtotal = document.querySelector("#cartSubtotal");
const checkoutButton = document.querySelector("#checkoutButton");
const emptyState = document.querySelector("#emptyState");
const toast = document.querySelector("#toast");

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function productImage(product) {
  if (product.image) {
    return product.image;
  }

  const initials = product.title
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="340" viewBox="0 0 420 340">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop stop-color="#0f766e"/>
          <stop offset=".58" stop-color="#f59e0b"/>
          <stop offset="1" stop-color="#be123c"/>
        </linearGradient>
      </defs>
      <rect width="420" height="340" rx="24" fill="#f8fafc"/>
      <path d="M66 266c54 44 191 55 256-3 73-65 44-180-38-214C202 16 92 61 54 144c-22 49-25 92 12 122Z" fill="url(#g)" opacity=".9"/>
      <text x="210" y="192" text-anchor="middle" font-family="Arial, sans-serif" font-size="70" font-weight="800" fill="white">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function saveCart() {
  localStorage.setItem("shopcart.cart", JSON.stringify(state.cart));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function getFilteredProducts() {
  let products = [...state.products];

  if (state.activeCategory !== "all") {
    products = products.filter((product) => product.category === state.activeCategory);
  }

  if (state.query.trim()) {
    const query = state.query.toLowerCase();
    products = products.filter((product) =>
      `${product.title} ${product.category}`.toLowerCase().includes(query)
    );
  }

  products = products.filter((product) => product.price <= state.maxPrice);

  const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "rating-desc": (a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0),
    featured: (a, b) => a.id - b.id
  };

  return products.sort(sorters[state.sort]);
}

function renderCategories() {
  const categories = ["all", ...new Set(state.products.map((product) => product.category))];

  categoryStrip.innerHTML = categories
    .map((category) => {
      const label = category === "all" ? "All products" : category;
      const active = category === state.activeCategory ? "is-active" : "";
      return `<button class="category-strip__button ${active}" type="button" data-category="${category}">${label}</button>`;
    })
    .join("");
}

function renderProducts() {
  const products = getFilteredProducts();
  const title = state.activeCategory === "all" ? "Featured products" : state.activeCategory;

  resultTitle.textContent = title;
  resultCount.textContent = `${products.length} product${products.length === 1 ? "" : "s"} found`;
  emptyState.hidden = products.length > 0;
  productGrid.hidden = products.length === 0;

  productGrid.innerHTML = products
    .map((product) => {
      const rating = product.rating?.rate ? `${product.rating.rate.toFixed(1)} star` : "New";
      return `
        <article class="product-card">
          <div class="product-card__media">
            <span class="product-card__badge">${rating}</span>
            <img src="${productImage(product)}" alt="${product.title}" loading="lazy" onerror="this.src='${productImage({ ...product, image: "" })}'" />
          </div>
          <div class="product-card__body">
            <p class="product-card__category">${product.category}</p>
            <h3 class="product-card__title">${product.title}</h3>
            <div class="product-card__meta">
              <span>${product.rating?.count || 0} reviews</span>
              <strong>${formatPrice(product.price)}</strong>
            </div>
            <div class="product-card__actions">
              <button class="button button--primary" type="button" data-add="${product.id}">Add to cart</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function cartProducts() {
  return Object.entries(state.cart)
    .map(([id, quantity]) => {
      const product = state.products.find((item) => item.id === Number(id));
      return product ? { ...product, quantity } : null;
    })
    .filter(Boolean);
}

function renderCart() {
  const products = cartProducts();
  const itemCount = products.reduce((sum, product) => sum + product.quantity, 0);
  const subtotal = products.reduce((sum, product) => sum + product.price * product.quantity, 0);

  cartCount.textContent = itemCount;
  cartSubtotal.textContent = formatPrice(subtotal);
  checkoutButton.disabled = itemCount === 0;

  if (!products.length) {
    cartItems.innerHTML = `<div class="cart-empty"><p>Your cart is ready when you are.</p></div>`;
    return;
  }

  cartItems.innerHTML = products
    .map((product) => `
      <article class="cart-line">
        <img src="${productImage(product)}" alt="${product.title}" />
        <div>
          <h3>${product.title}</h3>
          <p>${formatPrice(product.price)}</p>
          <div class="cart-line__controls">
            <div class="quantity" aria-label="Quantity">
              <button type="button" data-dec="${product.id}" aria-label="Decrease quantity">-</button>
              <span>${product.quantity}</span>
              <button type="button" data-inc="${product.id}" aria-label="Increase quantity">+</button>
            </div>
            <button class="remove-btn" type="button" data-remove="${product.id}">Remove</button>
          </div>
        </div>
      </article>
    `)
    .join("");
}

function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  saveCart();
  renderCart();
  showToast("Added to cart");
}

function updateQuantity(id, delta) {
  const next = (state.cart[id] || 0) + delta;
  if (next <= 0) {
    delete state.cart[id];
  } else {
    state.cart[id] = next;
  }
  saveCart();
  renderCart();
}

function resetFilters() {
  state.activeCategory = "all";
  state.query = "";
  state.sort = "featured";
  state.maxPrice = 999;
  searchInput.value = "";
  sortSelect.value = state.sort;
  priceRange.value = state.maxPrice;
  priceOutput.value = state.maxPrice;
  renderCategories();
  renderProducts();
}

async function loadProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products", { signal: AbortSignal.timeout(4500) });
    if (!response.ok) {
      throw new Error("FakeStore request failed");
    }
    const products = await response.json();
    state.products = products.map((product) => ({
      ...product,
      price: Number(product.price),
      rating: product.rating || { rate: 4.2, count: 40 }
    }));
  } catch {
    state.products = fallbackProducts;
    showToast("Using offline catalog data");
  }

  renderCategories();
  renderProducts();
  renderCart();
}

categoryStrip.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.activeCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", (event) => {
  const inc = event.target.closest("[data-inc]");
  const dec = event.target.closest("[data-dec]");
  const remove = event.target.closest("[data-remove]");

  if (inc) updateQuantity(Number(inc.dataset.inc), 1);
  if (dec) updateQuantity(Number(dec.dataset.dec), -1);
  if (remove) updateQuantity(Number(remove.dataset.remove), -999);
});

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

priceRange.addEventListener("input", (event) => {
  state.maxPrice = Number(event.target.value);
  priceOutput.value = state.maxPrice;
  renderProducts();
});

document.querySelector("#resetFilters").addEventListener("click", resetFilters);
document.querySelector("#dealFilter").addEventListener("click", () => {
  state.maxPrice = 60;
  priceRange.value = 60;
  priceOutput.value = 60;
  renderProducts();
  document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#cartOpen").addEventListener("click", () => {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
});

document.querySelector("#cartClose").addEventListener("click", () => {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
});

cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) {
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
  }
});

document.querySelector("#themeToggle").addEventListener("click", () => {
  document.documentElement.toggleAttribute("data-theme");
});

checkoutButton.addEventListener("click", () => {
  state.cart = {};
  saveCart();
  renderCart();
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  showToast("Order placed. Confirmation sent to your inbox.");
});

loadProducts();
