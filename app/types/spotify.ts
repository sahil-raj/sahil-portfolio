export type Song = {
  title: string
  artist: string
  url: string
  cover?: string
}

export type ListeningData = {
  nowPlaying: Song | null
  recent: Song[]
}
