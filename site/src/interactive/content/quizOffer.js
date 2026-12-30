// Предложение после теста: практика по своему коду за половину цены.
// Цены меняются только здесь: их берут результат теста и страница оплаты.
export const OFFER = { price: '$19.50', full: '$39', note: 'скидка 50% после теста' }
export const offerHref = (code) => `/checkout-confirm.html?code=${code}&offer=quiz`
