import { filterProducts } from "./search.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");

function renderProducts(products) {
  const cards = products.map((product) => {
    const item = document.createElement("li");
    const card = document.createElement("article");
    card.className = "product-card";

    if (typeof product.image === "string" && product.image) {
      const image = document.createElement("img");
      image.className = "product-photo";
      image.src = `./${product.image}`;
      image.alt = `${typeof product.name === "string" ? product.name : ""} 상품 사진`;
      card.append(image);
    }

    const info = document.createElement("div");
    info.className = "product-info";

    const id = document.createElement("p");
    id.className = "product-id";
    id.textContent = typeof product.id === "string" ? product.id : "";

    const name = document.createElement("h3");
    name.textContent =
      typeof product.name === "string" ? product.name : "";

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${name.textContent} 담기`;

    info.append(id, name, price, button);
    card.append(info);
    item.append(card);
    return item;
  });

  productList.replaceChildren(...cards);
}

try {
  const response = await fetch("./products.json");
  if (!response.ok) {
    message.textContent =
      `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
  } else {
    const products = await response.json();
    if (!Array.isArray(products)) {
      message.textContent = "상품 데이터 형식이 올바르지 않습니다.";
    } else {
      const isValidProduct = (product) =>
        product &&
        Number.isInteger(product.price) &&
        product.price >= 0;
      const validProducts = products.filter(isValidProduct);

      const showSearchResults = () => {
        const matchingProducts = filterProducts(products, searchInput.value)
          .filter(isValidProduct);
        renderProducts(matchingProducts);
        message.textContent =
          matchingProducts.length === 0
            ? "검색 결과가 없습니다. 검색 초기화를 누르면 전체 상품이 보입니다."
            : "";
      };

      searchInput.addEventListener("input", showSearchResults);
      resetButton.addEventListener("click", () => {
        searchInput.value = "";
        message.textContent =
          validProducts.length === 0 ? "등록된 상품이 없습니다." : "";
        renderProducts(validProducts);
      });

      if (validProducts.length === 0) {
        message.textContent = "등록된 상품이 없습니다.";
      } else {
        renderProducts(validProducts);
      }
    }
  }
} catch (error) {
  console.error(error);
  message.textContent = "상품 데이터를 불러오지 못했습니다.";
}
