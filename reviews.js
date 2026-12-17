export function summarizeReviews(reviews, productId) {
  const productReviews = reviews.filter(
    (review) => review.productId === productId,
  );
  const reviewCount = productReviews.length;

  if (reviewCount === 0) {
    return {
      averageRating: null,
      starRating: 0,
      reviewCount,
    };
  }

  const average =
    productReviews.reduce((sum, review) => sum + review.rating, 0) /
    reviewCount;

  return {
    averageRating: Math.round(average * 10) / 10,
    starRating: Math.round(average * 2) / 2,
    reviewCount,
  };
}
