
/* =====================================================
   FRESHBITE - COMPLETE FOOD ORDERING PLATFORM
   Frontend JavaScript | LocalStorage | No Database
===================================================== */

"use strict";

/* ===================== STORAGE ===================== */

const STORAGE = {
    cart: "freshbite_cart_v1",
    users: "freshbite_users_v1",
    currentUser: "freshbite_current_user_v1",
    orders: "freshbite_orders_v1",
    wishlist: "freshbite_wishlist_v1",
    addresses: "freshbite_addresses_v1",
    reviews: "freshbite_reviews_v1",
    theme: "freshbite_theme_v1"
};

function loadData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let cart = loadData(STORAGE.cart, []);
let users = loadData(STORAGE.users, []);
let currentUser = loadData(STORAGE.currentUser, null);
let orders = loadData(STORAGE.orders, []);
let wishlist = loadData(STORAGE.wishlist, []);
let addresses = loadData(STORAGE.addresses, []);
let reviews = loadData(STORAGE.reviews, []);
let activeDiet = "All";
let activeCategory = "All";
let selectedRestaurantId = null;
let activeCoupon = null;
let selectedProduct = null;
let authMode = "login";

const DELIVERY_FEE = 30;
const TAX_RATE = 0.05;

/* ===================== HELPERS ===================== */

const $ = id => document.getElementById(id);

function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function persistCart() {
    saveData(STORAGE.cart, cart);
}

function persistOrders() {
    saveData(STORAGE.orders, orders);
}

function toast(message, type = "success") {
    const container = $("toastContainer");
    if (!container) return;

    const notification = document.createElement("div");
    notification.className = `toast ${type}`;
    notification.textContent = message;

    container.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}

