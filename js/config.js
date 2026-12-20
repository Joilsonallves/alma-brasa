/* ==========================================================================
   ALMA BRASA Steakhouse — config.js
   Configurações centralizadas. Edite SOMENTE este arquivo para trocar dados.

   ⚠️  TODOS OS VALORES ABAIXO SÃO FICTÍCIOS / DEMONSTRATIVOS.
       Restaurante fictício, criado para portfólio. Substitua antes de
       qualquer uso real (número de WhatsApp, endereço, horários, taxas).
   ========================================================================== */
window.ALMA_CONFIG = Object.freeze({
  // Nome exibido em mensagens (WhatsApp) e textos
  RESTAURANT_NAME: 'ALMA BRASA Steakhouse',

  // WhatsApp que receberá pedidos e reservas. Formato: código do país + DDD + número,
  // apenas dígitos. DEMONSTRATIVO: troque pelo número real.
  WHATSAPP_NUMBER: '5571900000000',

  // Telefone exibido no site (DEMONSTRATIVO)
  PHONE_DISPLAY: '(71) 90000-0000',

  // Endereço (DEMONSTRATIVO — não é um endereço real)
  RESTAURANT_ADDRESS: {
    street: 'Endereço demonstrativo, 000',
    neighborhood: 'Bairro demonstrativo',
    city: 'Salvador',
    state: 'BA'
  },

  // Horário de funcionamento (DEMONSTRATIVO)
  RESTAURANT_HOURS: [
    { label: 'Terça a domingo', hours: '11h às 23h' },
    { label: 'Segunda-feira', hours: 'Fechado' }
  ],
  // Dias da semana em que o restaurante não abre (0 = domingo … 6 = sábado)
  CLOSED_WEEKDAYS: [1],

  // Taxa de entrega e pedido mínimo (DEMONSTRATIVOS, em reais)
  DELIVERY_FEE: 8.0,
  MIN_ORDER_VALUE: 40.0, // aplicado somente a pedidos para entrega

  // Redes sociais (DEMONSTRATIVAS — apontam para as páginas iniciais das plataformas)
  SOCIAL_MEDIA_LINKS: {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    youtube: 'https://www.youtube.com/'
  },

  // Reservas (horários demonstrativos)
  RESERVATION: {
    slots: ['12:00', '12:30', '13:00', '13:30', '14:00', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'],
    maxGuests: 12,
    maxDaysAhead: 120,
    minLeadMinutes: 60 // antecedência mínima para solicitações no mesmo dia
  },

  // Google Maps: cole aqui a URL do iframe ("Compartilhar > Incorporar um mapa" → src="...").
  // Vazio = exibe o espaço reservado.
  MAPS_EMBED_URL: '',
  MAPS_LINK: 'https://www.google.com/maps/search/?api=1&query=Salvador%2C+Bahia'
});
