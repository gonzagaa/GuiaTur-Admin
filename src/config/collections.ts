import type { CrudPageConfig, FieldConfig } from '@/components/CrudPage'

const citySelect: FieldConfig = {
  name: 'cityId',
  label: 'Cidade',
  type: 'citySelect',
  populates: { city: 'city', state: 'state' },
}

const WHATSAPP_HINT =
  'Ex: 5562999999999 (55 + DDD + número, sem espaços ou símbolos)'

export const citiesConfig: CrudPageConfig<Record<string, unknown>> = {
  title: 'Cidades',
  collectionName: 'cities',
  orderField: 'cityName',
  fields: [
    { name: 'cityName', label: 'Nome da cidade', type: 'text' },
    {
      name: 'state',
      label: 'Estado (UF, ex: RJ)',
      type: 'text',
      placeholder: 'RJ',
    },
    {
      name: 'cityId',
      label: 'cityId (gerado automaticamente)',
      type: 'computedSlug',
      slugFrom: { cityName: 'cityName', state: 'state' },
    },
    { name: 'description', label: 'Descrição', type: 'textarea' },
    {
      name: 'imageUrl',
      label: 'URL da imagem de capa',
      type: 'text',
      placeholder:
        'Cole o link de uma imagem (ex: do Unsplash). Será a capa da cidade na home do app.',
    },
  ],
  columns: [
    { name: 'cityName', label: 'Cidade' },
    { name: 'state', label: 'UF' },
    { name: 'cityId', label: 'cityId' },
    { name: 'imageUrl', label: 'Imagem' },
  ],
}

export const placesConfig: CrudPageConfig<Record<string, unknown>> = {
  title: 'Dicas / Pontos Turísticos',
  collectionName: 'places',
  orderField: 'order',
  fields: [
    citySelect,
    { name: 'name', label: 'Nome', type: 'text' },
    { name: 'addressLine1', label: 'Endereço (linha 1)', type: 'text' },
    { name: 'addressLine2', label: 'Endereço (linha 2)', type: 'text' },
    { name: 'city', label: 'Cidade (texto)', type: 'text' },
    { name: 'state', label: 'Estado (texto)', type: 'text' },
    { name: 'description', label: 'Descrição', type: 'textarea' },
    {
      name: 'tips',
      label: 'Dicas (uma por linha)',
      type: 'array',
      placeholder: 'Leve repelente\nLeve protetor solar',
    },
    { name: 'order', label: 'Ordem', type: 'number' },
  ],
  columns: [
    { name: 'name', label: 'Nome' },
    { name: 'city', label: 'Cidade' },
    { name: 'cityId', label: 'cityId' },
    { name: 'order', label: 'Ordem' },
  ],
}

export const mostVisitedConfig: CrudPageConfig<Record<string, unknown>> = {
  title: 'Mais Visitados',
  collectionName: 'mostVisitedPlaces',
  orderField: 'order',
  fields: [
    citySelect,
    { name: 'city', label: 'Cidade (texto)', type: 'text' },
    { name: 'state', label: 'Estado (texto)', type: 'text' },
    { name: 'title', label: 'Título', type: 'text' },
    { name: 'shortDescription', label: 'Descrição curta', type: 'textarea' },
    { name: 'detailTitle', label: 'Título do detalhe', type: 'text' },
    { name: 'detailText1', label: 'Texto do detalhe 1', type: 'textarea' },
    { name: 'detailText2', label: 'Texto do detalhe 2', type: 'textarea' },
    {
      name: 'bullets',
      label: 'Bullets (um por linha)',
      type: 'array',
    },
    { name: 'imageKey', label: 'Chave da imagem', type: 'text' },
    {
      name: 'imageUrl',
      label: 'URL da imagem',
      type: 'text',
      placeholder: 'Cole o link de uma imagem (ex: Unsplash) para a foto do local',
    },
    { name: 'wazeUrl', label: 'URL Waze', type: 'text' },
    { name: 'order', label: 'Ordem', type: 'number' },
  ],
  columns: [
    { name: 'title', label: 'Título' },
    { name: 'city', label: 'Cidade' },
    { name: 'cityId', label: 'cityId' },
    { name: 'order', label: 'Ordem' },
  ],
}