function emptyState(icon, heading, description, link = "#menu") {
    return `
        <div class="empty-state">
            <i class="${icon}"></i>
            <h3>${escapeHTML(heading)}</h3>
            <p>${escapeHTML(description)}</p>
            <a href="${link}" class="btn btn-primary" style="margin-top:18px">
                Explore FreshBite
            </a>
        </div>
    `;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function makeId(prefix) {
    return prefix + Date.now().toString(36).toUpperCase() +
        Math.random().toString(36).slice(2, 6).toUpperCase();
}

function currentUserOrders() {
    if (!currentUser) return [];
    return orders.filter(order => order.userId === currentUser.id);
}

/* ===================== FOOD DATA ===================== */

const categories = [
    {
        name: "Pizza",
        icon: "fa-solid fa-pizza-slice",
        image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=300"
    },
    {
        name: "Burgers",
        icon: "fa-solid fa-burger",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300"
    },
    {
        name: "Indian",
        icon: "fa-solid fa-bowl-food",
        image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300"
    },
    {
        name: "Chinese",
        icon: "fa-solid fa-utensils",
        image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=300"
    },
    {
        name: "Desserts",
        icon: "fa-solid fa-ice-cream",
        image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300"
    },
    {
        name: "Beverages",
        icon: "fa-solid fa-mug-hot",
        image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300"
    }
];

const restaurants = [
    {
        id: 1,
        name: "Spice Garden",
        cuisine: "Indian",
        rating: 4.8,
        priceBand: "Budget",
        delivery: "25-35 min",
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600",
        description: "Authentic Indian flavours and traditional meals."
    },
    {
        id: 2,
        name: "Italiano Kitchen",
        cuisine: "Italian",
        rating: 4.7,
        priceBand: "Mid",
        delivery: "30-40 min",
        image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600",
        description: "Fresh pasta, authentic pizzas and Italian classics."
    },
    {
        id: 3,
        name: "Burger Boulevard",
        cuisine: "Fast Food",
        rating: 4.6,
        priceBand: "Budget",
        delivery: "20-30 min",
        image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600",
        description: "Juicy burgers, crispy fries and delicious combos."
    },
    {
        id: 4,
        name: "Dragon Wok",
        cuisine: "Chinese",
        rating: 4.5,
        priceBand: "Mid",
        delivery: "30-40 min",
        image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=600&auto=format&fit=crop",
        description: "Delicious Asian dishes prepared fresh."
    },
    {
        id: 5,
        name: "Sweet Moments",
        cuisine: "Desserts",
        rating: 4.9,
        priceBand: "Premium",
        delivery: "20-30 min",
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600",
        description: "Desserts, cakes and delightful sweet treats."
    },
    {
        id: 6,
        name: "Green Bowl Cafe",
        cuisine: "Healthy",
        rating: 4.8,
        priceBand: "Mid",
        delivery: "25-35 min",
        image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600",
        description: "Fresh salads, healthy bowls and smoothies."
    }
];

const foodItems = [
    {
        id: 101,
        name: "Margherita Pizza",
        category: "Pizza",
        restaurantId: 2,
        price: 249,
        rating: 4.9,
        reviews: 128,
        diet: "Veg",
        tags: ["Vegetarian"],
        description: "Classic Italian pizza with fresh mozzarella and basil.",
        ingredients: "Pizza dough, mozzarella, tomato sauce, fresh basil.",
        nutrition: "Calories: 285 kcal | Protein: 12g | Carbs: 36g",
        image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700"
    },
    {
        id: 102,
        name: "Chicken Burger",
        category: "Burgers",
        restaurantId: 3,
        price: 179,
        rating: 4.8,
        reviews: 96,
        diet: "Non-Veg",
        tags: ["Non-Vegetarian"],
        description: "Grilled chicken patty with lettuce and creamy sauce.",
        ingredients: "Chicken, burger bun, lettuce, cheese, sauce.",
        nutrition: "Calories: 420 kcal | Protein: 28g | Carbs: 42g",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700"
    },
    {
        id: 103,
        name: "Paneer Butter Masala",
        category: "Indian",
        restaurantId: 1,
        price: 229,
        rating: 4.9,
        reviews: 142,
        diet: "Veg",
        tags: ["Vegetarian", "Gluten-Free"],
        description: "Soft paneer cubes in a rich creamy tomato gravy.",
        ingredients: "Paneer, tomatoes, butter, cream, Indian spices.",
        nutrition: "Calories: 310 kcal | Protein: 16g | Carbs: 18g",
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=700"
    },
    {
        id: 104,
        name: "Veg Hakka Noodles",
        category: "Chinese",
        restaurantId: 4,
        price: 159,
        rating: 4.6,
        reviews: 87,
        diet: "Veg",
        tags: ["Vegetarian"],
        description: "Stir-fried noodles tossed with fresh vegetables.",
        ingredients: "Noodles, cabbage, carrots, capsicum, soy sauce.",
        nutrition: "Calories: 320 kcal | Protein: 9g | Carbs: 48g",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700"
    },
    {
        id: 105,
        name: "Chocolate Lava Cake",
        category: "Desserts",
        restaurantId: 5,
        price: 129,
        rating: 4.9,
        reviews: 175,
        diet: "Veg",
        tags: ["Vegetarian"],
        description: "Warm chocolate cake with a delicious molten centre.",
        ingredients: "Chocolate, flour, butter, sugar, eggs.",
        nutrition: "Calories: 390 kcal | Protein: 6g | Carbs: 48g",
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700"
    },
    {
        id: 106,
        name: "Fresh Green Salad",
        category: "Healthy",
        restaurantId: 6,
        price: 149,
        rating: 4.7,
        reviews: 73,
        diet: "Vegan",
        tags: ["Vegan", "Gluten-Free"],
        description: "Fresh greens, crunchy vegetables and a light dressing.",
        ingredients: "Lettuce, cucumber, avocado, tomatoes, olive oil.",
        nutrition: "Calories: 145 kcal | Protein: 5g | Carbs: 17g",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700"
    },
    {
        id: 107,
        name: "Chicken Biryani",
        category: "Indian",
        restaurantId: 1,
        price: 219,
        rating: 4.9,
        reviews: 210,
        diet: "Non-Veg",
        tags: ["Non-Vegetarian", "Gluten-Free"],
        description: "Aromatic basmati rice cooked with spiced chicken.",
        ingredients: "Basmati rice, chicken, onions, spices, herbs.",
        nutrition: "Calories: 490 kcal | Protein: 26g | Carbs: 58g",
        image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=700&auto=format&fit=crop"
    },
    {
        id: 108,
        name: "Classic French Fries",
        category: "Burgers",
        restaurantId: 3,
        price: 99,
        rating: 4.5,
        reviews: 65,
        diet: "Vegan",
        tags: ["Vegan", "Gluten-Free"],
        description: "Golden crispy fries with a pinch of sea salt.",
        ingredients: "Potatoes, vegetable oil, sea salt.",
        nutrition: "Calories: 260 kcal | Protein: 4g | Carbs: 34g",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700"
    },
    {
        id: 109,
        name: "Creamy Alfredo Pasta",
        category: "Pizza",
        restaurantId: 2,
        price: 199,
        rating: 4.7,
        reviews: 104,
        diet: "Veg",
        tags: ["Vegetarian"],
        description: "Creamy pasta with parmesan cheese and herbs.",
        ingredients: "Pasta, cream, parmesan, garlic, herbs.",
        nutrition: "Calories: 410 kcal | Protein: 14g | Carbs: 53g",
        image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700"
    },
    {
        id: 110,
        name: "Mango Smoothie",
        category: "Beverages",
        restaurantId: 6,
        price: 119,
        rating: 4.6,
        reviews: 58,
        diet: "Veg",
        tags: ["Vegetarian", "Gluten-Free"],
        description: "Refreshing mango smoothie made with ripe mangoes.",
        ingredients: "Mango, milk, honey, ice.",
        nutrition: "Calories: 180 kcal | Protein: 5g | Carbs: 32g",
        image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=700"
    },
    {
        id: 111,
        name: "Chocolate Brownie",
        category: "Desserts",
        restaurantId: 5,
        price: 109,
        rating: 4.8,
        reviews: 93,
        diet: "Veg",
        tags: ["Vegetarian"],
        description: "Rich, fudgy chocolate brownie.",
        ingredients: "Chocolate, cocoa, flour, butter, sugar.",
        nutrition: "Calories: 330 kcal | Protein: 5g | Carbs: 42g",
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700"
    },
    {
        id: 112,
        name: "Grilled Chicken Bowl",
        category: "Healthy",
        restaurantId: 6,
        price: 269,
        rating: 4.8,
        reviews: 89,
        diet: "Non-Veg",
        tags: ["Non-Vegetarian", "Gluten-Free"],
        description: "Protein-rich grilled chicken with fresh vegetables.",
        ingredients: "Chicken, rice, broccoli, carrots, herbs.",
        nutrition: "Calories: 390 kcal | Protein: 32g | Carbs: 38g",
        image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=700"
    }
];

/* ===================== CATEGORY DISPLAY ===================== */

function renderCategories() {
    $("categoryGrid").innerHTML = categories.map(category => `
        <div class="category-card ${activeCategory === category.name ? "selected" : ""}"
             data-category="${escapeHTML(category.name)}">
            <img src="${category.image}" alt="${escapeHTML(category.name)}"
                 loading="lazy">
            <h3>${escapeHTML(category.name)}</h3>
            <p>Explore delicious food</p>
        </div>
    `).join("");

    document.querySelectorAll(".category-card").forEach(card => {
        card.addEventListener("click", () => {
            activeCategory = card.dataset.category;
            selectedRestaurantId = null;
            renderCategories();
            renderFood();
            $("menu").scrollIntoView({ behavior: "smooth" });
        });
    });
}

/* ===================== FOOD DISPLAY ===================== */

function renderFood() {
    let items = [...foodItems];

    if (activeCategory !== "All") {
        items = items.filter(item => item.category === activeCategory);
    }

    if (activeDiet !== "All") {
        items = items.filter(item =>
            item.diet === activeDiet ||
            item.tags.includes(activeDiet)
        );
    }

    if (selectedRestaurantId) {
        items = items.filter(item =>
            item.restaurantId === selectedRestaurantId
        );
    }

    const sort = $("sortFood").value;

    if (sort === "low") items.sort((a, b) => a.price - b.price);
    if (sort === "high") items.sort((a, b) => b.price - a.price);
    if (sort === "rating") items.sort((a, b) => b.rating - a.rating);

    $("menuGrid").innerHTML = items.length
        ? items.map(createFoodCard).join("")
        : emptyState(
            "fa-solid fa-utensils",
            "No dishes found",
            "Try another category or dietary filter."
        );

    updateWishlistButtons();
}

function createFoodCard(item) {
    const isWishlisted = wishlist.includes(item.id);

    return `
        <article class="food-card">
            <div class="food-image">
                <img src="${item.image}" alt="${escapeHTML(item.name)}" loading="lazy">

                <span class="food-tag ${item.diet === "Non-Veg" ? "nonveg" : ""}">
                    ${escapeHTML(item.diet)}
                </span>

                <button class="wishlist-btn ${isWishlisted ? "active" : ""}"
                        onclick="toggleWishlist(${item.id})"
                        aria-label="Add to wishlist">
                    <i class="${isWishlisted ? "fa-solid" : "fa-regular"} fa-heart"></i>
                </button>
            </div>

            <div class="food-info">
                <h3 onclick="showProduct(${item.id})">${escapeHTML(item.name)}</h3>

                <p class="food-description">${escapeHTML(item.description)}</p>

                <div class="food-meta">
                    <span class="rating">
                        <i class="fa-solid fa-star"></i> ${item.rating}
                        (${item.reviews})
                    </span>
                    <span><i class="fa-solid fa-clock"></i> 25-35 min</span>
                </div>

                <div class="food-bottom">
                    <span class="food-price">${money(item.price)}</span>
                    <button class="add-btn" onclick="addToCart(${item.id})">
                        <i class="fa-solid fa-plus"></i> Add
                    </button>
                </div>
            </div>
        </article>
    `;
}

/* ===================== DIETARY FILTERS ===================== */

document.querySelectorAll("[data-diet]").forEach(button => {
    button.addEventListener("click", () => {
        activeDiet = button.dataset.diet;

        document.querySelectorAll("[data-diet]").forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        renderFood();
    });
});

$("sortFood").addEventListener("change", renderFood);

/* ===================== RESTAURANTS ===================== */

function renderRestaurants() {
    const cuisine = $("cuisineFilter").value;
    const rating = Number($("ratingFilter").value);
    const price = $("priceFilter").value;

    let results = restaurants.filter(restaurant => {
        const cuisineMatch =
            cuisine === "All" || restaurant.cuisine === cuisine;

        const ratingMatch = restaurant.rating >= rating;

        const priceMatch =
            price === "All" || restaurant.priceBand === price;

        return cuisineMatch && ratingMatch && priceMatch;
    });

    $("restaurantGrid").innerHTML = results.length
        ? results.map(restaurant => `
            <article class="restaurant-card">
                <img src="${restaurant.image}"
                     alt="${escapeHTML(restaurant.name)}"
                     loading="lazy">

                <div class="restaurant-info">
                    <h3>${escapeHTML(restaurant.name)}</h3>
                    <p>${escapeHTML(restaurant.description)}</p>

                    <div class="restaurant-meta">
                        <span><i class="fa-solid fa-star"></i> ${restaurant.rating}</span>
                        <span><i class="fa-solid fa-clock"></i> ${restaurant.delivery}</span>
                        <span>${escapeHTML(restaurant.priceBand)}</span>
                    </div>

                    <button class="btn btn-primary"
                            style="margin-top:16px;width:100%"
                            onclick="openRestaurant(${restaurant.id})">
                        Explore Menu <i class="fa-solid fa-arrow-right"></i>
                    </button>
                </div>
            </article>
        `).join("")
        : emptyState(
            "fa-solid fa-store",
            "No restaurants found",
            "Change your filters and try again."
        );
}

["cuisineFilter", "ratingFilter", "priceFilter"].forEach(id => {
    $(id).addEventListener("change", renderRestaurants);
});

function openRestaurant(id) {
    selectedRestaurantId = id;
    activeCategory = "All";
    activeDiet = "All";

    document.querySelectorAll("[data-diet]").forEach(button => {
        button.classList.toggle("active", button.dataset.diet === "All");
    });

    renderCategories();
    renderFood();

    $("menu").scrollIntoView({ behavior: "smooth" });

    toast("Restaurant menu opened!");
}

/* ===================== PRODUCT DETAILS ===================== */

function showProduct(id) {
    const item = foodItems.find(food => food.id === id);
    if (!item) return;

    selectedProduct = item;

    $("productDetailContent").innerHTML = `
        <div class="product-detail-layout">
            <img src="${item.image}" alt="${escapeHTML(item.name)}">

            <div>
                <span class="eyebrow">FRESHBITE SPECIAL</span>
                <h3>${escapeHTML(item.name)}</h3>

                <p>${escapeHTML(item.description)}</p>

                <div class="detail-tags">
                    ${item.tags.map(tag =>
                        `<span>${escapeHTML(tag)}</span>`
                    ).join("")}
                </div>

                <p><strong>Ingredients:</strong><br>
                    ${escapeHTML(item.ingredients)}</p>

                <p><strong>Nutrition information:</strong><br>
                    ${escapeHTML(item.nutrition)}</p>

                <p>⭐ ${item.rating} / 5 (${item.reviews} reviews)</p>

                <div class="detail-price">${money(item.price)}</div>

                <button class="btn btn-primary"
                        onclick="addToCart(${item.id})">
                    <i class="fa-solid fa-bag-shopping"></i> Add to Cart
                </button>
            </div>
        </div>
    `;

    $("productDetails").scrollIntoView({ behavior: "smooth" });
}

/* ===================== SHOPPING CART ===================== */

function addToCart(id) {
    const item = foodItems.find(food => food.id === id);
    if (!item) return;

    const existing = cart.find(cartItem => cartItem.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: item.id,
            quantity: 1
        });
    }

    persistCart();
    renderCart();

    toast(`${item.name} added to cart!`);
}

