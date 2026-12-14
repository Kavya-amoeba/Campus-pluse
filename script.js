
// CAMPUSPULSE — SMART CAMPUS HUB

document.addEventListener("DOMContentLoaded", () => {

  // 1. SIDEBAR NAVIGATION
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navLinks.forEach(item => item.classList.remove("active"));
      link.classList.add("active");
    });
  });

  // 2. FACILITY STATUS INTERACTION
  const facilityCards = document.querySelectorAll(".facility-card");

  facilityCards.forEach(card => {
    card.style.cursor = "pointer";

    card.addEventListener("click", () => {
      const name = card.querySelector("h3")?.textContent || "Facility";
      const status = card.querySelector(".status")?.textContent || "Status unavailable";

      showToast(`${name}: ${status}. This is sample campus data.`);
    });
  });

  // 3. ANNOUNCEMENT INTERACTION
  document.querySelectorAll(".announcement").forEach(item => {
    item.style.cursor = "pointer";

    item.addEventListener("click", () => {
      const heading = item.querySelector("strong")?.textContent || "Announcement";
      const message = item.querySelector("p")?.textContent || "";

      showToast(`${heading}: ${message}`);
    });
  });

  // 4. PROJECT INTERACTION
  document.querySelectorAll(".project-card").forEach(card => {
    card.style.cursor = "pointer";

    card.addEventListener("click", () => {
      const title = card.querySelector("h3")?.textContent || "Project";
      const progress = card.querySelector(".progress-label strong")?.textContent || "";

      showToast(`${title} — ${progress} progress (sample data).`);
    });
  });

  // 5. CANteen MENU
  const foodItems = [
    { name: "Idli Vada Combo", category: "Breakfast", price: 35, emoji: "🥘" },
    { name: "Masala Dosa", category: "Breakfast", price: 50, emoji: "🥞" },
    { name: "Set Dosa", category: "Breakfast", price: 45, emoji: "🍽️" },
    { name: "Chow Chow Bath", category: "Breakfast", price: 40, emoji: "🥣" },
    { name: "Poori Sagu", category: "Breakfast", price: 50, emoji: "🫓" },
    { name: "Filter Coffee", category: "Beverages", price: 15, emoji: "☕" },
    { name: "Ginger Tea", category: "Beverages", price: 15, emoji: "🍵" },
    { name: "Badam Milk", category: "Beverages", price: 25, emoji: "🥛" },
    { name: "South Indian Mini Meals", category: "Lunch", price: 65, emoji: "🍛" },
    { name: "North Indian Thali", category: "Lunch", price: 75, emoji: "🍱" },
    { name: "Rice Bath", category: "Lunch", price: 45, emoji: "🍚" },
    { name: "Veg Fried Rice", category: "Lunch", price: 60, emoji: "🥡" },
    { name: "Curd Rice", category: "Lunch", price: 35, emoji: "🥣" },
    { name: "Parotta & Veg Kurma", category: "Lunch", price: 55, emoji: "🫓" },
    { name: "Samosa", category: "Snacks", price: 30, emoji: "🥟" },
    { name: "Veg Puff", category: "Snacks", price: 20, emoji: "🥐" },
    { name: "Gobi Manchurian", category: "Snacks", price: 55, emoji: "🥦" },
    { name: "Grilled Veg Sandwich", category: "Snacks", price: 50, emoji: "🥪" },
    { name: "Masala Maggi", category: "Snacks", price: 35, emoji: "🍜" },
    { name: "Bhel Puri", category: "Snacks", price: 35, emoji: "🥗" }
  ];

  let cart = [];

  const canteenSection = document.querySelector("#canteen");
  const canteenButton = document.querySelector(".canteen-button");

  if (canteenButton && canteenSection) {
    canteenButton.addEventListener("click", event => {
      event.preventDefault();
      openCanteen();
    });
  }

  function openCanteen() {
    let modal = document.querySelector("#canteenModal");

    if (!modal) {
      modal = document.createElement("div");
      modal.id = "canteenModal";
      modal.className = "canteen-modal";

      modal.innerHTML = `
        <div class="canteen-window">
          <div class="canteen-modal-header">
            <div>
              <span class="section-kicker">CAMPUS FOOD CONNECT</span>
              <h2>Explore the menu</h2>
              <p>Choose your food and collect it at the canteen counter.</p>
            </div>
            <button class="modal-close" aria-label="Close menu">&times;</button>
          </div>

          <input id="foodSearch" class="food-search"
            type="search" placeholder="Search for food...">

          <div class="food-categories">
            <button class="food-filter active" data-category="All">All</button>
            <button class="food-filter" data-category="Breakfast">Breakfast</button>
            <button class="food-filter" data-category="Lunch">Lunch</button>
            <button class="food-filter" data-category="Snacks">Snacks</button>
            <button class="food-filter" data-category="Beverages">Drinks</button>
          </div>

          <div class="food-grid-modal" id="foodGridModal"></div>

          <div class="cart-summary">
            <div>
              <strong id="cartCount">0 items</strong>
              <p id="cartTotal">Total: ₹0</p>
            </div>
            <button id="checkoutButton" class="checkout-button">
              Pre-order →
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      modal.querySelector(".modal-close").addEventListener("click", closeCanteen);

      modal.addEventListener("click", event => {
        if (event.target === modal) closeCanteen();
      });

      modal.querySelectorAll(".food-filter").forEach(button => {
        button.addEventListener("click", () => {
          modal.querySelectorAll(".food-filter").forEach(item => {
            item.classList.remove("active");
          });

          button.classList.add("active");
          renderFood(button.dataset.category);
        });
      });

      modal.querySelector("#foodSearch").addEventListener("input", () => {
        renderFood(getActiveCategory());
      });

      modal.querySelector("#foodGridModal").addEventListener("click", event => {
        const button = event.target.closest("[data-add-food]");

        if (button) addToCart(Number(button.dataset.addFood));
      });

      modal.querySelector("#checkoutButton").addEventListener("click", checkout);
    }

    modal.classList.add("visible");
    renderFood("All");
    updateCart();
  }

  function closeCanteen() {
    document.querySelector("#canteenModal")?.classList.remove("visible");
  }

  function getActiveCategory() {
    return document.querySelector(".food-filter.active")?.dataset.category || "All";
  }

  function renderFood(category) {
    const grid = document.querySelector("#foodGridModal");
    const search = document.querySelector("#foodSearch")?.value.toLowerCase() || "";

    if (!grid) return;

    const filtered = foodItems
      .map((item, index) => ({ ...item, index }))
      .filter(item => {
        const matchesCategory = category === "All" || item.category === category;
        const matchesSearch = item.name.toLowerCase().includes(search);
        return matchesCategory && matchesSearch;
      });

    if (!filtered.length) {
      grid.innerHTML = `<p class="empty-food">No matching food items found.</p>`;
      return;
    }

    grid.innerHTML = filtered.map(item => `
      <article class="food-card">
        <div class="food-emoji">${item.emoji}</div>
        <div class="food-details">
          <span>${item.category}</span>
          <h3>${item.name}</h3>
          <strong>₹${item.price}</strong>
        </div>
        <button class="add-food-button" data-add-food="${item.index}">
          + Add
        </button>
      </article>
    `).join("");
  }

  function addToCart(index) {
    const item = foodItems[index];
    if (!item) return;

    const existing = cart.find(cartItem => cartItem.name === item.name);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }

    updateCart();
    showToast(`${item.name} added to cart.`);
  }

  function updateCart() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const countElement = document.querySelector("#cartCount");
    const totalElement = document.querySelector("#cartTotal");

    if (countElement) countElement.textContent = `${count} items`;
    if (totalElement) totalElement.textContent = `Total: ₹${total}`;
  }

  function checkout() {
    if (cart.length === 0) {
      showToast("Your cart is empty. Add some food first.");
      return;
    }

    const orderSummary = cart.map(item =>
      `${item.name} × ${item.quantity}`
    ).join(", ");

    const total = cart.reduce((sum, item) =>
      sum + item.price * item.quantity, 0
    );

    alert(
      `Your sample pre-order:\n\n${orderSummary}\n\nTotal: ₹${total}\n\nPayment: At the canteen counter when collecting your order.\n\nThis is a prototype. No real order has been placed.`
    );

    cart = [];
    updateCart();
    closeCanteen();
  }

  // 6. NOTIFICATION BUTTON
  document.querySelector(".notification-button")?.addEventListener("click", () => {
    showToast("You are viewing sample campus notifications.");
  });

  // 7. SIMPLE TOAST MESSAGE
  function showToast(message) {
    let toast = document.querySelector("#campusToast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "campusToast";
      toast.className = "campus-toast";
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.campusToastTimer);

    window.campusToastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

});
