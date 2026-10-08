const productContainer = document.getElementById("productContainer");

let products = [];

// LOAD PRODUCTS FROM BACKEND
async function loadProducts() {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login to view products.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/products`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to load products.");
            return;
        }

        products = data.products;

        displayProducts(products);

    } catch (error) {
        console.error("Product loading error:", error);
        alert("Unable to connect to CircuitHub server.");
    }
}


// DISPLAY PRODUCTS
function displayProducts(productList) {
    productContainer.innerHTML = "";

    if (productList.length === 0) {
        productContainer.innerHTML = `
            <p style="text-align:center;">
                No products available.
            </p>
        `;
        return;
    }

    productList.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img
                src="${product.image}"
                alt="${product.name}"
                onerror="this.src='images/default-component.jpg'"
            >

            <h2>${product.name}</h2>

            <div class="product-category">
                ${product.category}
            </div>

            <div class="product-price">
                ₹${product.price}
            </div>

            <div class="seller-info">
                Seller: ${product.seller}<br>
                Department: ${product.department}<br>
                Year: ${product.year}
            </div>

            <button
                class="contact-btn"
                onclick="contactSeller('${product._id}')"
            >
                Contact Seller
            </button>
        `;

        productContainer.appendChild(card);
    });
}


// SEARCH + CATEGORY FILTER
function filterProducts() {

    const searchText =
        document.getElementById("searchInput").value.toLowerCase();

    const selectedCategory =
        document.getElementById("categoryFilter").value;

    const filteredProducts = products.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);
}


// SEARCH EVENTS
document.getElementById("searchInput").addEventListener(
    "input",
    filterProducts
);

document.getElementById("categoryFilter").addEventListener(
    "change",
    filterProducts
);


// CONTACT SELLER
async function contactSeller(productId) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login to contact the seller.");
        window.location.href = "login.html";
        return;
    }

    const message = prompt(
        "Enter a message for the seller:",
        "Hi, I am interested in buying this component."
    );

    if (message === null) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/buy-requests`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    productId: productId,
                    message: message.trim()
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(
                data.message ||
                "Unable to send buy request."
            );
            return;
        }

        alert(
            "Buy request sent successfully!"
        );

    } catch (error) {

        console.error(
            "Buy request error:",
            error
        );

        alert(
            "Unable to connect to CircuitHub server."
        );
    }
}


// START
loadProducts();