function changeQuantity(id, amount) {
    const item = cart.find(cartItem => cartItem.id === id);
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(cartItem => cartItem.id !== id);
    }

    persistCart();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    persistCart();
    renderCart();
    toast("Item removed from cart.");
}

function cartSubtotal() {
    return cart.reduce((total, cartItem) => {
        const food = foodItems.find(item => item.id === cartItem.id);
        return total + (food ? food.price * cartItem.quantity : 0);
    }, 0);
}

function getDiscount() {
    const subtotal = cartSubtotal();
    if (!activeCoupon) return 0;

    if (activeCoupon === "FRESH10") {
        return Math.round(subtotal * 0.10);
    }

    if (activeCoupon === "BITE20" && subtotal >= 499) {
        return Math.round(subtotal * 0.20);
    }

    return 0;
}

function getDeliveryFee() {
    return cart.length ? DELIVERY_FEE : 0;
}

function getTax() {
    return Math.round((cartSubtotal() - getDiscount()) * TAX_RATE);
}

function getGrandTotal() {
    return cartSubtotal() - getDiscount() + getDeliveryFee() + getTax();
}

function renderCart() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    document.querySelectorAll(".cart-count").forEach(element => {
        element.textContent = count;
    });

    const cartContainer = $("cartItems");

    if (!cart.length) {
        cartContainer.innerHTML = emptyState(
            "fa-solid fa-basket-shopping",
            "Your cart is empty",
            "Add some delicious food to get started."
        );
    } else {
        cartContainer.innerHTML = cart.map(cartItem => {
            const food = foodItems.find(item => item.id === cartItem.id);
            if (!food) return "";

            return `
                <div class="cart-item">
                    <img src="${food.image}" alt="${escapeHTML(food.name)}">

                    <div class="cart-item-info">
                        <h4>${escapeHTML(food.name)}</h4>
                        <p>${money(food.price)}</p>

                        <div class="cart-item-actions">
                            <button onclick="changeQuantity(${food.id},-1)">−</button>
                            <strong>${cartItem.quantity}</strong>
                            <button onclick="changeQuantity(${food.id},1)">+</button>
                            <button class="remove-btn"
                                    onclick="removeFromCart(${food.id})">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>

                    <strong>${money(food.price * cartItem.quantity)}</strong>
                </div>
            `;
        }).join("");
    }

    renderCartSummary();
    renderCheckoutSummary();
    updateWishlistButtons();
}

