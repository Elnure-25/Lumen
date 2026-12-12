
const menuBtn = document.getElementById("mobile-menu-btn");
const mobileMenu = document.getElementById("mobile-menu");

const productsContainer = document.getElementById("products-container");


if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("hidden");
    });
}


const fallbackProducts = [
    {
        id: "audio-1",
        title: "LUMEN Quantum X9 Headphones",
        description: "Premium wireless headphones with immersive sound and comfortable design.",
        price: 149,
        rating: 4.9,
        thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
    },
    {
        id: "audio-2",
        title: "LUMEN Air Buds Pro",
        description: "Compact wireless earbuds with clear audio and a modern charging case.",
        price: 89,
        rating: 4.8,
        thumbnail: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600"
    },
    {
        id: "audio-3",
        title: "LUMEN Sound Pro Speaker",
        description: "Portable speaker delivering rich sound for your everyday listening.",
        price: 119,
        rating: 4.7,
        thumbnail: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600"
    }
];


async function getProducts() {
    if (!productsContainer) return;

    try {
        productsContainer.innerHTML = `
            <p class="col-span-full text-center text-gray-400">
                Loading audio products...
            </p>
        `;

        const searches = [
            "airpods",
            "headphones",
            "earbuds",
            "speaker"
        ];

        const results = await Promise.all(
            searches.map(async search => {
                const response = await fetch(
                    `https://dummyjson.com/products/search?q=${search}&limit=30`
                );

                if (!response.ok) {
                    throw new Error("API request failed");
                }

                const data = await response.json();

                return data.products;
            })
        );

        const audioKeywords =
            /airpods|earbuds|earphones|headphones|headset|speaker|audio|sound/i;

        const apiProducts = results
            .flat()
            .filter(product =>
                audioKeywords.test(
                    `${product.title} ${product.description}`
                )
            );

        const uniqueProducts = [
            ...new Map(
                apiProducts.map(product => [
                    product.id,
                    product
                ])
            ).values()
        ];

        const finalProducts = uniqueProducts.slice(0, 3);


        for (const product of fallbackProducts) {
            if (finalProducts.length >= 3) break;

            finalProducts.push(product);
        }

        displayProducts(finalProducts);

    } catch (error) {
        console.error("API Error:", error);


        displayProducts(fallbackProducts);
    }
}


function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


function displayProducts(products) {
    productsContainer.innerHTML = "";

    products.forEach((product, index) => {
        const card = document.createElement("div");

        card.className = `
            product-card
            relative
            flex
            min-h-[600px]
            flex-col
            overflow-hidden
            rounded-3xl
            border
            border-white/10
            bg-gradient-to-br
            from-slate-950
            via-gray-900
            to-indigo-950
            p-6
            shadow-2xl
            transition-all
            duration-300
        `;

        const image = product.thumbnail || "";

        card.innerHTML = `
            <div class="absolute right-0 top-0 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl"></div>

            <div class="relative z-10 flex items-center justify-between mb-5">
                <span class="text-xs uppercase tracking-[3px] text-indigo-300">
                    LUMEN AUDIO
                </span>

                <span class="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-300">
                    0${index + 1}
                </span>
            </div>

            <div class="relative z-10 flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-white/5 mb-6">
                <img
                    src="${escapeHTML(image)}"
                    alt="${escapeHTML(product.title)}"
                    class="h-full w-full object-contain p-5 transition duration-500 hover:scale-110"
                    onerror="this.style.display='none'"
                >
            </div>

            <div class="relative z-10 flex flex-1 flex-col">

                <h3 class="mb-3 text-xl font-bold text-white">
                    ${escapeHTML(product.title)}
                </h3>

                <p class="mb-5 text-sm leading-relaxed text-gray-400">
                    ${escapeHTML(product.description)}
                </p>

                <div class="mt-auto">

                    <div class="mb-5 flex items-center justify-between">
                        <span class="text-2xl font-bold text-white">
                            $${Number(product.price).toFixed(2)}
                        </span>

                        <span class="text-sm text-yellow-400">
                            ★ ${product.rating}
                        </span>
                    </div>

                    <button
                        class="add-to-cart w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500"
                        data-name="${escapeHTML(product.title)}"
                    >
                        Add to Cart
                    </button>

                </div>
            </div>
        `;

        productsContainer.appendChild(card);
    });
}

if (productsContainer) {

    productsContainer.addEventListener("mousemove", event => {
        const card = event.target.closest(".product-card");

        if (!card) return;

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateX = (y - rect.height / 2) / 30;
        const rotateY = (rect.width / 2 - x) / 30;

        card.style.transform = `
            perspective(1000px)
            rotateX(${rotateX}deg)
            rotateY(${rotateY}deg)
        `;
    });


    productsContainer.addEventListener("mouseleave", () => {
        document.querySelectorAll(".product-card").forEach(card => {
            card.style.transform = `
                perspective(1000px)
                rotateX(0deg)
                rotateY(0deg)
            `;
        });
    });

    productsContainer.addEventListener("click", event => {
        const button = event.target.closest(".add-to-cart");

        if (!button) return;

        const productName = button.dataset.name;

        alert(`${productName} added to your cart!`);

        button.textContent = "Added ✓";

        button.classList.remove("bg-indigo-600");
        button.classList.add("bg-green-600");

        button.disabled = true;
    });

}
getProducts();
