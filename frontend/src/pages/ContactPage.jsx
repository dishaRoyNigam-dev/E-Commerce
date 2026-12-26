import { useState } from 'react';
import { useToast } from '../components/Toast';

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.push('Please fill in all required fields', 'error');
      return;
    }
    toast.push('Message sent! Our styling & support team will reply within 24 hours.', 'success');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="text-center mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500 mb-2">
          Customer Care
        </p>
        <h1 className="text-3xl font-extrabold uppercase tracking-wide text-neutral-950">
          Contact Us
        </h1>
        <p className="text-sm text-neutral-600 mt-2">
          Questions about sizing, next-day delivery, or an existing order? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
        <div className="md:col-span-2 space-y-6 bg-neutral-50 p-6 border border-neutral-200 h-fit">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Email Support</h3>
            <p className="text-sm text-neutral-600 mt-1">care@oyela.store</p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Studio Hours</h3>
            <p className="text-sm text-neutral-600 mt-1">Monday – Saturday, 10:00 AM – 7:00 PM IST</p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Express Dispatch</h3>
            <p className="text-sm text-neutral-600 mt-1">Prepaid orders placed before 6:00 PM ship the same evening for next-day delivery in metro cities.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-3 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
              Subject / Order ID
            </label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Sizing help, order #1234, etc."
              className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
              Message *
            </label>
            <textarea
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="How can we assist you?"
              className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
            />
          </div>

          <button
            type="submit"
            className="px-8 py-3 bg-neutral-900 hover:bg-black text-white text-xs font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