function summaryHTML() {
    return `
        <h3>Order Summary</h3>

        <div class="summary-row">
            <span>Subtotal</span>
            <strong>${money(cartSubtotal())}</strong>
        </div>

        <div class="summary-row">
            <span>Delivery fee</span>
            <strong>${money(getDeliveryFee())}</strong>
        </div>

        <div class="summary-row">
            <span>Tax (5%)</span>
            <strong>${money(getTax())}</strong>
        </div>

        ${activeCoupon ? `
            <div class="summary-row">
                <span>Coupon (${activeCoupon})</span>
                <strong style="color:var(--green)">-${money(getDiscount())}</strong>
            </div>
        ` : ""}

        <div class="summary-row summary-total">
            <span>Total</span>
            <strong>${money(getGrandTotal())}</strong>
        </div>
    `;
}

function renderCartSummary() {
    const container = $("cartSummary");

    if (!cart.length) {
        container.innerHTML = "";
        return;
    }

    container.innerHTML = `
        ${summaryHTML()}

        <div style="margin:20px 0">
            <input id="couponInput" placeholder="Enter coupon code"
                   value="${activeCoupon || ""}">
            <button class="btn btn-outline full-btn"
                    style="margin-top:10px"
                    onclick="applyCoupon()">
                Apply Coupon
            </button>
        </div>

        <button class="btn btn-primary full-btn"
                onclick="goToCheckout()">
            Proceed to Checkout <i class="fa-solid fa-arrow-right"></i>
        </button>
    `;
}

function renderCheckoutSummary() {
    $("checkoutSummary").innerHTML = cart.length
        ? summaryHTML()
        : emptyState(
            "fa-solid fa-basket-shopping",
            "No items to checkout",
            "Add food to your cart first."
        );
}

function applyCoupon() {
    const input = $("couponInput");
    if (!input) return;

    const code = input.value.trim().toUpperCase();

    if (!cart.length) {
        toast("Your cart is empty.", "error");
        return;
    }

    if (code === "FRESH10") {
        activeCoupon = code;
        toast("10% discount applied!");
    } else if (code === "BITE20" && cartSubtotal() >= 499) {
        activeCoupon = code;
        toast("20% discount applied!");
    } else if (code === "BITE20") {
        toast("Minimum order value is ₹499.", "error");
        return;
    } else {
        toast("Invalid coupon code.", "error");
        return;
    }

    renderCart();
}

function goToCheckout() {
    if (!cart.length) {
        toast("Add items before checkout.", "error");
        return;
    }

    if (!currentUser) {
        toast("Please login to continue.", "error");
        openAuth("login");
        return;
    }

    const address = addresses.find(item => item.userId === currentUser.id);

    if (address) {
        $("checkoutName").value = currentUser.name || "";
        $("checkoutPhone").value = address.phone || "";
        $("checkoutEmail").value = currentUser.email || "";
        $("checkoutPincode").value = address.pincode || "";
        $("checkoutAddress").value = address.address || "";
    } else {
        $("checkoutName").value = currentUser.name || "";
        $("checkoutEmail").value = currentUser.email || "";
    }

    renderCheckoutSummary();
    $("checkout").scrollIntoView({ behavior: "smooth" });
}

/* ===================== WISHLIST ===================== */

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
        toast("Removed from wishlist.");
    } else {
        wishlist.push(id);
        toast("Added to your wishlist!");
    }

    saveData(STORAGE.wishlist, wishlist);

    renderFood();
    renderWishlist();
}

