const products = [
    {
        name: "Arduino Uno",
        category: "Arduino",
        price: 450,
        seller: "Student Seller",
        department: "CSE",
        year: "2nd Year",
        image: "images/arduino.jpg"
    },
    {
        name: "Ultrasonic Sensor",
        category: "Sensors",
        price: 120,
        seller: "Student Seller",
        department: "ENTC",
        year: "2nd Year",
        image: "images/ultrasonic.jpg"
    },
    {
        name: "Jumper Wires",
        category: "Components",
        price: 80,
        seller: "Student Seller",
        department: "CSE",
        year: "2nd Year",
        image: "images/jumper-wires.jpg"
    }
];

const productContainer = document.getElementById("productContainer");

function displayProducts(productList) {

    productContainer.innerHTML = "";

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

            <button class="contact-btn" onclick="contactSeller('${product.seller}')">
                Contact Seller
            </button>
        `;

        productContainer.appendChild(card);
    });
}

displayProducts(products);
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


document.getElementById("searchInput").addEventListener(
    "input",
    filterProducts
);

document.getElementById("categoryFilter").addEventListener(
    "change",
    filterProducts
);
function contactSeller(sellerName) {
    alert("You can contact " + sellerName + " through CircuitHub.");
}