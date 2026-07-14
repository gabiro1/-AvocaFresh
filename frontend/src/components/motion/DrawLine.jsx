import { m } from 'framer-motion';

export default function DrawLine({
  className,
  direction = 'horizontal',
  delay = 0,
  duration = 1,
  ...props
}) {
  const isHorizontal = direction === 'horizontal';

  return (
    <m.div
      className={className}
      initial={{ scaleX: isHorizontal ? 0 : 1, scaleY: isHorizontal ? 1 : 0 }}
      whileInView={{ scaleX: 1, scaleY: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration, delay, ease: 'easeOut' }}
      style={{ originX: 0, originY: 0 }}
      {...props}
    />
  );
}