function updateWishlistButtons() {
    document.querySelectorAll(".wishlist-btn").forEach(button => {
        const card = button.closest(".food-card");
        if (!card) return;

        const heading = card.querySelector("h3");
        const food = foodItems.find(item => item.name === heading.textContent);
        if (!food) return;

        const active = wishlist.includes(food.id);
        button.classList.toggle("active", active);
        button.innerHTML = `<i class="${active ? "fa-solid" : "fa-regular"} fa-heart"></i>`;
    });
}

function renderWishlist() {
    const items = foodItems.filter(item => wishlist.includes(item.id));

    $("wishlistContent").innerHTML = items.length
        ? items.map(createFoodCard).join("")
        : emptyState(
            "fa-regular fa-heart",
            "No favourites yet",
            "Save your favourite dishes here."
        );
}

/* ===================== AUTHENTICATION ===================== */

function openAuth(mode = "login") {
    authMode = mode;
    renderAuthForm();
    $("authModal").classList.add("active");
}

function closeAuth() {
    $("authModal").classList.remove("active");
}

function renderAuthForm() {
    $("authContent").innerHTML = authMode === "login" ? `
        <form id="loginForm" class="auth-form">
            <h2>Welcome back!</h2>
            <p>Login to enjoy your favourite meals.</p>

            <input type="email" id="loginEmail" placeholder="Email address" required>
            <input type="password" id="loginPassword" placeholder="Password" required>

            <button class="btn btn-primary full-btn" type="submit">
                Login <i class="fa-solid fa-arrow-right"></i>
            </button>

            <div class="auth-switch">
                Don't have an account?
                <button type="button" onclick="openAuth('register')">Register</button>
            </div>
        </form>
    ` : `
        <form id="registerForm" class="auth-form">
            <h2>Create an account</h2>
            <p>Join FreshBite and discover delicious food.</p>

            <input type="text" id="registerName" placeholder="Full name" required>
            <input type="email" id="registerEmail" placeholder="Email address" required>
            <input type="tel" id="registerPhone" placeholder="Phone number"
                   pattern="[0-9]{10}" maxlength="10" required>
            <input type="password" id="registerPassword"
                   placeholder="Password (minimum 6 characters)"
                   minlength="6" required>

            <button class="btn btn-primary full-btn" type="submit">
                Create Account
            </button>

            <div class="auth-switch">
                Already registered?
                <button type="button" onclick="openAuth('login')">Login</button>
            </div>
        </form>
    `;

    const loginForm = $("loginForm");
    const registerForm = $("registerForm");

    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener("submit", handleRegister);
    }
}

function handleRegister(event) {
    event.preventDefault();

    const name = $("registerName").value.trim();
    const email = $("registerEmail").value.trim().toLowerCase();
    const phone = $("registerPhone").value.trim();
    const password = $("registerPassword").value;

    if (name.length < 2) {
        toast("Enter a valid name.", "error");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast("Enter a valid email.", "error");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        toast("Enter a valid 10-digit phone number.", "error");
        return;
    }

    if (users.some(user => user.email === email)) {
        toast("An account with this email already exists.", "error");
        return;
    }

    if (password.length < 6) {
        toast("Password must contain at least 6 characters.", "error");
        return;
    }

    const user = {
        id: makeId("USR"),
        name,
        email,
        phone,
        password,
        joined: new Date().toISOString()
    };

    users.push(user);
    saveData(STORAGE.users, users);

    loginUser(user);
    toast("Welcome to FreshBite, " + name + "!");
}

function handleLogin(event) {
    event.preventDefault();

    const email = $("loginEmail").value.trim().toLowerCase();
    const password = $("loginPassword").value;

    const user = users.find(item =>
        item.email === email && item.password === password
    );

    if (!user) {
        toast("Invalid email or password.", "error");
        return;
    }

    loginUser(user);
    toast("Login successful! Welcome back.");
}

function loginUser(user) {
    currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone
    };

    saveData(STORAGE.currentUser, currentUser);

    closeAuth();
    renderAccount();
    renderOrders();
}

function logout() {
    currentUser = null;
    localStorage.removeItem(STORAGE.currentUser);

    renderAccount();
    renderOrders();

    toast("You have been logged out.");
}

/* ===================== ACCOUNT ===================== */

