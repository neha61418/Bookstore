const books = [
  {
    id: 1, title: "The Garden of Small Beginnings", author: "Abbi Waxman", price: 18.5, category: "Fiction",
    color: "#587064", accent: "#d8c99e", badge: "Reader favorite",
    description: "A funny, tender story about finding your way forward, one small step (and one unexpected friendship) at a time."
  },
  {
    id: 2, title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", price: 21, category: "Nature",
    color: "#4b6955", accent: "#d1b879", badge: "Staff pick",
    description: "A beautiful weaving of Indigenous wisdom, scientific knowledge, and the lessons plants have to teach us."
  },
  {
    id: 3, title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", price: 19.95, category: "Fiction",
    color: "#c27b55", accent: "#f0d7a8", badge: "",
    description: "Two friends, a world of imagination, and a creative partnership that explores love, art, and the games we play."
  },
  {
    id: 4, title: "The Creative Act", author: "Rick Rubin", price: 24, category: "Creativity",
    color: "#d4c9a9", accent: "#586452", badge: "New arrival",
    description: "A generous course in creativity: a reminder that the artist’s path is open to all of us, every day."
  },
  {
    id: 5, title: "A Psalm for the Wild-Built", author: "Becky Chambers", price: 16, category: "Science fiction",
    color: "#6d7880", accent: "#d9c99c", badge: "",
    description: "A tea monk and a curious robot set off across a gentle, hopeful world to ask what people really need."
  },
  {
    id: 6, title: "Crying in H Mart", author: "Michelle Zauner", price: 17.5, category: "Memoir",
    color: "#a95846", accent: "#e7c499", badge: "",
    description: "A deeply moving memoir of family, food, grief, and the search for identity through the dishes we remember."
  },
  {
    id: 7, title: "The Midnight Library", author: "Matt Haig", price: 18, category: "Fiction",
    color: "#344c56", accent: "#d5b875", badge: "",
    description: "Between life and death lies a library of infinite possibilities, and a chance to see how each choice matters."
  },
  {
    id: 8, title: "How to Do Nothing", author: "Jenny Odell", price: 20, category: "Nonfiction",
    color: "#6a7c54", accent: "#e4d7b7", badge: "Staff pick",
    description: "A quietly radical argument for reclaiming attention and reconnecting with the places and people around us."
  },
  {
    id: 9, title: "Piranesi", author: "Susanna Clarke", price: 17, category: "Fantasy",
    color: "#d7d1bc", accent: "#627364", badge: "",
    description: "A dreamlike mystery unfolds in a vast house filled with statues, tides, and a world waiting to be understood."
  },
  {
    id: 10, title: "The Book of Delights", author: "Ross Gay", price: 16.5, category: "Poetry",
    color: "#b86f5b", accent: "#f0d9b2", badge: "",
    description: "A year of short, exuberant essays that pay attention to the small, daily wonders hiding in plain sight."
  },
  {
    id: 11, title: "A Gentleman in Moscow", author: "Amor Towles", price: 19, category: "Historical fiction",
    color: "#80604e", accent: "#ead6aa", badge: "",
    description: "Confined to a grand hotel, a charming count discovers that a life well-lived can still be full of adventure."
  },
  {
    id: 12, title: "Four Thousand Weeks", author: "Oliver Burkeman", price: 18.95, category: "Nonfiction",
    color: "#657579", accent: "#e1c999", badge: "",
    description: "A refreshing guide to making peace with our limited time and focusing on what makes a life meaningful."
  }
];

const featuredBooks = books.slice(0, 4);
const cart = new Map();
const featuredContainer = document.querySelector("#featured-books");
const catalogContainer = document.querySelector("#catalog-books");
const categoryFilter = document.querySelector("#category-filter");
const searchInput = document.querySelector("#book-search");
const bookTotal = document.querySelector("#book-total");
const emptyState = document.querySelector("#empty-state");
const detailDialog = document.querySelector("#detail-dialog");
const detailContent = document.querySelector("#detail-content");
const cartDrawer = document.querySelector("#cart-drawer");
const drawerBackdrop = document.querySelector("#drawer-backdrop");
const toast = document.querySelector("#toast");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
let toastTimeout;

const formatPrice = (price) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);

