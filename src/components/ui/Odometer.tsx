import { useEffect } from "react";
import { motion, useAnimationControls } from "framer-motion";

const DIGITS = Array.from({ length: 20 }, (_, i) => i % 10);

function Digit({ digit, roll }: { digit: number; roll: number }) {
  const controls = useAnimationControls();

  useEffect(() => {
    controls.set({ y: `${-digit}em` });
  }, [digit, controls]);

  useEffect(() => {
    if (!roll) return;
    // Spin one full revolution, then snap back to the resting digit
    controls
      .start({ y: `${-(digit + 10)}em`, transition: { duration: 0.8, ease: [0.65, 0, 0.35, 1] } })
      .then(() => controls.set({ y: `${-digit}em` }));
  }, [roll, digit, controls]);

  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden leading-none">
      <motion.span className="absolute inset-x-0 top-0 flex flex-col" animate={controls} initial={{ y: `${-digit}em` }}>
        {DIGITS.map((d, i) => (
          <span key={i} className="block h-[1em] text-center leading-none">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Odometer-style number: increment `roll` to spin the digits. */
export function Odometer({ value, roll }: { value: number; roll: number }) {
  const digits = String(value).split("").map(Number);
  return (
    <span className="tnum inline-flex h-[1em] items-center leading-none" aria-label={String(value)}>
      <span aria-hidden className="inline-flex">
        {digits.map((d, i) => (
          <Digit key={i} digit={d} roll={roll} />
        ))}
      </span>
    </span>
  );
}
