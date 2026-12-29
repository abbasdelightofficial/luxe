import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[#2D2723] bg-[#181615] text-[#EAE1D5]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <p className="font-serif text-2xl tracking-[0.12em] text-[#FAF8F5]">LUXE TRESSES</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-[#B89B72]">
            International Hair Atelier
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#B8AEA2]">
            Ethically sourced single-donor raw and virgin human hair wigs, precision-finished for
            effortless wear and shipped worldwide with transparent customs handling.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#C9AE86]">
            Collections
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#CFC6BA]">
            <li><Link href="/shop" className="hover:text-white">All Wigs &amp; Hair</Link></li>
            <li><Link href="/shop/hd-lace-frontals" className="hover:text-white">HD Lace Frontals</Link></li>
            <li><Link href="/shop/closure-wigs" className="hover:text-white">Glueless Closures</Link></li>
            <li><Link href="/shop/ready-to-ship" className="hover:text-white">Ready to Ship</Link></li>
            <li><Link href="/shop/couture-colour" className="hover:text-white">Couture Colour</Link></li>
            <li><Link href="/shop/hair-bundles" className="hover:text-white">Hair Bundles</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#C9AE86]">
            Client Care
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#CFC6BA]">
            <li><Link href="/track-order" className="hover:text-white">Track an Order</Link></li>
            <li><Link href="/guides/sizing-and-care" className="hover:text-white">Cap Size &amp; Length Guide</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-white">International Shipping &amp; Duties</Link></li>
            <li><Link href="/policies/returns" className="hover:text-white">Hygiene &amp; Returns Policy</Link></li>
            <li><Link href="/compare" className="hover:text-white">Compare Specifications</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#C9AE86]">
            Client Portal
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#CFC6BA]">
            <li><Link href="/account" className="hover:text-white">My Account &amp; Orders</Link></li>
            <li><Link href="/wishlist" className="hover:text-white">Saved Wishlist</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-white">Privacy &amp; Security</Link></li>
            <li><Link href="/policies/terms" className="hover:text-white">Terms of Service</Link></li>
          </ul>
          <p className="mt-6 text-xs text-[#9E9387]">
            concierge@luxetresses.example<br />
            London · New York · Lagos dispatch
          </p>
        </div>
      </div>

      <div className="border-t border-[#2D2723] px-4 py-5 text-center text-xs text-[#9E9387]">
        © {new Date().getFullYear()} LUXE TRESSES. Portfolio demo platform — fictional brand.
      </div>
    </footer>
  );
}

