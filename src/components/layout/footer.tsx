import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 py-12 mt-20 border-t border-slate-800">
      <div className="container grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <h3 className="font-bold text-slate-50 mb-4">About</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/blog" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/careers" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Careers
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-slate-50 mb-4">Support</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/help" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Help Center
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/faq" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                FAQ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-slate-50 mb-4">Legal</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/privacy" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Cookie Policy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-slate-50 mb-4">Connect</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Twitter
              </a>
            </li>
            <li>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Facebook
              </a>
            </li>
            <li>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-8 text-center text-sm text-slate-400">
        <p>&copy; 2024 Accommodation. All rights reserved.</p>
      </div>
    </footer>
  );
}
