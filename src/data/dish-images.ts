/**
 * Photos of the finished dishes, keyed by dish id.
 *
 * Drop a photo in public/dishes/<dish-id>.jpg and add the line here, for
 * example: "kashmir-rogan-josh": "/dishes/kashmir-rogan-josh.jpg".
 * A dish without a photo shows the 3D plate on the kitchen counter instead.
 */
export const DISH_IMAGES: Record<string, string> = {};

export function dishImage(dishId: string): string | null {
  return DISH_IMAGES[dishId] ?? null;
}
