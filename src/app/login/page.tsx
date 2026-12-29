import { StorefrontShell } from "@/components/storefront-shell";
import { LoginForm } from "@/components/auth-forms";

export default async function LoginPage({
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
            Client &amp; Admin Access
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#181615]">Sign In</h1>
          <p className="mt-2 mb-6 text-xs text-[#5F564D]">
            {next === "/checkout"
              ? "Please sign in or create an account to complete your order — your shopping bag stays saved."
              : "View order history, manage saved international addresses, or track shipments."}
          </p>
          <LoginForm nextPath={next ?? ""} />
        </div>
      </div>
    </StorefrontShell>
  );
}

