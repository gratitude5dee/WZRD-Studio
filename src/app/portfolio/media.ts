export interface PortfolioHeroVideo {
  title: string;
  eyebrow: string;
  description: string;
  src?: string;
  webmSrc?: string;
  youtubeId?: string;
  poster: string;
  credit: string;
}

export interface PortfolioPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  ratio: "portrait" | "landscape" | "square";
}

export interface PortfolioAlbumTrack {
  id: string;
  title: string;
  duration?: string;
  audioUrl?: string;
  youtubeId?: string;
  externalUrl?: string;
}

export interface PortfolioAlbum {
  id: string;
  title: string;
  artist: string;
  year?: string;
  cover: string;
  description: string;
  externalUrl?: string;
  tracks: PortfolioAlbumTrack[];
}

/**
 * Media map for the redesigned portfolio. The layout is asset-driven so final
 * photography, films, and album audio can be swapped without touching component logic.
 */
export const portfolioHeroVideo: PortfolioHeroVideo = {
  title: "WZRD Tech | Demo Day @ SCALE",
  eyebrow: "GMI Cloud / Demo Day Film",
  description:
    "The updated GMI Cloud demo-day film — WZRD Tech presented as creator infrastructure for generative media, agents, and the work that turns signal into culture.",
  youtubeId: "vufo2SV_a0w",
  poster: "/portfolio/gmi-cloud-poster.jpg",
  credit: "Presented at SCALE by GMI Cloud",
};

export const portfolioPhotos: PortfolioPhoto[] = [
  {
    id: "avi-rao-portrait",
    src: "/portfolio/photos/avi-rao.webp",
    alt: "Portrait of Avi Nav Rao in a brown jacket",
    caption: "avi nav rao",
    ratio: "portrait",
  },
  {
    id: "scale-demo-presentation",
    src: "/portfolio/photos/demo-presentation.webp",
    alt: "Avi Nav Rao presenting a demo to a seated audience",
    caption: "demo day live",
    ratio: "landscape",
  },
  {
    id: "spaces-event",
    src: "/portfolio/photos/spaces-event.webp",
    alt: "SPACES event poster featuring Avi Rao, Joel Jordan, and Mo Saleh",
    caption: "spaces / creator economy",
    ratio: "portrait",
  },
  {
    id: "hyperrelational-demo",
    src: "/portfolio/photos/hyperrelational-demo.webp",
    alt: "Avi Nav Rao presenting hyperrelational on a large screen",
    caption: "hyperrelational live",
    ratio: "portrait",
  },
];

export const portfolioAlbums: PortfolioAlbum[] = [
  {
    id: "the-tape",
    title: "THE TAPE",
    artist: "5-Dee Studios",
    year: "2024",
    cover: "https://framerusercontent.com/images/7nIMvdwiijHasaaIcqEWgbIzU.png",
    description: "Original visual tape — films, scores, and transmissions from the 5-Dee archive.",
    externalUrl: "https://www.youtube.com/@5-DeeStudios",
    tracks: [
      {
        id: "the-tape-title",
        title: "THE TAPE",
        youtubeId: "Gq9L3dYWdBs",
        externalUrl: "https://www.youtube.com/watch?v=Gq9L3dYWdBs",
      },
    ],
  },
  {
    id: "the-tape-deluxe",
    title: "THE TAPE (DELUXE)",
    artist: "5-Dee Studios",
    year: "2024",
    cover: "https://framerusercontent.com/images/JX2yIMHxjHXarrwZobe42DItam8.png",
    description: "The deluxe companion shelf — expanded visual singles and music-video transmissions.",
    externalUrl: "https://www.youtube.com/@5-DeeStudios",
    tracks: [
      {
        id: "duniya",
        title: "DUNIYA",
        youtubeId: "Q0H5P25WsKw",
        externalUrl: "https://www.youtube.com/watch?v=Q0H5P25WsKw",
      },
      {
        id: "ijsk",
        title: "iJSK!",
        youtubeId: "wBnrlsYqPug",
        externalUrl: "https://www.youtube.com/watch?v=wBnrlsYqPug",
      },
    ],
  },
];
