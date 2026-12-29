export type Discipline = "bike" | "foot"

export interface Account {
  id: number
  name: string
  email: string
}

export interface TrackPoint {
  lat: number
  lon: number
  ele: number | null
  time: string | null
}

export interface Media {
  id: number
  filename: string
  content_type: string
  url: string
}

export interface Adventure {
  id: number
  name: string
  start_date: string
  discipline: Discipline
  distance: string
  elevation_gain: string
  duration_seconds: number | null
  route_name: string | null
  track_points?: TrackPoint[][]
  photos?: Media[]
  movies?: Media[]
}

export interface Plan {
  id: number
  name: string
  start_date: string | null
  finish_date: string | null
  discipline: Discipline
  distance: string
  elevation_gain: string
  duration_seconds: number | null
  route_name: string | null
  track_points?: TrackPoint[][]
}

export interface Stats {
  summary: {
    count: number
    distance: number
    elevation_gain: number
    duration_seconds: number
  }
  records: {
    longest: Adventure | null
    climbing: Adventure | null
    highest: { adventure: Adventure; elevation: number } | null
  }
  monthly: { month: string; distance: number; elevation_gain: number }[]
  progression: { date: string; distance: number; elevation_gain: number }[]
}
