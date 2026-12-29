"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction } from "@/actions/store";

export function ReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState(5);
  const [state, action, isPending] = useActionState(submitReviewAction, null);

  return (
    <form action={action} className="border border-[#E2D9CD] bg-white p-6">
      <h3 className="font-serif text-2xl text-[#181615]">Write a Review</h3>
      <p className="mt-1 text-xs text-[#5F564D]">
        Verified purchase badges appear automatically if your account has a delivered order for this unit.
      </p>

      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      <div className="mt-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Rating</span>
        <div className="mt-1.5 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`Rate ${n} out of 5 stars`}
              className="p-0.5"
            >
              <Star
                className={`h-5 w-5 transition ${
                  n <= rating ? "fill-[#8A6B44] text-[#8A6B44]" : "text-[#CFC6BA]"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="review-title" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Headline
        </label>
        <input
          id="review-title"
          name="title"
          required
          minLength={3}
          placeholder="e.g. Undetectable hairline and buttery curls"
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="review-comment" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
          Your Experience
        </label>
        <textarea
          id="review-comment"
          name="comment"
          required
          minLength={10}
          rows={3}
          placeholder="Share details on lace melt, softness, shipping speed, and cap fit..."
          className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
        />
      </div>

      {state?.error && <p className="mt-3 text-xs text-[#8E2F2C]">{state.error}</p>}
      {state?.message && <p className="mt-3 text-xs text-[#264E3B]">{state.message}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="mt-5 bg-[#181615] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition hover:bg-[#2E2723] disabled:opacity-50"
      >
        {isPending ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}

