import { filterProducts } from "./search.js";
import {
  addItem,
  removeItem,
  summarize,
} from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const state = { cart: [] };
let products = [];

function renderCart() {
  const rows = state.cart.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    const name = product.name;
    const row = document.createElement("li");
    row.className = "cart-item";
    const productInfo = document.createElement("div");
    productInfo.className = "cart-item-info";
    const productName = document.createElement("span");
    productName.className = "cart-product-name";
    productName.textContent = name;
    const productPrice = document.createElement("span");
    productPrice.className = "cart-product-price";
    productPrice.textContent = `${product.price.toLocaleString("ko-KR")}원`;
    productInfo.append(productName, productPrice);

    const actions = document.createElement("div");
    actions.className = "cart-item-actions";
    const quantityLabel = document.createElement("label");
    quantityLabel.className = "cart-quantity-label";
    quantityLabel.textContent = "수량";
    const quantityInput = document.createElement("input");
    quantityInput.className = "cart-quantity-input";
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.max = "99";
    quantityInput.step = "1";
    quantityInput.value = String(item.quantity);
    quantityLabel.append(quantityInput);
    quantityInput.addEventListener("change", () => {
      update(() => {
        item.quantity = parseInt(quantityInput.value, 10);
        return state.cart;
      });
    });

    const removeButton = document.createElement("button");
    removeButton.className = "cart-remove-button";
    removeButton.type = "button";
    removeButton.textContent = "삭제";
    removeButton.addEventListener("click", () => {
      update(() => removeItem(state.cart, item.productId));
    });

    actions.append(quantityLabel, removeButton);
    row.append(productInfo, actions);
    return row;
  });

  cartList.replaceChildren(...rows);
  const { subtotal, shipping, payable } = summarize(state.cart, products);
  summary.textContent =
    `소계 ${subtotal.toLocaleString("ko-KR")}원 · ` +
    `배송비 ${shipping.toLocaleString("ko-KR")}원 · ` +
    `합계 ${payable.toLocaleString("ko-KR")}원`;
}

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    message.textContent =
      `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
    renderCart();
    return;
  }

  saveCart(localStorage, state.cart);
  message.textContent = "";
  renderCart();
}

renderCart();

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
    button.addEventListener("click", () => {
      update(() => addItem(state.cart, product.id, 1));
    });

    info.append(id, name, price, button);
    card.append(info);
    item.append(card);
    return item;
  });

  productList.replaceChildren(...cards);
  count.textContent = `상품 ${products.length}개`;
}

try {
  const response = await fetch("./products.json");
  if (!response.ok) {
    message.textContent =
      `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
  } else {
    const productData = await response.json();
    if (!Array.isArray(productData)) {
      message.textContent = "상품 데이터 형식이 올바르지 않습니다.";
    } else {
      const isValidProduct = (product) =>
        product &&
        Number.isInteger(product.price) &&
        product.price >= 0;
      const validProducts = productData.filter(isValidProduct);
      products = validProducts;
      const restoredCart = loadCart(localStorage, products);
      state.cart = restoredCart.cart;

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

      if (restoredCart.warning) {
        message.textContent = restoredCart.warning;
      }
      renderCart();
    }
  }
} catch (error) {
  console.error(error);
  message.textContent = "상품 데이터를 불러오지 못했습니다.";
}
