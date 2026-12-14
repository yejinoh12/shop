const productList = document.querySelector("#product-list");
const productCardTemplate = document.querySelector("#product-card-template");
const productImages = {
  P01: "./images/mug.png",
  P02: "./images/pouch.png",
  P03: "./images/note.png",
};

try {
  const response = await fetch("./products.json");
  if (!response.ok) {
    throw new Error(`상품 정보를 불러오지 못했습니다. (${response.status})`);
  }

  const products = await response.json();
  if (!Array.isArray(products)) {
    throw new Error("상품 정보 형식이 올바르지 않습니다.");
  }

  const cards = products.map((product) => {
    const card = productCardTemplate.content.cloneNode(true);
    const imagePath = productImages[product.id];
    if (!imagePath) {
      throw new Error(`상품 이미지가 없습니다: ${product.id}`);
    }

    const image = card.querySelector(".product-photo");
    image.src = imagePath;
    image.alt = `${product.name} 상품 사진`;

    const id = card.querySelector(".product-id");
    id.textContent = product.id;

    const name = card.querySelector("h3");
    name.textContent = product.name;

    const price = card.querySelector(".product-price");
    price.textContent = `${Number(product.price).toLocaleString("ko-KR")}원`;

    return card;
  });

  productList.replaceChildren(...cards);
} catch (error) {
  console.error(error);
  const message = document.createElement("p");
  message.className = "error-message";
  message.textContent =
    "상품을 불러오지 못했어요. 잠시 후 다시 방문해 주세요.";
  productList.replaceChildren(message);
}
