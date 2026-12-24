export const policies = [
  {
    slug: 'demo',
    title: 'How the demo works',
    summary: 'What is real, what is simulated and how your data is handled.',
    updated: 'December 2026',
    intro:
      'UrbanCart is a fictional storefront built as a front-end portfolio project. This page explains exactly what happens when you browse, save items or go through checkout.',
    blocks: [
      {
        heading: 'Everything is local to your browser',
        paragraphs: [
          'There is no backend, database or account server. Your bag, wishlist, theme preference, recently viewed products, demo account, contact messages and demo orders are saved in this browser using local storage. We cannot see them, and they are not sent anywhere.',
          'Clearing your browser storage, switching devices or using a private window will reset these saved items.',
        ],
      },
      {
        heading: 'Orders and payments are simulated',
        paragraphs: [
          'The checkout is a realistic multi-step flow, but it never contacts a payment processor and never fulfils an order. We do not collect card numbers, expiry dates, CVVs or bank credentials, and no money changes hands.',
        ],
        list: [
          'Payment options are labelled as demo methods.',
          'Order confirmations are stored only in this browser.',
          'No emails, invoices or shipping labels are generated.',
        ],
      },
      {
        heading: 'Products, reviews and brand are illustrative',
        paragraphs: [
          'UrbanCart, its product names, prices, specifications, ratings, reviews, testimonials and studio details are invented for demonstration. Product photography is sourced from Unsplash and cropped locally for the demo.',
          'Nothing on this site is a real offer for sale, and no warranty, return or delivery promise can be claimed against it.',
        ],
      },
      {
        heading: 'Questions',
        paragraphs: [
          'If you are reviewing this project and have a question about how a feature works, the contact form is the best place to start — it simulates a support ticket and stores your message locally.',
        ],
      },
    ],
  },
  {
    slug: 'shipping-returns',
    title: 'Shipping & returns',
    summary: 'Demo delivery options, timelines and the 30-day return window.',
    updated: 'December 2026',
    intro:
      'This policy describes how shipping and returns would work in a live UrbanCart store. Because this is a demo, no products are shipped and no returns or refunds are processed.',
    blocks: [
      {
        heading: 'Delivery options',
        list: [
          'Standard delivery — 4–6 business days, ₹49, complimentary on orders over ₹999.',
          'Express delivery — 2–3 business days, ₹129.',
          'Orders are packed plastic-free and shipped with tracking in a live store.',
        ],
        paragraphs: [
          'The FREESHIP demo coupon removes the shipping charge on orders of ₹999 or more. Delivery estimates are shown for illustration and are not guaranteed.',
        ],
      },
      {
        heading: 'Order processing',
        paragraphs: [
          'In a live store, orders placed before 2 pm on a business day would usually leave our studio the same day. Orders placed on weekends or public holidays would be processed on the next business day.',
        ],
      },
      {
        heading: '30-day returns',
        paragraphs: [
          'If something is not right, you would have 30 days from delivery to return it in its original, unused condition and packaging. Start a return in a live store by contacting us with your order number. Refunds would be issued to the original payment method within 10 business days of inspection.',
        ],
      },
      {
        heading: 'Warranty',
        paragraphs: [
          'Every piece carries at least a two-year limited warranty against manufacturing defects. Some products carry longer cover, as shown on the product page. The warranty does not cover normal wear, accidental damage or misuse.',
        ],
      },
      {
        heading: 'In this demo',
        paragraphs: [
          'No order is fulfilled, no parcel is dispatched and no return or refund can be requested. The demo order confirmation exists only in your browser.',
        ],
      },
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy policy',
    summary: 'What we store, where it lives and the choices you have.',
    updated: 'December 2026',
    intro:
      'We designed this demo to collect as little as possible: in fact, it sends nothing to us at all. This policy explains what is kept in your browser and why.',
    blocks: [
      {
        heading: 'Information stored in your browser',
        list: [
          'Shopping bag contents and applied coupon code.',
          'Wishlist product IDs and recently viewed product IDs.',
          'Theme preference (dark or light).',
          'Demo account display name and email address.',
          'Demo order summaries, including the shipping details you entered at checkout.',
          'Newsletter email address and contact form messages, if you choose to submit them.',
        ],
        paragraphs: [
          'This information is stored with local storage on your device. It is not transmitted to a server, shared with third parties or used for advertising.',
        ],
      },
      {
        heading: 'Passwords and payment details',
        paragraphs: [
          'Passwords entered in the demo sign-in or sign-up form are validated in the browser and immediately discarded. They are never written to storage. The checkout never asks for card numbers, expiry dates or CVVs, and no payment details are stored.',
        ],
      },
      {
        heading: 'Cookies and analytics',
        paragraphs: [
          'This demo does not set advertising or analytics cookies and does not embed third-party trackers. Fonts and product images are bundled with the site rather than loaded from third-party CDNs.',
        ],
      },
      {
        heading: 'Your choices',
        paragraphs: [
          'You can remove everything at any time by clearing site data for this domain in your browser settings. Signing out clears the active demo account; clearing your bag or wishlist removes those items immediately.',
        ],
      },
      {
        heading: 'Contact',
        paragraphs: [
          'This is a fictional demo store and its privacy documentation is illustrative, not legal advice. For real privacy questions about a production store, consult a qualified professional.',
        ],
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of service',
    summary: 'The ground rules for using this demo storefront.',
    updated: 'December 2026',
    intro:
      'By browsing UrbanCart you accept these terms. They are written to be readable and apply to this demonstration website only.',
    blocks: [
      {
        heading: 'A demonstration, not a shop',
        paragraphs: [
          'UrbanCart is a front-end demonstration. All products, brands, prices, reviews, testimonials and availability are fictional. Nothing on the site constitutes a real offer to sell, and no order placed through the demo checkout is binding or fulfilled.',
        ],
      },
      {
        heading: 'Acceptable use',
        list: [
          'Use the site for personal browsing and evaluation.',
          'Do not attempt to disrupt the site, inject malicious code or misuse the contact or newsletter forms.',
          'Do not enter real payment credentials — the checkout never requests them.',
        ],
      },
      {
        heading: 'Pricing and coupon codes',
        paragraphs: [
          'Prices are shown in US dollars and are illustrative. Coupon codes (WELCOME10, SAVE20 and FREESHIP) are demo rules applied entirely in your browser. Only one code may be applied per order, and codes may be changed or removed at any time.',
        ],
      },
      {
        heading: 'Intellectual property and photography',
        paragraphs: [
          'The UrbanCart name, interface design and original copy belong to this demo project. Product photography is sourced from Unsplash and used under the Unsplash license. Do not reuse the demo content as if it were your own commercial storefront.',
        ],
      },
      {
        heading: 'Limitation of liability',
        paragraphs: [
          'The site is provided “as is” without warranties of any kind. To the fullest extent permitted by law, the project authors are not liable for any loss arising from use of this demo. Nothing here is legal advice.',
        ],
      },
      {
        heading: 'Changes',
        paragraphs: [
          'These terms may be updated as the demo evolves. The “last updated” date above reflects the current version.',
        ],
      },
    ],
  },
]

export function getPolicyBySlug(slug) {
  return policies.find((policy) => policy.slug === slug)
}
