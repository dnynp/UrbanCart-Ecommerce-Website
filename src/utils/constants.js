export const CURRENCY = 'INR'
export const LOCALE = 'en-IN'
export const FREE_SHIPPING_THRESHOLD = 999
export const STANDARD_SHIPPING = 49
export const EXPRESS_SHIPPING = 129
export const TAX_RATE = 0.18
export const MAX_LINE_QUANTITY = 10
export const RECENTLY_VIEWED_LIMIT = 8
export const PRODUCTS_PER_PAGE = 9

export const SHIPPING_METHODS = [
  {
    id: 'standard',
    name: 'Standard delivery',
    description: '4-6 business days · Delhivery / India Post',
    price: STANDARD_SHIPPING,
  },
  {
    id: 'express',
    name: 'Express delivery',
    description: '2-3 business days · Blue Dart',
    price: EXPRESS_SHIPPING,
  },
]

export const PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'UPI',
    description: 'GPay, PhonePe, Paytm or any UPI app. Approved instantly in the sandbox.',
  },
  {
    id: 'card',
    label: 'Credit / debit card',
    description: 'Visa, Mastercard or RuPay. Handled by Razorpay - we never see your card details.',
  },
  {
    id: 'netbanking',
    label: 'Net banking',
    description: 'Pay through your bank. Supported by the Razorpay sandbox.',
  },
  {
    id: 'cash-on-delivery',
    label: 'Cash on delivery',
    description: 'Pay in cash when your order arrives. Available on eligible PIN codes.',
  },
]

export const DEMO_NOTICE =
  'Demo storefront - orders, reviews and accounts are simulated. No real payment is processed.'
