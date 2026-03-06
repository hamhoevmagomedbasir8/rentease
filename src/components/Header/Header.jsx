import React from "react";
import styles from "./Header.module.css";

const Header = () => {
  return (
    <header onClick={(e) => console.log(e, "header")} className={styles.header}>
      <div className={styles.logo}>
        <span translate="no">
          <span className={styles.rent} translate="no">
            Rent
          </span>
          Visual
        </span>
      </div>
      <div className={styles.Main}>
        <div className={styles.controlsMain}>
          <a href="https://google.com">Главная</a>
        </div>
        <span className={styles.slesh} translate="no">
          |
        </span>
        <div className={styles.controlsMain}>
          Вид
        </div>

        <span className={styles.slesh} translate="no">
          |
        </span>
        <div className={styles.controlsMain}>Редактор</div>
        <div className={styles.controlsMain}>🖶 Документ</div>
        <span className={styles.slesh} translate="no">
          |
        </span>
        <div className={styles.controlsMain}>Параметры</div>
      </div>
    </header>
  );
};

export default Header;