export const tourAgenciesConfig: CrudPageConfig<Record<string, unknown>> = {
  title: 'Agências',
  collectionName: 'tourAgencies',
  orderField: 'order',
  fields: [
    citySelect,
    { name: 'name', label: 'Nome', type: 'text' },
    { name: 'addressLine1', label: 'Endereço (linha 1)', type: 'text' },
    { name: 'addressLine2', label: 'Endereço (linha 2)', type: 'text' },
    { name: 'phone', label: 'Telefone', type: 'text' },
    {
      name: 'whatsapp',
      label: 'WhatsApp',
      type: 'text',
      placeholder: WHATSAPP_HINT,
    },
    { name: 'order', label: 'Ordem', type: 'number' },
  ],
  columns: [
    { name: 'name', label: 'Nome' },
    { name: 'cityId', label: 'cityId' },
    { name: 'phone', label: 'Telefone' },
    { name: 'order', label: 'Ordem' },
  ],
}

export const hotelsConfig: CrudPageConfig<Record<string, unknown>> = {
  title: 'Hotéis',
  collectionName: 'hotels',
  orderField: 'order',
  fields: [
    citySelect,
    { name: 'name', label: 'Nome', type: 'text' },
    { name: 'address', label: 'Endereço', type: 'text' },
    { name: 'price', label: 'Preço (por noite)', type: 'number' },
    { name: 'rating', label: 'Avaliação (0-5)', type: 'number' },
    { name: 'imageUrl', label: 'URL da imagem', type: 'text' },
    { name: 'phone', label: 'Telefone', type: 'text' },
    {
      name: 'whatsapp',
      label: 'WhatsApp',
      type: 'text',
      placeholder: WHATSAPP_HINT,
    },
    { name: 'order', label: 'Ordem', type: 'number' },
  ],
  columns: [
    { name: 'name', label: 'Nome' },
    { name: 'cityId', label: 'cityId' },
    { name: 'price', label: 'Preço' },
    { name: 'phone', label: 'Telefone' },
  ],
}

export const exchangesConfig: CrudPageConfig<Record<string, unknown>> = {
  title: 'Intercâmbio / Câmbio',
  collectionName: 'exchanges',
  orderField: 'order',
  fields: [
    citySelect,
    { name: 'name', label: 'Nome', type: 'text' },
    { name: 'address', label: 'Endereço', type: 'text' },
    {
      name: 'currencies',
      label: 'Moedas (uma por linha)',
      type: 'array',
      placeholder: 'USD\nEUR\nGBP',
    },
    { name: 'rating', label: 'Avaliação (0-5)', type: 'number' },
    { name: 'phone', label: 'Telefone', type: 'text' },
    {
      name: 'whatsapp',
      label: 'WhatsApp',
      type: 'text',
      placeholder: WHATSAPP_HINT,
    },
    { name: 'openingHours', label: 'Horário de funcionamento', type: 'text' },
    { name: 'order', label: 'Ordem', type: 'number' },
  ],
  columns: [
    { name: 'name', label: 'Nome' },
    { name: 'cityId', label: 'cityId' },
    { name: 'currencies', label: 'Moedas' },
    { name: 'whatsapp', label: 'WhatsApp' },
  ],
}

export const riskZonesConfig: CrudPageConfig<Record<string, unknown>> = {
  title: 'Zonas de Risco',
  collectionName: 'riskZones',
  fields: [
    citySelect,
    { name: 'description', label: 'Descrição', type: 'textarea' },
    {
      name: 'riskLevel',
      label: 'Nível de risco',
      type: 'select',
      options: [
        { label: 'Baixo', value: 'low' },
        { label: 'Médio', value: 'medium' },
        { label: 'Alto', value: 'high' },
      ],
    },
    { name: 'lat', label: 'Latitude', type: 'number' },
    { name: 'lng', label: 'Longitude', type: 'number' },
  ],
  columns: [
    { name: 'cityId', label: 'cityId' },
    { name: 'riskLevel', label: 'Nível' },
    { name: 'lat', label: 'Lat' },
    { name: 'lng', label: 'Lng' },
  ],
}
