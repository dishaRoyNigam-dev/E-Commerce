import { useParams, Link } from 'react-router-dom';

const POLICIES = {
  refund: {
    title: 'Refund & Exchange Policy',
    updated: 'Updated December 2026',
    sections: [
      {
        heading: '7-Day Easy Returns & Size Exchanges',
        body: 'We offer hassle-free returns and size exchanges within 7 days of delivery for all unworn apparel, footwear, and unopened jewellery with original tags intact.',
      },
      {
        heading: 'Refund Timeline',
        body: 'Prepaid orders are refunded back to the original payment method within 3–5 business days after quality inspection at our studio.',
      },
      {
        heading: 'Buy 2 Get 1 Free (B2G1) Returns',
        body: 'Items purchased under the B2G1 promotion are eligible for size exchanges. Partial returns on B2G1 bundles are refunded as store credit.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Updated December 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect only the details needed to process your orders, deliver packages, and personalize your shopping experience—such as your name, shipping address, email, and order history.',
      },
      {
        heading: 'Payment Security',
        body: 'All online payments are encrypted and processed securely through Razorpay. OYELA never stores your card numbers or UPI PINs.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Updated December 2026',
    sections: [
      {
        heading: 'Orders & Pricing',
        body: 'All prices are listed in Indian Rupees (INR) inclusive of applicable taxes. Promotional offers such as Steal Deals and B2G1 are subject to stock availability.',
      },
      {
        heading: 'Next Day Delivery',
        body: 'Prepaid orders placed before 6:00 PM IST qualify for express dispatch across serviceable metro pin codes.',
      },
    ],
  },
};

export default function PolicyPage() {
  const { type } = useParams();
  const policy = POLICIES[type] || POLICIES.refund;

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="border-b border-neutral-200 pb-5 mb-8">
        <p className="text-xs text-neutral-500 uppercase tracking-widest mb-1">{policy.updated}</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-neutral-950">
          {policy.title}
        </h1>
      </div>

      <div className="space-y-7">
        {policy.sections.map((sec) => (
          <div key={sec.heading}>
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900 mb-2">
              {sec.heading}
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 pt-6 border-t border-neutral-200">
        <Link to="/contact" className="text-xs font-bold uppercase tracking-wider text-neutral-900 underline">
          Have questions? Contact Customer Care →
        </Link>
      </div>
    </div>
  );
}