function renderAccount() {
    if (!currentUser) {
        $("accountContent").innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-user"></i>
                <h3>Welcome to FreshBite</h3>
                <p>Login or create an account to manage your orders, addresses and favourites.</p>

                <button class="btn btn-primary"
                        onclick="openAuth('login')">
                    Login
                </button>

                <button class="btn btn-outline"
                        onclick="openAuth('register')">
                    Register
                </button>
            </div>
        `;
        return;
    }

    const userOrders = currentUserOrders();
    const savedAddresses = addresses.filter(item => item.userId === currentUser.id);

    $("accountContent").innerHTML = `
        <div class="account-header">
            <span class="eyebrow">MY PROFILE</span>
            <h2>Hello, ${escapeHTML(currentUser.name)}! 👋</h2>
            <p>${escapeHTML(currentUser.email)}</p>
        </div>

        <div class="account-dashboard">
            <div class="account-stat">
                <strong>${userOrders.length}</strong>
                <small>Total Orders</small>
            </div>

            <div class="account-stat">
                <strong>${wishlist.length}</strong>
                <small>Wishlist Items</small>
            </div>

            <div class="account-stat">
                <strong>${savedAddresses.length}</strong>
                <small>Saved Addresses</small>
            </div>
        </div>

        <h3>Profile Details</h3>

        <form id="profileForm" class="contact-form" style="margin-top:15px">
            <input id="profileName" value="${escapeHTML(currentUser.name)}"
                   placeholder="Full name" required>
            <input id="profilePhone" value="${escapeHTML(currentUser.phone || "")}"
                   placeholder="Phone number" maxlength="10">
            <input value="${escapeHTML(currentUser.email)}" disabled>
            <button class="btn btn-primary" type="submit">Update Profile</button>
        </form>

        <h3 style="margin-top:30px">Saved Addresses</h3>

        <div id="savedAddresses">
            ${savedAddresses.length ? savedAddresses.map(address => `
                <div class="order-card">
                    <p><strong>${escapeHTML(address.address)}</strong></p>
                    <p>${escapeHTML(address.pincode)} | ${escapeHTML(address.phone)}</p>
                    <button class="add-btn"
                            onclick="deleteAddress('${address.id}')">
                        Remove
                    </button>
                </div>
            `).join("") : "<p>No saved addresses yet.</p>"}
        </div>

        <form id="addressForm" class="contact-form" style="margin-top:15px">
            <h4>Add New Address</h4>
            <input id="newAddress" placeholder="Complete address" required>
            <input id="newPincode" placeholder="PIN code" maxlength="6" required>
            <input id="newPhone" placeholder="Phone number" maxlength="10" required>
            <button class="btn btn-outline" type="submit">Save Address</button>
        </form>

        <div class="account-actions">
            <a href="#orders" class="btn btn-outline">Order History</a>
            <a href="#wishlist" class="btn btn-outline">My Wishlist</a>
            <button class="btn btn-outline" onclick="logout()">Logout</button>
        </div>
    `;

    $("profileForm").addEventListener("submit", updateProfile);
    $("addressForm").addEventListener("submit", addAddress);
}

function updateProfile(event) {
    event.preventDefault();

    const name = $("profileName").value.trim();
    const phone = $("profilePhone").value.trim();

    if (name.length < 2) {
        toast("Enter a valid name.", "error");
        return;
    }

    if (phone && !/^[0-9]{10}$/.test(phone)) {
        toast("Enter a valid 10-digit phone number.", "error");
        return;
    }

    const user = users.find(item => item.id === currentUser.id);

    if (user) {
        user.name = name;
        user.phone = phone;
        saveData(STORAGE.users, users);
    }

    currentUser.name = name;
    currentUser.phone = phone;

    saveData(STORAGE.currentUser, currentUser);

    renderAccount();
    toast("Profile updated successfully!");
}

function addAddress(event) {
    event.preventDefault();

    const address = $("newAddress").value.trim();
    const pincode = $("newPincode").value.trim();
    const phone = $("newPhone").value.trim();

    if (!/^[0-9]{6}$/.test(pincode)) {
        toast("Enter a valid 6-digit PIN code.", "error");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        toast("Enter a valid 10-digit phone number.", "error");
        return;
    }

    addresses.push({
        id: makeId("ADR"),
        userId: currentUser.id,
        address,
        pincode,
        phone
    });

    saveData(STORAGE.addresses, addresses);
    renderAccount();
    toast("Address saved!");
}

function deleteAddress(id) {
    addresses = addresses.filter(item =>
        !(item.id === id && item.userId === currentUser.id)
    );

    saveData(STORAGE.addresses, addresses);
    renderAccount();
    toast("Address removed.");
}

/* ===================== CHECKOUT ===================== */

$("checkoutForm").addEventListener("submit", function(event) {
    event.preventDefault();

    if (!cart.length) {
        toast("Your cart is empty.", "error");
        return;
    }

    if (!currentUser) {
        toast("Please login before placing an order.", "error");
        openAuth("login");
        return;
    }

    const name = $("checkoutName").value.trim();
    const phone = $("checkoutPhone").value.trim();
    const email = $("checkoutEmail").value.trim();
    const pincode = $("checkoutPincode").value.trim();
    const address = $("checkoutAddress").value.trim();
    const deliveryTime = $("deliveryTime").value;
    const payment = document.querySelector('input[name="payment"]:checked').value;

    if (!/^[0-9]{10}$/.test(phone)) {
        toast("Enter a valid 10-digit phone number.", "error");
        return;
    }

    if (!/^[0-9]{6}$/.test(pincode)) {
        toast("Enter a valid 6-digit PIN code.", "error");
        return;
    }

    const user = users.find(item => item.id === currentUser.id);

    if (user) {
        user.name = name;
        user.phone = phone;
        saveData(STORAGE.users, users);
    }

    currentUser.name = name;
    currentUser.phone = phone;
    saveData(STORAGE.currentUser, currentUser);

    const order = {
        id: makeId("FB"),
        userId: currentUser.id,
        items: cart.map(cartItem => {
            const food = foodItems.find(item => item.id === cartItem.id);
            return {
                id: food.id,
                name: food.name,
                price: food.price,
                image: food.image,
                quantity: cartItem.quantity
            };
        }),
        subtotal: cartSubtotal(),
        discount: getDiscount(),
        deliveryFee: getDeliveryFee(),
        tax: getTax(),
        total: getGrandTotal(),
        coupon: activeCoupon,
        address: address,
        pincode: pincode,
        phone: phone,
        email: email,
        deliveryTime: deliveryTime,
        payment: payment,
        status: "Confirmed",
        date: new Date().toISOString(),
        reviewSubmitted: false
    };

    orders.unshift(order);
    persistOrders();

    const existingAddress = addresses.find(item =>
        item.userId === currentUser.id &&
        item.address.toLowerCase() === address.toLowerCase()
    );

    if (!existingAddress) {
        addresses.push({
            id: makeId("ADR"),
            userId: currentUser.id,
            address,
            pincode,
            phone
        });

        saveData(STORAGE.addresses, addresses);
    }

    cart = [];
    activeCoupon = null;
    persistCart();

    renderCart();
    renderAccount();
    renderOrders();
    renderTracking(order.id);

    toast("Order placed successfully!");

    $("tracking").scrollIntoView({ behavior: "smooth" });
});

/* ===================== ORDER HISTORY ===================== */

function renderOrders() {
    if (!currentUser) {
        $("ordersContent").innerHTML = emptyState(
            "fa-solid fa-receipt",
            "Login to view your orders",
            "Your previous orders will appear here."
        );
        return;
    }

    const userOrders = currentUserOrders();

    $("ordersContent").innerHTML = userOrders.length
        ? userOrders.map(order => `
            <div class="order-card">
                <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
                    <div>
                        <h3>Order #${escapeHTML(order.id)}</h3>
                        <p>${formatDate(order.date)}</p>
                    </div>

                    <span class="status-badge">${escapeHTML(order.status)}</span>
                </div>

                <p>${order.items.map(item =>
                    `${escapeHTML(item.name)} × ${item.quantity}`
                ).join(", ")}</p>

                <p><strong>Total: ${money(order.total)}</strong></p>

                <div class="account-actions">
                    <button class="btn btn-primary"
                            onclick="renderTracking('${order.id}')">
                        Track Order
                    </button>

                    <button class="btn btn-outline"
                            onclick="reorder('${order.id}')">
                        Reorder
                    </button>

                    ${order.status === "Confirmed" || order.status === "Preparing" ? `
                        <button class="btn btn-outline"
                                onclick="cancelOrder('${order.id}')">
                            Cancel Order
                        </button>
                    ` : ""}
                </div>
            </div>
        `).join("")
        : emptyState(
            "fa-solid fa-receipt",
            "No orders yet",
            "Your delicious journey starts here."
        );
}

function reorder(id) {
    const order = orders.find(item =>
        item.id === id && item.userId === currentUser?.id
    );

    if (!order) return;

    order.items.forEach(item => {
        const existing = cart.find(cartItem => cartItem.id === item.id);

        if (existing) {
            existing.quantity += item.quantity;
        } else {
            cart.push({
                id: item.id,
                quantity: item.quantity
            });
        }
    });

    activeCoupon = null;
    persistCart();
    renderCart();

    toast("Previous order added to cart!");
    $("cart").scrollIntoView({ behavior: "smooth" });
}

function cancelOrder(id) {
    const order = orders.find(item =>
        item.id === id && item.userId === currentUser?.id
    );

    if (!order) return;

    if (!confirm("Are you sure you want to cancel this order?")) return;

    order.status = "Cancelled";
    persistOrders();

    renderOrders();
    toast("Order cancelled.");
}

/* ===================== ORDER TRACKING ===================== */

function renderTracking(id) {
    const order = orders.find(item =>
        item.id === id && item.userId === currentUser?.id
    );

    if (!order) {
        $("trackingContent").innerHTML = emptyState(
            "fa-solid fa-location-dot",
            "No order selected",
            "Place an order to track your delivery."
        );
        $("tracking").scrollIntoView({ behavior: "smooth" });
        return;
    }

    if (order.status === "Cancelled") {
        $("trackingContent").innerHTML = `
            <div class="order-card">
                <h3>Order #${escapeHTML(order.id)}</h3>
                <span class="status-badge">Cancelled</span>
                <p>This order has been cancelled.</p>
            </div>
        `;

        $("tracking").scrollIntoView({ behavior: "smooth" });
        return;
    }

    const steps = [
        { name: "Confirmed", icon: "fa-solid fa-circle-check" },
        { name: "Preparing", icon: "fa-solid fa-kitchen-set" },
        { name: "On the Way", icon: "fa-solid fa-motorcycle" },
        { name: "Delivered", icon: "fa-solid fa-house-circle-check" }
    ];

    const currentIndex = steps.findIndex(step =>
        step.name === order.status
    );

    $("trackingContent").innerHTML = `
        <div class="order-card">
            <span class="eyebrow">YOUR ORDER</span>
            <h3>Order #${escapeHTML(order.id)}</h3>

            <p>Placed on ${formatDate(order.date)}</p>
            <p>Delivery: ${escapeHTML(order.deliveryTime)}</p>
            <p>Payment: ${escapeHTML(order.payment)}</p>
            <p>Total: <strong>${money(order.total)}</strong></p>

            <div class="tracking-steps">
                ${steps.map((step, index) => `
                    <div class="tracking-step ${index <= currentIndex ? "completed" : ""}">
                        <i class="${step.icon}"></i>
                        <strong>${step.name}</strong>
                    </div>
                `).join("")}
            </div>

            <p style="margin-top:25px">
                Current Status:
                <strong>${escapeHTML(order.status)}</strong>
            </p>

            ${order.status !== "Delivered" ? `
                <button class="btn btn-primary"
                        style="margin-top:15px"
                        onclick="advanceOrder('${order.id}')">
                    Simulate Next Delivery Stage
                    <i class="fa-solid fa-arrow-right"></i>
                </button>
            ` : ""}
        </div>
    `;

    $("tracking").scrollIntoView({ behavior: "smooth" });
}

function advanceOrder(id) {
    const order = orders.find(item =>
        item.id === id && item.userId === currentUser?.id
    );

    if (!order) return;

    const statuses = [
        "Confirmed",
        "Preparing",
        "On the Way",
        "Delivered"
    ];

    const index = statuses.indexOf(order.status);

    if (index < statuses.length - 1) {
        order.status = statuses[index + 1];
        persistOrders();

        renderTracking(id);
        renderOrders();

        toast("Order status updated: " + order.status);
    }
}

/* ===================== CUSTOMER REVIEWS ===================== */

const defaultReviews = [
    {
        name: "Priya S.",
        rating: 5,
        message: "Amazing food and quick delivery! Everything tasted fresh."
    },
    {
        name: "Rahul M.",
        rating: 5,
        message: "Beautiful experience. The food quality was excellent."
    },
    {
        name: "Meera K.",
        rating: 4,
        message: "Great variety and easy ordering experience. Loved it!"
    }
];

function renderReviews() {
    const allReviews = [...reviews, ...defaultReviews];

    $("reviewsContent").innerHTML = `
        ${allReviews.map(review => `
            <div class="review-card">
                <div class="review-stars">
                    ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}
                </div>
                <p>"${escapeHTML(review.message)}"</p>
                <strong>${escapeHTML(review.name)}</strong>
            </div>
        `).join("")}

        ${currentUser ? `
            <div class="review-card">
                <h3>Share your experience</h3>
                <form id="reviewForm" class="contact-form" style="margin-top:15px">
                    <select id="reviewRating">
                        <option value="5">★★★★★ - Excellent</option>
                        <option value="4">★★★★ - Very Good</option>
                        <option value="3">★★★ - Good</option>
                        <option value="2">★★ - Average</option>
                        <option value="1">★ - Poor</option>
                    </select>
                    <textarea id="reviewMessage"
                              placeholder="Write your review..."
                              required></textarea>
                    <button class="btn btn-primary" type="submit">
                        Submit Review
                    </button>
                </form>
            </div>
        ` : ""}
    `;

    if ($("reviewForm")) {
        $("reviewForm").addEventListener("submit", event => {
            event.preventDefault();

            const message = $("reviewMessage").value.trim();
            const rating = Number($("reviewRating").value);

            if (!message) return;

            reviews.unshift({
                name: currentUser.name,
                rating,
                message
            });

            saveData(STORAGE.reviews, reviews);
            renderReviews();

            toast("Thank you for your review!");
        });
    }
}

/* ===================== SEARCH ===================== */

function performSearch() {
    const query = $("globalSearch").value.trim().toLowerCase();

    if (!query) {
        toast("Enter something to search.", "error");
        return;
    }

    activeCategory = "All";
    activeDiet = "All";
    selectedRestaurantId = null;

    document.querySelectorAll("[data-diet]").forEach(button => {
        button.classList.toggle("active", button.dataset.diet === "All");
    });

    const matchingFoods = foodItems.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.tags.some(tag => tag.toLowerCase().includes(query))
    );

    const matchingRestaurants = restaurants.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.cuisine.toLowerCase().includes(query)
    );

    $("menuGrid").innerHTML = matchingFoods.length
        ? matchingFoods.map(createFoodCard).join("")
        : emptyState(
            "fa-solid fa-magnifying-glass",
            "No matching food found",
            "Try searching for pizza, burger, Indian or desserts."
        );

    if (matchingRestaurants.length) {
        $("restaurantGrid").innerHTML = matchingRestaurants.map(item => `
            <article class="restaurant-card">
                <img src="${item.image}" alt="${escapeHTML(item.name)}">
                <div class="restaurant-info">
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>${escapeHTML(item.description)}</p>
                    <button class="btn btn-primary"
                            onclick="openRestaurant(${item.id})">
                        View Menu
                    </button>
                </div>
            </article>
        `).join("");
    }

    $("searchPanel").classList.remove("active");
    $("menu").scrollIntoView({ behavior: "smooth" });
    updateWishlistButtons();
}

$("searchButton").addEventListener("click", performSearch);

$("globalSearch").addEventListener("keydown", event => {
    if (event.key === "Enter") performSearch();
});

$("searchToggle").addEventListener("click", () => {
    $("searchPanel").classList.toggle("active");
    if ($("searchPanel").classList.contains("active")) {
        $("globalSearch").focus();
    }
});

/* ===================== CONTACT FORM ===================== */

$("contactForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = $("contactName").value.trim();

    toast("Thank you " + name + "! Your message has been received.");

    this.reset();
});

/* ===================== ANNOUNCEMENT ===================== */

$("closeAnnouncement").addEventListener("click", () => {
    document.querySelector(".announcement").style.display = "none";
});

/* ===================== SPECIAL OFFER ===================== */

$("offerButton").addEventListener("click", () => {
    $("menu").scrollIntoView({ behavior: "smooth" });

    $("globalSearch").value = "";
    activeCategory = "All";
    activeDiet = "All";

    document.querySelectorAll("[data-diet]").forEach(button => {
        button.classList.toggle("active", button.dataset.diet === "All");
    });

    renderCategories();
    renderFood();

    toast("Use FRESH10 for 10% off or BITE20 on orders above ₹499!");
});

/* ===================== MOBILE MENU ===================== */

$("menuToggle").addEventListener("click", () => {
    $("navLinks").classList.toggle("active");

    const icon = $("menuToggle").querySelector("i");

    icon.className = $("navLinks").classList.contains("active")
        ? "fa-solid fa-xmark"
        : "fa-solid fa-bars";
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        $("navLinks").classList.remove("active");
        $("menuToggle").querySelector("i").className = "fa-solid fa-bars";
    });
});

/* ===================== AUTH MODAL ===================== */

$("closeAuth").addEventListener("click", closeAuth);

$("authModal").addEventListener("click", event => {
    if (event.target === $("authModal")) closeAuth();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeAuth();
});

/* ===================== DARK MODE ===================== */

function applyTheme() {
    const dark = localStorage.getItem(STORAGE.theme) === "dark";

    document.body.classList.toggle("dark-mode", dark);

    $("themeToggle").innerHTML = dark
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-regular fa-moon"></i>';
}

$("themeToggle").addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark-mode");

    localStorage.setItem(STORAGE.theme, dark ? "dark" : "light");

    applyTheme();
    toast(dark ? "Dark mode enabled." : "Light mode enabled.");
});

/* ===================== BACK TO TOP ===================== */

window.addEventListener("scroll", () => {
    $("backToTop").classList.toggle("show", window.scrollY > 400);
});

$("backToTop").addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

/* ===================== NAVIGATION HIGHLIGHT ===================== */

const navSections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-links a");

window.addEventListener("scroll", () => {
    let current = "home";

    navSections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 150) {
            current = section.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + current
        );
    });
});

/* ===================== INITIALIZATION ===================== */

function initializeFreshBite() {
    applyTheme();

    renderCategories();
    renderFood();
    renderRestaurants();
    renderCart();
    renderWishlist();
    renderAccount();
    renderOrders();
    renderReviews();

    if (currentUser) {
        const latestOrder = currentUserOrders()[0];

        if (latestOrder) {
            $("trackingContent").innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-motorcycle"></i>
                    <h3>Your latest order</h3>
                    <p>Order #${escapeHTML(latestOrder.id)}</p>
                    <button class="btn btn-primary"
                            onclick="renderTracking('${latestOrder.id}')">
                        Track Now
                    </button>
                </div>
            `;
        }
    }

    console.log("FreshBite initialized successfully!");
}

initializeFreshBite();
