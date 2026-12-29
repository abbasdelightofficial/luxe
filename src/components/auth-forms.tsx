"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/actions/store";

export function LoginForm({ nextPath = "" }: { nextPath?: string }) {
  const [state, action, isPending] = useActionState(loginAction, null);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <div>
        <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Email Address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>
      <div>
        <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>
      {state?.error && <p className="text-xs text-[#8E2F2C]">{state.error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="luxe-btn-sheen w-full bg-[#181615] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2E2723] disabled:opacity-50"
      >
        {isPending ? "Signing In..." : "Sign In"}
      </button>

      <div className="mt-5 border border-[#E2D9CD] bg-[#F3EDE4]/70 p-3.5 text-[11px] leading-relaxed text-[#4C443C]">
        <p className="font-semibold uppercase tracking-wider text-[#7D6951]">Portfolio Demo Credentials</p>
        <p className="mt-1"><strong>Admin:</strong> admin@luxetresses.com / AdminLuxe2026!</p>
        <p><strong>Client:</strong> amara.cole@example.com / CustomerLuxe2026!</p>
      </div>

      <p className="pt-2 text-center text-xs text-[#5F564D]">
        New to LUXE TRESSES?{" "}
        <Link
          href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"}
          className="font-semibold text-[#181615] underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ nextPath = "" }: { nextPath?: string }) {
  const [state, action, isPending] = useActionState(registerAction, null);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <div>
        <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Full Name
        </label>
        <input
          id="reg-name"
          name="fullName"
          type="text"
          required
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>
      <div>
        <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Email Address
        </label>
        <input
          id="reg-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>
      <div>
        <label htmlFor="reg-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Phone (Optional)
        </label>
        <input
          id="reg-phone"
          name="phone"
          type="tel"
          placeholder="+44 7700 900123"
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>
      <div>
        <label htmlFor="reg-password" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Password (min 8 chars)
        </label>
        <input
          id="reg-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>
      {state?.error && <p className="text-xs text-[#8E2F2C]">{state.error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="luxe-btn-sheen w-full bg-[#181615] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2E2723] disabled:opacity-50"
      >
        {isPending ? "Creating Account..." : "Create Account"}
      </button>
      <p className="pt-2 text-center text-xs text-[#5F564D]">
        Already have an account?{" "}
        <Link
          href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
          className="font-semibold text-[#181615] underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}

