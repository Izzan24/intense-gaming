export interface GameDeal {
  id: string;
  store: "Steam" | "Epic Games" | "PS Store";
  title: string;
  genre: string;
  discount: string;
  isFree: boolean;
  originalPrice: string;
  finalPrice: string;
  validUntil: string;
  image: string;
  storeUrl: string;
}

export const gameDeals: GameDeal[] = [
  {
    id: "epic-control-ultimate",
    store: "Epic Games",
    title: "Control Ultimate Edition",
    genre: "Action Adventure • Sci-Fi",
    discount: "GRATIS",
    isFree: true,
    originalPrice: "Rp 429.000",
    finalPrice: "Rp 0",
    validUntil: "Berakhir 19 Des 2026",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    storeUrl: "https://store.epicgames.com",
  },
  {
    id: "steam-cyberpunk-2077",
    store: "Steam",
    title: "Cyberpunk 2077: Phantom Liberty Bundle",
    genre: "Open World • RPG",
    discount: "-50%",
    isFree: false,
    originalPrice: "Rp 699.000",
    finalPrice: "Rp 349.500",
    validUntil: "Steam Winter Sale",
    image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80",
    storeUrl: "https://store.steampowered.com",
  },
  {
    id: "ps-gow-ragnarok",
    store: "PS Store",
    title: "God of War Ragnarök (PS5)",
    genre: "Action • Mythology",
    discount: "-38%",
    isFree: false,
    originalPrice: "Rp 1.029.000",
    finalPrice: "Rp 638.000",
    validUntil: "Holiday Sale • 24 Des",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    storeUrl: "https://store.playstation.com",
  },
  {
    id: "steam-elden-ring",
    store: "Steam",
    title: "ELDEN RING",
    genre: "Souls-like • Dark Fantasy",
    discount: "-40%",
    isFree: false,
    originalPrice: "Rp 599.000",
    finalPrice: "Rp 359.400",
    validUntil: "Steam Winter Sale",
    image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
    storeUrl: "https://store.steampowered.com",
  },
  {
    id: "epic-ghostrunner-2",
    store: "Epic Games",
    title: "Ghostrunner 2",
    genre: "Cyberpunk • Fast-Paced Action",
    discount: "GRATIS",
    isFree: true,
    originalPrice: "Rp 399.000",
    finalPrice: "Rp 0",
    validUntil: "Berakhir 19 Des 2026",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
    storeUrl: "https://store.epicgames.com",
  },
  {
    id: "ps-spiderman-2",
    store: "PS Store",
    title: "Marvel's Spider-Man 2",
    genre: "Superhero • Open World",
    discount: "-29%",
    isFree: false,
    originalPrice: "Rp 1.029.000",
    finalPrice: "Rp 730.500",
    validUntil: "Holiday Sale • 24 Des",
    image: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80",
    storeUrl: "https://store.playstation.com",
  },
];
