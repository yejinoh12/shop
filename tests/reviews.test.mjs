import test from "node:test";
import assert from "node:assert/strict";

import { summarizeReviews } from "../reviews.js";

test("상품별 평균 평점과 반 별점, 후기 수를 계산", () => {
  const reviews = [
    { productId: "P01", rating: 4.5 },
    { productId: "P01", rating: 4 },
    { productId: "P02", rating: 5 },
  ];

  assert.deepEqual(summarizeReviews(reviews, "P01"), {
    averageRating: 4.3,
    starRating: 4.5,
    reviewCount: 2,
  });
});

test("후기가 없는 상품은 평균 평점 없이 0건으로 표시", () => {
  assert.deepEqual(summarizeReviews([], "P99"), {
    averageRating: null,
    starRating: 0,
    reviewCount: 0,
  });
});
