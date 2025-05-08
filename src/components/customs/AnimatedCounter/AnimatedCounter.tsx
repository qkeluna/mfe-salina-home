import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';

interface CounterProps {
  target: string | number;
  duration?: number;
}

const parseValue = (input: string): { number: number; suffix: string } => {
  const match = input.match(/^([\d,.]+)([a-zA-Z]*)$/);
  if (!match) return { number: 0, suffix: '' };
  return {
    number: parseFloat(match[1].replace(/,/g, '')),
    suffix: match[2],
  };
};

/**
 * AnimatedCounter Component
 *
 * A React component that animates counting from zero to a target number.
 *
 * @component
 * @example
 * // Basic usage
 * <AnimatedCounter target={1000} />
 *
 * // With custom duration
 * <AnimatedCounter target="1.5K" duration={3} />
 *
 * @param {object} props - Component props
 * @param {string|number} props.target - The target number to count to. Can include suffixes like 'K', 'M', etc.
 * @param {number} [props.duration=2] - Animation duration in seconds
 *
 * @returns {JSX.Element} Animated counter that smoothly transitions to the target value
 */
const AnimatedCounter = ({ target, duration = 2 }: CounterProps) => {
  const { number: targetNumber, suffix } = parseValue(target.toString());
  const count = useMotionValue(0);
  const [display, setDisplay] = useState('0');

  const rounded = useTransform(count, (latest) => {
    // Show decimals only if target has decimals
    const hasDecimal =
      target.toString().includes('.') ||
      target.toString().includes('k') ||
      target.toString().includes('K');
    const value = hasDecimal
      ? latest.toFixed(1)
      : Math.round(latest).toString();
    return `${value}${suffix}`;
  });

  useEffect(() => {
    const controls = animate(count, targetNumber, {
      duration,
      ease: 'easeOut',
      onUpdate: () => {
        setDisplay(`${rounded.get()}`);
      },
    });

    return controls.stop;
  }, [target]);

  return (
    <motion.span aria-label={`Counter value ${display}`}>{display}</motion.span>
  );
};

export default AnimatedCounter;
