export function homepageCategories(categories = []) {
  return (Array.isArray(categories) ? categories : [])
    .filter((category) => category?.showOnHome !== false);
}
