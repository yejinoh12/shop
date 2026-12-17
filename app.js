import { filterProducts } from "./search.js";
import {
  addItem,
  removeItem,
  setQuantity,
  summarize,
} from "./cart.js";
import { summarizeReviews } from "./reviews.js";
import { loadCart, saveCart } from "./storage.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const cartToggle = document.querySelector("#cart-toggle");
const cartDialog = document.querySelector("#cart-dialog");
const cartDialogClose = document.querySelector("#cart-dialog-close");
const cartFeedback = document.querySelector("#cart-feedback");
const cartFeedbackMessage = document.querySelector("#cart-feedback-message");
const cartFeedbackGo = document.querySelector("#cart-feedback-go");
const cartFeedbackClose = document.querySelector("#cart-feedback-close");
const reviewDialog = document.querySelector("#review-dialog");
const reviewDialogTitle = document.querySelector("#review-dialog-title");
const reviewDialogSummary = document.querySelector("#review-dialog-summary");
const reviewDialogList = document.querySelector("#review-dialog-list");
const reviewDialogClose = document.querySelector("#review-dialog-close");
const heroImage = document.querySelector("#hero-image");
const heroCarouselPrevious = document.querySelector("#hero-carousel-previous");
const heroCarouselNext = document.querySelector("#hero-carousel-next");
const heroCarouselStatus = document.querySelector("#hero-carousel-status");
const state = { cart: [] };
let products = [];
let reviews = [];

const scrollRevealObserver =
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries, observer) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
      )
    : null;

function revealOnScroll(element, delay = 0) {
  if (!element || !scrollRevealObserver) return;
  element.classList.add("scroll-reveal");
  element.style.setProperty("--scroll-reveal-delay", `${delay}ms`);
  scrollRevealObserver.observe(element);
}

revealOnScroll(document.querySelector(".products-section"));
revealOnScroll(document.querySelector(".about-section"));

function initializeHeroCarousel(availableProducts) {
  const featuredProductIds = new Set(["P01", "P02", "P03"]);
  const slides = [
    { src: heroImage.getAttribute("src"), alt: heroImage.alt },
    ...availableProducts
      .filter(
        (product) =>
          featuredProductIds.has(product.id) &&
          typeof product.image === "string" &&
          product.image,
      )
      .map((product) => ({
        src: `./${product.image}`,
        alt: `${product.name} 상품 사진`,
      })),
  ];
  let currentIndex = 0;

  const showSlide = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    heroImage.classList.toggle("hero-image--product", currentIndex > 0);
    heroImage.src = slides[currentIndex].src;
    heroImage.alt = slides[currentIndex].alt;
    heroCarouselStatus.textContent = `${currentIndex + 1} / ${slides.length}`;
  };

  heroCarouselPrevious.addEventListener("click", () =>
    showSlide(currentIndex - 1),
  );
  heroCarouselNext.addEventListener("click", () =>
    showSlide(currentIndex + 1),
  );
  showSlide(currentIndex);
}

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
      update(() => setQuantity(state.cart, item.productId, Number(quantityInput.value)));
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

  if (rows.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "장바구니가 비어 있어요.";
    rows.push(emptyMessage);
  }

  cartList.replaceChildren(...rows);
  const { subtotal, shipping, payable } = summarize(state.cart, products);
  const itemCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  const formattedPayable = `${payable.toLocaleString("ko-KR")}원`;
  cartToggle.textContent = `장바구니(${itemCount})`;
  cartToggle.setAttribute(
    "aria-label",
    `장바구니 열기, 상품 ${itemCount}개`,
  );
  summary.textContent =
    state.cart.length === 0
      ? ""
      : `소계 ${subtotal.toLocaleString("ko-KR")}원 · ` +
        `배송비 ${shipping.toLocaleString("ko-KR")}원 · ` +
        `합계 ${formattedPayable}`;
}

function openReviewDialog(product, reviewStats) {
  const productReviews = reviews
    .filter((review) => review.productId === product.id)
    .slice()
    .sort((first, second) =>
      second.createdAt.localeCompare(first.createdAt),
    );

  reviewDialogTitle.textContent = "후기";
  reviewDialogSummary.textContent =
    reviewStats.averageRating === null
      ? `평점 없음 · 후기 ${reviewStats.reviewCount}건`
      : `평균 ${reviewStats.averageRating.toFixed(1)}점 · 후기 ${reviewStats.reviewCount}건`;

  const reviewItems = productReviews.map((review) => {
    const item = document.createElement("li");
    item.className = "review-dialog-item";

    const metadata = document.createElement("p");
    metadata.className = "review-dialog-meta";
    metadata.textContent = `평점 ${review.rating.toFixed(1)}점 · ${review.createdAt}`;

    const comment = document.createElement("p");
    comment.className = "review-dialog-comment";
    comment.textContent = review.comment;

    item.append(metadata, comment);
    return item;
  });

  if (reviewItems.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "review-dialog-empty";
    emptyMessage.textContent = "아직 등록된 후기가 없습니다.";
    reviewItems.push(emptyMessage);
  }

  reviewDialogList.replaceChildren(...reviewItems);
  reviewDialog.showModal();
}

