
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="bg-gray-950 text-white mt-16">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">

        <div>
          <h2 className="text-3xl font-extrabold text-indigo-400">
            Cartly.
          </h2>
          <p className="text-gray-400 mt-4 leading-relaxed">
            Your everyday shopping destination. Discover more, shop smarter.
          </p>
        </div>

        <div>
          <h3 className="font-bold mb-5">Quick Links</h3>
          <div className="flex flex-col gap-3 text-gray-400">
            <Link href="/">Home</Link>
            <Link href="/products">Products</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-5">Customer Service</h3>
          <div className="flex flex-col gap-3 text-gray-400">
            <Link href="/faq">FAQ</Link>
            <Link href="/shipping">Shipping Policy</Link>
            <Link href="/returns">Returns</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-5">Contact Us</h3>
          <p className="text-gray-400">support@cartly.com</p>
          <p className="text-gray-400 mt-3">India</p>
        </div>

      </div>

      <div className="border-t border-gray-800 text-center py-6 text-gray-500">
        © 2026 Cartly. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
