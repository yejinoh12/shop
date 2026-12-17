# 바람상점

## 소개

바람상점은 교육용 쇼핑몰입니다. 상품 목록에서 평균 평점과 후기 수를 확인하고, 리뷰 요약을 눌러 후기 내용을 볼 수 있습니다. 로그인 없이 장바구니에 상품을 담을 수 있으며 장바구니는 브라우저에 저장됩니다. 헤더의 장바구니 버튼을 누르면 장바구니 패널이 열리고, 상품을 담으면 장바구니로 이동하거나 알림을 닫을 수 있습니다. 실제 결제 기능은 없으며 개인정보를 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `.env.example` | 환경 변수 예시 파일입니다. |
| `.github/copilot-instructions.md` | Copilot에게 프로젝트의 규칙과 작업 방식을 안내합니다. |
| `.github/workflows/ci.yml` | 푸시와 PR에서 테스트를 실행하고, `main` 푸시에서 테스트가 통과하면 배포합니다. |
| `.gitignore` | Git에 올리지 않을 `.env`와 `node_modules`를 지정합니다. |
| `app.js` | 상품별 후기 요약·상세 보기와 장바구니 화면을 처리합니다. |
| `cart.js` | 장바구니 수량을 검증하고 가격과 배송비를 계산합니다. |
| `docs/비밀값_점검표.md` | 저장소의 비밀값 점검 내용을 기록합니다. |
| [`docs/장애보고서_v2.md`](docs/장애보고서_v2.md) | v2 수량 입력 장애와 조치, 재검증 내용을 기록합니다. |
| `images/mug.png` | 머그컵 상품 이미지입니다. |
| `images/note.png` | 노트 상품 이미지입니다. |
| `images/pouch.png` | 파우치 상품 이미지입니다. |
| `images/shop.png` | 히어로 영역의 상점 상품 모음 이미지입니다. |
| `index.html` | 쇼핑몰 페이지의 HTML 구조를 담고 있습니다. |
| `package.json` | 프로젝트의 `npm start`와 `npm test` 명령을 정의합니다. |
| `products.json` | 상품 ID, 이름, 가격, 이미지 정보를 담고 있습니다. |
| `reviews.json` | 상품 ID와 연결된 예시 후기 30건을 담고 있습니다. |
| `reviews.js` | 상품별 평균 평점, 반 별점, 후기 수를 계산합니다. |
| `search.js` | 상품 이름 검색을 처리합니다. |
| `storage.js` | 브라우저 저장소에 장바구니를 저장하고 다시 불러옵니다. |
| `style.css` | 쇼핑몰 화면의 모양을 지정합니다. |
| `tests/cart.test.mjs` | 장바구니와 가격 계산을 테스트합니다. |
| `tests/reviews.test.mjs` | 상품별 평균 평점과 후기 수를 테스트합니다. |
| `tests/search.test.mjs` | 상품 검색을 테스트합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 복원을 테스트합니다. |
| `README.md` | 프로젝트 소개와 준비, 실행, 테스트 방법을 안내합니다. |

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청합니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 터미널에서 다음 명령을 실행하고, 터미널에 표시된 로컬 서버 주소를 브라우저에서 엽니다.

```powershell
npm start
```

`index.html`을 더블클릭해서 열지 마세요.

## 테스트

터미널에서 다음 명령을 실행합니다.

```powershell
npm test
```

PowerShell에서 실행이 막히면 다음 명령을 사용합니다. 테스트는 22개입니다.

```powershell
npm.cmd test
```

## 배포

[바람상점 배포 주소](https://yejinoh12.github.io/shop/)

## 장애 사례

[v2 장애 보고서](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 브라우저에 표시되는 합계는 보여 주기용이며, 실제 서비스에서는 서버에서 금액을 다시 계산해야 합니다.
