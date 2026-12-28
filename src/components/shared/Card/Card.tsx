import { forwardRef } from "react";
import type { CardProps, CardSectionProps } from "./Card.types";
import styles from "./Card.module.css";

const PADDING_CLASS = {
  none: styles.padNone,
  sm: styles.padSm,
  md: styles.padMd,
  lg: styles.padLg,
} as const;

const CardRoot = forwardRef<HTMLElement, CardProps>(function Card(
  {
    variant = "default",
    padding = "md",
    interactive = false,
    selected = false,
    disabled = false,
    menuOpen = false,
    overflow,
    as: Component = "section",
    className,
    children,
    ...rest
  },
  ref
) {
  const isInteractive = interactive || variant === "interactive";

  return (
    <Component
      ref={ref as never}
      className={[
        styles.card,
        styles[variant],
        PADDING_CLASS[padding],
        isInteractive ? styles.interactive : "",
        selected ? styles.selected : "",
        disabled ? styles.disabled : "",
        menuOpen ? styles.menuOpen : "",
        overflow === "clip" ? styles.overflowClip : "",
        overflow === "visible" ? styles.overflowVisible : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </Component>
  );
});

const CardHeader = forwardRef<HTMLDivElement, CardSectionProps>(function CardHeader(
  { className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={[styles.header, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </div>
  );
});

const CardBody = forwardRef<HTMLDivElement, CardSectionProps>(function CardBody(
  { className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={[styles.body, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </div>
  );
});

const CardFooter = forwardRef<HTMLDivElement, CardSectionProps>(function CardFooter(
  { className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={[styles.footer, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </div>
  );
});

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
});

export default Card;
