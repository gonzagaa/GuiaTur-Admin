export interface City {
  cityId: string
  cityName: string
  state: string
  description: string
  imageUrl: string
}

export interface Place {
  cityId: string
  name: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  description: string
  tips: string[]
  order: number
}

export interface MostVisitedPlace {
  cityId: string
  city: string
  state: string
  title: string
  shortDescription: string
  detailTitle: string
  detailText1: string
  detailText2: string
  bullets: string[]
  imageKey: string
  imageUrl: string
  order: number
  wazeUrl: string
}

export interface TourAgency {
  cityId: string
  name: string
  addressLine1: string
  addressLine2: string
  phone: string
  whatsapp: string
  order: number
}

export interface Hotel {
  cityId: string
  name: string
  address: string
  price: number
  rating: number
  imageUrl: string
  phone: string
  whatsapp: string
  order: number
}

export interface Exchange {
  cityId: string
  name: string
  address: string
  currencies: string[]
  rating: number
  phone: string
  whatsapp: string
  openingHours: string
  order: number
}

export interface RiskZone {
  cityId: string
  description: string
  riskLevel: string
  lat: number
  lng: number
}
