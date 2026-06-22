export default function Disclaimer() {
  return (
    <div className="sticky bottom-0 z-40 border-t border-amber-100 bg-amber-50/80 backdrop-blur">
      <div className="mx-auto max-w-5xl px-4 py-2.5">
        <p className="text-[11px] leading-snug text-amber-800 sm:text-xs">
          <span className="font-semibold">Research &amp; education — not financial advice.</span>{" "}
          Kabi Money surfaces ideas for you to evaluate; it does not give buy signals. Markets are
          uncertain and nothing here is guaranteed. You are responsible for your own decisions.
          Never invest money you can&apos;t afford to lose.
        </p>
      </div>
    </div>
  );
}
