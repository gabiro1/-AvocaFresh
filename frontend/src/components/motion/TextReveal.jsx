import { m } from 'framer-motion';

export default function TextReveal({ children, className, ...props }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </m.div>
  );
}
