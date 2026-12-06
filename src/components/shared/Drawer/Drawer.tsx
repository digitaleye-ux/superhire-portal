import { forwardRef } from "react";
import type { DrawerProps, DrawerSectionProps } from "./Drawer.types";
import styles from "./Drawer.module.css";

const DrawerRoot = forwardRef<HTMLElement, DrawerProps>(function Drawer(
  { elevated = false, className, children, ...rest },
  ref
) {
  return (
    <aside
      ref={ref}
      className={[styles.drawer, elevated ? styles.elevated : "", className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </aside>
  );
});

const DrawerHeader = forwardRef<HTMLDivElement, DrawerSectionProps>(function DrawerHeader(
  { className, children, ...rest },
  ref
) {
  return (
    <header ref={ref} className={[styles.header, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </header>
  );
});

const DrawerBody = forwardRef<HTMLDivElement, DrawerSectionProps>(function DrawerBody(
  { className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={[styles.body, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </div>
  );
});

const DrawerFooter = forwardRef<HTMLDivElement, DrawerSectionProps>(function DrawerFooter(
  { className, children, ...rest },
  ref
) {
  return (
    <footer ref={ref} className={[styles.footer, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </footer>
  );
});

export const Drawer = Object.assign(DrawerRoot, {
  Header: DrawerHeader,
  Body: DrawerBody,
  Footer: DrawerFooter,
});

export default Drawer;