reviewDialogClose.addEventListener("click", () => reviewDialog.close());
reviewDialog.addEventListener("click", (event) => {
  if (event.target === reviewDialog) {
    reviewDialog.close();
  }
});

cartToggle.addEventListener("click", () => {
  cartFeedback.hidden = true;
  cartDialog.showModal();
});
cartDialogClose.addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) {
    cartDialog.close();
  }
});
cartFeedbackGo.addEventListener("click", () => {
  cartFeedback.hidden = true;
  cartDialog.showModal();
});
cartFeedbackClose.addEventListener("click", () => {
  cartFeedback.hidden = true;
});

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    message.textContent =
      `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
    renderCart();
    return false;
  }

  saveCart(localStorage, state.cart);
  message.textContent = "";
  renderCart();
  return true;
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
      if (product.name === "휴대폰 거치대") {
        const photoFrame = document.createElement("div");
        photoFrame.className = "product-photo-frame";
        image.classList.add("product-photo--stand");
        photoFrame.append(image);
        card.append(photoFrame);
      } else {
        card.append(image);
      }
    }

    const info = document.createElement("div");
    info.className = "product-info";

    const id = document.createElement("p");
    id.className = "product-id";
    id.textContent = typeof product.id === "string" ? product.id : "";

    const name = document.createElement("h3");
    name.textContent =
      typeof product.name === "string" ? product.name : "";

    const reviewStats = summarizeReviews(reviews, product.id);
    const reviewSummary = document.createElement("button");
    reviewSummary.className = "product-review-summary";
    reviewSummary.type = "button";
    const stars = document.createElement("span");
    stars.className = "product-review-stars";
    stars.setAttribute("aria-hidden", "true");

    if (reviewStats.averageRating !== null) {
      for (let index = 0; index < 5; index += 1) {
        const star = document.createElement("span");
        const fill = reviewStats.starRating - index;
        star.className = "product-review-star";
        star.textContent = "★";
        star.classList.add(
          fill >= 1 ? "is-full" : fill >= 0.5 ? "is-half" : "is-empty",
        );
        stars.append(star);
      }
      reviewSummary.append(stars);
    }

    const average = document.createElement("span");
    average.className = "product-review-average";
    average.textContent =
      reviewStats.averageRating === null
        ? "평점 없음"
        : reviewStats.averageRating.toFixed(1);

    const reviewCount = document.createElement("span");
    reviewCount.className = "product-review-count";
    reviewCount.textContent = `(${reviewStats.reviewCount})`;
    reviewSummary.append(average, reviewCount);
    const productName =
      typeof product.name === "string" ? product.name : "상품";
    const ratingLabel =
      reviewStats.averageRating === null
        ? "평점 없음"
        : `평점 ${reviewStats.averageRating.toFixed(1)}점`;
    reviewSummary.setAttribute(
      "aria-label",
      `${productName} 리뷰 자세히 보기, ${ratingLabel}, 후기 ${reviewStats.reviewCount}건`,
    );
    reviewSummary.addEventListener("click", () =>
      openReviewDialog(product, reviewStats),
    );

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "장바구니 담기";
    button.addEventListener("click", () => {
      if (update(() => addItem(state.cart, product.id, 1))) {
        cartFeedbackMessage.textContent = "상품을 장바구니에 담았어요.";
        cartFeedback.hidden = false;
      }
    });

    const purchaseRow = document.createElement("div");
    purchaseRow.className = "product-purchase-row";
    purchaseRow.append(price, button);

    info.append(id, name, reviewSummary, purchaseRow);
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
    throw new Error(
      `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`,
    );
  }

  const productData = await response.json();
  if (!Array.isArray(productData)) {
    throw new Error("상품 데이터 형식이 올바르지 않습니다.");
  }

  const isValidProduct = (product) =>
    product &&
    Number.isInteger(product.price) &&
    product.price >= 0;
  const validProducts = productData.filter(isValidProduct);
  products = validProducts;
  initializeHeroCarousel(validProducts);

  const reviewsResponse = await fetch("./reviews.json");
  if (!reviewsResponse.ok) {
    throw new Error(
      `후기 데이터를 불러오지 못했습니다. (HTTP ${reviewsResponse.status})`,
    );
  }

  const reviewsData = await reviewsResponse.json();
  const isValidReview = (review) =>
    review &&
    typeof review.id === "string" &&
    products.some((product) => product.id === review.productId) &&
    typeof review.rating === "number" &&
    Number.isInteger(review.rating * 2) &&
    review.rating >= 0.5 &&
    review.rating <= 5 &&
    typeof review.comment === "string" &&
    typeof review.createdAt === "string";

  if (!Array.isArray(reviewsData) || !reviewsData.every(isValidReview)) {
    throw new Error("후기 데이터 형식이 올바르지 않습니다.");
  }
  reviews = reviewsData;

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
} catch (error) {
  console.error(error);
  message.textContent =
    error instanceof Error
      ? error.message
      : "상품 또는 후기 데이터를 불러오지 못했습니다.";
}
