import { StorefrontShell } from "@/components/storefront-shell";
import { RegisterForm } from "@/components/auth-forms";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <div className="border border-[#E2D9CD] bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
            Join LUXE TRESSES
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#181615]">Create Account</h1>
          <p className="mt-2 mb-6 text-xs text-[#5F564D]">
            {next === "/checkout"
              ? "Create your account to proceed to checkout — items in your bag are preserved automatically."
              : "Save international delivery addresses, track shipments effortlessly, and sync your wishlist."}
          </p>
          <RegisterForm nextPath={next ?? ""} />
        </div>
      </div>
    </StorefrontShell>
  );
}