function getContrastRatio(firstColor, secondColor) {
  const luminance = (color) => {
    const channels = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16) / 255);
    const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const [lighter, darker] = [luminance(firstColor), luminance(secondColor)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

function coverTextColor(backgroundColor) {
  const light = "#ffffff";
  const dark = "#151811";
  return getContrastRatio(light, backgroundColor) >= getContrastRatio(dark, backgroundColor) ? light : dark;
}

function coverMarkup(book, badge = false) {
  return `
    <div class="book-cover" style="--cover:${book.color};--cover-accent:${book.accent};--cover-text:${coverTextColor(book.color)}" aria-hidden="true">
      <span class="cover-spine"></span>
      <span class="cover-art">
        <span class="cover-title">${book.title}</span>
        <span class="cover-author">${book.author}</span>
      </span>
      ${badge && book.badge ? `<span class="book-badge">${book.badge}</span>` : ""}
    </div>`;
}

function bookCardMarkup(book) {
  return `
    <article class="book-card">
      <button class="cover-button" type="button" data-detail="${book.id}" aria-label="View details for ${book.title}">
        ${coverMarkup(book, true)}
      </button>
      <div class="book-info">
        <div><h3>${book.title}</h3><p>${book.author}</p></div>
        <span class="book-price">${formatPrice(book.price)}</span>
      </div>
      <button class="quick-add" type="button" data-add="${book.id}" aria-label="Add ${book.title} to bag"><span aria-hidden="true">+</span> Add to bag</button>
    </article>`;
}

function renderFeatured() {
  featuredContainer.innerHTML = featuredBooks.map(bookCardMarkup).join("");
}

function renderCatalog() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase();
  const category = categoryFilter.value;
  const results = books.filter((book) => {
    const matchesCategory = category === "all" || book.category === category;
    const matchesSearch = `${book.title} ${book.author} ${book.category}`.toLocaleLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  catalogContainer.innerHTML = results.map(bookCardMarkup).join("");
  bookTotal.textContent = `${results.length} ${results.length === 1 ? "book" : "books"}`;
  emptyState.hidden = results.length > 0;
  catalogContainer.hidden = results.length === 0;
}

function populateCategories() {
  const categories = [...new Set(books.map((book) => book.category))].sort((a, b) => a.localeCompare(b));
  categoryFilter.insertAdjacentHTML("beforeend", categories.map((category) => `<option value="${category}">${category}</option>`).join(""));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(bookId) {
  cart.set(bookId, (cart.get(bookId) || 0) + 1);
  renderCart();
  showToast(`${books.find((book) => book.id === bookId).title} added to your bag`);
}

function changeQuantity(bookId, change) {
  const nextQuantity = (cart.get(bookId) || 0) + change;
  if (nextQuantity <= 0) cart.delete(bookId);
  else cart.set(bookId, nextQuantity);
  renderCart();
}

function removeFromCart(bookId) {
  cart.delete(bookId);
  renderCart();
}

function renderCart() {
  const quantity = [...cart.values()].reduce((sum, count) => sum + count, 0);
  const total = [...cart.entries()].reduce((sum, [id, count]) => {
    const book = books.find((item) => item.id === id);
    return sum + book.price * count;
  }, 0);
  document.querySelector("#cart-count").textContent = quantity;
  document.querySelector("#cart-trigger").setAttribute("aria-label", `Open shopping bag, ${quantity} ${quantity === 1 ? "item" : "items"}`);
  document.querySelector("#drawer-count").textContent = `(${quantity})`;
  document.querySelector("#cart-items").innerHTML = [...cart.entries()].map(([id, count]) => {
    const book = books.find((item) => item.id === id);
    return `
      <article class="cart-row">
        ${coverMarkup(book)}
        <div class="cart-item-info">
          <h3>${book.title}</h3>
          <p>${book.author}</p>
          <div class="quantity-controls" role="group" aria-label="Quantity controls for ${book.title}">
            <button type="button" data-quantity="${id}" data-change="-1" aria-label="Decrease quantity of ${book.title}">−</button>
            <output aria-label="Quantity: ${count}" aria-live="polite">${count}</output>
            <button type="button" data-quantity="${id}" data-change="1" aria-label="Increase quantity of ${book.title}">+</button>
          </div>
        </div>
        <div class="cart-line-end"><strong>${formatPrice(book.price * count)}</strong><button class="remove-item" type="button" data-remove="${id}" aria-label="Remove ${book.title} from bag">Remove</button></div>
      </article>`;
  }).join("");
  document.querySelector("#cart-total").textContent = formatPrice(total);
  document.querySelector("#cart-empty").classList.toggle("is-visible", quantity === 0);
  document.querySelector("#cart-summary").hidden = quantity === 0;
}

function showBookDetails(bookId) {
  const book = books.find((item) => item.id === bookId);
  detailContent.innerHTML = `
    ${coverMarkup(book, true)}
    <div class="detail-copy">
      <p class="eyebrow">${book.category}${book.badge ? ` · ${book.badge}` : ""}</p>
      <h2 id="detail-title">${book.title}</h2>
      <p class="detail-author">by ${book.author}</p>
      <p class="detail-description">${book.description}</p>
      <div class="detail-meta"><span>Paperback</span><span>Ships with care</span></div>
      <div class="detail-buy"><strong>${formatPrice(book.price)}</strong><button class="button button-dark" type="button" data-add="${book.id}" aria-label="Add ${book.title} to bag">Add to bag <span aria-hidden="true">+</span></button></div>
    </div>`;
  detailDialog.showModal();
}

function openCart() {
  setMenuOpen(false);
  cartDrawer.inert = false;
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.querySelector("#site-header").inert = true;
  document.querySelector("#main-content").inert = true;
  document.querySelector("#site-footer").inert = true;
  drawerBackdrop.hidden = false;
  requestAnimationFrame(() => drawerBackdrop.classList.add("visible"));
  document.body.classList.add("drawer-open");
  document.querySelector("#close-cart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartDrawer.inert = true;
  drawerBackdrop.classList.remove("visible");
  document.querySelector("#site-header").inert = false;
  document.querySelector("#main-content").inert = false;
  document.querySelector("#site-footer").inert = false;
  document.body.classList.remove("drawer-open");
  window.setTimeout(() => { drawerBackdrop.hidden = true; }, 250);
  document.querySelector("#cart-trigger").focus();
}

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  mainNav.classList.toggle("is-open", isOpen);
}

document.addEventListener("click", (event) => {
  if (mainNav.classList.contains("is-open") && !event.target.closest("#main-nav, #menu-toggle")) {
    setMenuOpen(false);
  }
  const addButton = event.target.closest("[data-add]");
  const detailButton = event.target.closest("[data-detail]");
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (addButton) addToCart(Number(addButton.dataset.add));
  if (detailButton) showBookDetails(Number(detailButton.dataset.detail));
  if (quantityButton) changeQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(Number(removeButton.dataset.remove));
});

searchInput.addEventListener("input", renderCatalog);
categoryFilter.addEventListener("change", renderCatalog);
menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});
document.querySelector("#cart-trigger").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector("#continue-shopping").addEventListener("click", closeCart);
document.querySelector("[data-close-detail]").addEventListener("click", () => detailDialog.close());
detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog) detailDialog.close();
});
document.querySelector("#checkout-button").addEventListener("click", () => showToast("Checkout is coming soon — thanks for browsing!"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
  if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
  if (mainNav.classList.contains("is-open") && ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
    const links = [...mainNav.querySelectorAll("a[href]")];
    if (links.length === 0) return;
    const currentIndex = links.indexOf(document.activeElement);
    let nextIndex = currentIndex;
    if (event.key === "ArrowDown") nextIndex = (currentIndex + 1 + links.length) % links.length;
    if (event.key === "ArrowUp") nextIndex = currentIndex < 0 ? links.length - 1 : (currentIndex - 1 + links.length) % links.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = links.length - 1;
    event.preventDefault();
    links[nextIndex].focus();
  }
  if (event.key === "Tab" && cartDrawer.classList.contains("open")) {
    const focusable = [...cartDrawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.getClientRects().length > 0 && !element.closest("[hidden]"));
    if (focusable.length === 0) {
      event.preventDefault();
      cartDrawer.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const focusIsInside = cartDrawer.contains(document.activeElement);
    if (event.shiftKey && (!focusIsInside || document.activeElement === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!focusIsInside || document.activeElement === last)) {
      event.preventDefault();
      first.focus();
    }
  }
});

populateCategories();
renderFeatured();
renderCatalog();
renderCart();
