export type DramaType = "shorts" | "series";

export type Drama = {
  id: string;
  title: string;
  genre: string;
  /** The shelf this drama belongs to on the Home filter row. */
  type: DramaType;
  tagline: string;
  synopsis: string;
  episodes: number;
  /** Episodes 1..free cost nothing. */
  free: number;
  views: string;
  poster: number;
  /** A wide still for the featured banner, where the drama has one. */
  wide?: number;
};

export const dramas: Drama[] = [
  {
    id: "ember-oath",
    title: "Ember Oath",
    genre: "Action",
    type: "series",
    tagline: "Exclusive",
    synopsis: "Left for dead in a warehouse fire, an ex-enforcer has one night to find who lit the match before she finds him first.",
    episodes: 48,
    free: 11,
    views: "12.4M",
    poster: require("../assets/posters/ember-oath.jpg"),
    wide: require("../assets/posters/ember-oath-wide.jpg"),
  },
  {
    id: "vylanes-dean",
    title: "Vylanes & Dean",
    genre: "Office romance",
    type: "shorts",
    tagline: "New episodes daily",
    synopsis: "Rival lawyers at the city's coldest firm are forced to share one case, one office and one very large secret.",
    episodes: 62,
    free: 10,
    views: "8.9M",
    poster: require("../assets/posters/vylanes-dean.jpg"),
  },
  {
    id: "love-and-secrets",
    title: "Love & Secrets",
    genre: "Romance",
    type: "series",
    tagline: "Fan favourite",
    synopsis: "She came to the engagement party to congratulate her sister. She did not expect to recognise the groom.",
    episodes: 54,
    free: 9,
    views: "15.1M",
    poster: require("../assets/posters/love-and-secrets.jpg"),
  },
  {
    id: "midnight-heiress",
    title: "Midnight Heiress",
    genre: "Revenge",
    type: "series",
    tagline: "Trending",
    synopsis: "Cut out of the will at the reading, Odile returns to the family house at midnight with a key nobody knew she had.",
    episodes: 40,
    free: 7,
    views: "6.2M",
    poster: require("../assets/posters/midnight-heiress.jpg"),
  },
  {
    id: "silent-bodyguard",
    title: "The Silent Bodyguard",
    genre: "Thriller",
    type: "shorts",
    tagline: "Exclusive",
    synopsis: "He has protected the Arai family for twenty years without a word. Tonight he is the only one who knows who to fear.",
    episodes: 36,
    free: 8,
    views: "4.7M",
    poster: require("../assets/posters/silent-bodyguard.jpg"),
  },
  {
    id: "deal-before-dawn",
    title: "A Deal Before Dawn",
    genre: "Contract marriage",
    type: "series",
    tagline: "Just added",
    synopsis: "One signature, one year, no feelings. The contract was clear until the first sunrise they watched together.",
    episodes: 58,
    free: 10,
    views: "9.8M",
    poster: require("../assets/posters/deal-before-dawn.jpg"),
  },
  {
    id: "crown-of-ash",
    title: "Crown of Ash",
    genre: "Historical",
    type: "series",
    tagline: "Exclusive",
    synopsis: "The palace burned in a single night. The young queen who walked out of it carries a sword and a list of names.",
    episodes: 44,
    free: 8,
    views: "7.3M",
    poster: require("../assets/posters/crown-of-ash.jpg"),
  },
  {
    id: "second-chance-chef",
    title: "Second Chance Chef",
    genre: "Comedy",
    type: "shorts",
    tagline: "Feel-good",
    synopsis: "Fired from a three-star kitchen, Tawan opens a night-market stall next to the critic who ended his career.",
    episodes: 30,
    free: 12,
    views: "3.9M",
    poster: require("../assets/posters/second-chance-chef.jpg"),
  },
];

export const featuredIds = ["ember-oath", "crown-of-ash", "deal-before-dawn"];
export const trendingIds = ["vylanes-dean", "love-and-secrets", "midnight-heiress", "silent-bodyguard", "second-chance-chef", "ember-oath"];

export function getDrama(id: string | undefined): Drama | undefined {
  return dramas.find((d) => d.id === id);
}

export function byIds(ids: readonly string[]): Drama[] {
  return ids.map(getDrama).filter((d): d is Drama => d !== undefined);
}
