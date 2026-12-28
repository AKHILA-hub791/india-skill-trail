/**
 * Photos of the finished dishes, keyed by dish id.
 *
 * Drop a photo in public/dishes/<dish-id>.jpg and add the line here, for
 * example: "kashmir-rogan-josh": "/dishes/kashmir-rogan-josh.jpg".
 * A dish without a photo shows the 3D plate on the kitchen counter instead.
 */
export const DISH_IMAGES: Record<string, string> = {
  "kashmir-rogan-josh": "/dishes/kashmir-rogan-josh.jpg",
  "kashmir-1": "/dishes/kashmir-1.jpg",
  "kashmir-2": "/dishes/kashmir-2.jpg",
  "kashmir-3": "/dishes/kashmir-3.jpg",
  "kashmir-4": "/dishes/kashmir-4.jpg",
  "himachal-pradesh-0": "/dishes/himachal-pradesh-0.jpg",
  "himachal-pradesh-1": "/dishes/himachal-pradesh-1.jpg",
  "himachal-pradesh-2": "/dishes/himachal-pradesh-2.jpg",
  "himachal-pradesh-3": "/dishes/himachal-pradesh-3.jpg",
  "himachal-pradesh-4": "/dishes/himachal-pradesh-4.jpg",
  "punjab-0": "/dishes/punjab-0.jpg",
  "punjab-1": "/dishes/punjab-1.jpg",
  "punjab-2": "/dishes/punjab-2.jpg",
  "punjab-3": "/dishes/punjab-3.jpg",
  "punjab-4": "/dishes/punjab-4.jpg",
};

export function dishImage(dishId: string): string | null {
  return DISH_IMAGES[dishId] ?? null;
}
