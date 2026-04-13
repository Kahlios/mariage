import { useEffect, useRef, useState } from "react";
import { Box, type SxProps, type Theme } from "@mui/material";

type Variant = "fadeUp" | "fadeIn" | "fadeUpStagger";

interface AnimateOnScrollProps {
  children: React.ReactNode;
  variant?: Variant;
  delay?: number;
  duration?: number;
  threshold?: number;
  sx?: SxProps<Theme>;
  component?: React.ElementType;
}

const variants: Record<Variant, { from: React.CSSProperties; to: React.CSSProperties }> = {
  fadeUp: {
    from: { opacity: 0, transform: "translateY(28px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
  fadeIn: {
    from: { opacity: 0 },
    to: { opacity: 1 },
  },
  fadeUpStagger: {
    from: { opacity: 0, transform: "translateY(20px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
};

export function AnimateOnScroll({
  children,
  variant = "fadeUp",
  delay = 0,
  duration = 0.6,
  threshold = 0.1,
  sx,
  component = "div",
}: AnimateOnScrollProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setVisible(true);
        });
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  const v = variants[variant];
  const transition = `opacity ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s, transform ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s`;

  return (
    <Box
      ref={ref as React.RefObject<HTMLDivElement>}
      component={component}
      sx={{
        ...(visible ? v.to : v.from),
        transition,
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}
