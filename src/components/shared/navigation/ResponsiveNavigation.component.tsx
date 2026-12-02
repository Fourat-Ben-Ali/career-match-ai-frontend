import type { ReactElement } from "react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { classNames } from "primereact/utils";
import type { ResponsiveNavigationProps } from "types";
import SharedButton from "../button/SharedButton.component";
import styles from "./ResponsiveNavigation.module.css";

export const ResponsiveNavigation = ({
  ariaLabel,
  items,
}: ResponsiveNavigationProps): ReactElement => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.navigation}>
      <SharedButton
        appearance="text"
        aria-controls="primary-navigation"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        className={styles.toggle}
        icon={isOpen ? "pi pi-times" : "pi pi-bars"}
        onClick={() => setIsOpen(open => !open)}
      />
      <nav
        aria-label={ariaLabel}
        className={classNames(styles.menu, isOpen && styles.menuOpen)}
        id="primary-navigation"
      >
        {items.map(item => (
          <NavLink
            className={({ isActive }) =>
              classNames(styles.link, isActive && styles.active)
            }
              end={item.to === "/" || item.to === "/app"}
            key={item.to}
            onClick={() => setIsOpen(false)}
            to={item.to}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
