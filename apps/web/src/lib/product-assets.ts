const folders: Record<string, string> = {
  liprone: "liprone",
  melatonin: "melatonin",
  kids: "kids-appetite",
  kidssleep: "kids-daily-vit-sleep",
  eye: "eye-daily-vit",
  double: "double-care",
  selenium: "selenium-daily-vit",
};

export function boxPhoto(key: string, face = "front") {
  if (key === "selenium" && face === "front") {
    return "/assets/products/selenium-daily-vit/box/hero.png";
  }
  return `/assets/products/${folders[key]}/box/${face}.jpg`;
}
