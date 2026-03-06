import React from "react";
import Header from "../Header/Header";
import styles from "./Layout.module.css";
import VisualEditor from "../VisualEditor/VisualEditor";

const Layout = () => {
  const handlePointClick = (point) => {
    alert("Кликнута точка:", point);
    alert("ID точки:", point.id);
    alert("Координаты сетки:", point.gridX, point.gridY);
  };

  return (
    <>
      <div className={styles.layout} onClick={(e) => console.log(e, "layout")}>
        <Header />
      </div>
      <div>
        <VisualEditor showLabels={true} onPointClick={handlePointClick} />
      </div>
    </>
  );
};

export default Layout;
