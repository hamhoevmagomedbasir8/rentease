import React, { useEffect, useRef, useState } from "react";
import list from "../../assets/line/list.json";
import "./VisualEditor.module.css";

const VisualEditor = ({
  pointSize = 1.1, // Размер точек
  opacity = 0.15, // Прозрачность точек
  color = "#ff1919ff", // Цвет точек
  spacing = 10, // Расстояние между точками
  showLabels = false, // Показывать ли подписи с ID точек
  onPointClick, // Колбэк при клике на точку
}) => {
  // Референсы для canvas и контейнера
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Состояния для масштаба и смещения
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // Состояния для перетаскивания
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Хранилище точек с идентификаторами
  const pointsRef = useRef([]);

  // Функция для генерации уникального ID точки
  const generatePointId = (x, y) => `point_${x}_${y}`;

  // Функция отрисовки сетки точек
  const draw = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Устанавливаем размеры canvas равными размерам контейнера
    canvas.width = width;
    canvas.height = height;

    // Очищаем canvas
    ctx.clearRect(0, 0, width, height);

    // Сохраняем текущее состояние контекста
    ctx.save();

    // Применяем трансформации (смещение и масштаб)
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // Настраиваем стиль точек
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;

    // Вычисляем параметры для отрисовки сетки
    const scaledSpacing = spacing * scale;
    const xCount = Math.floor(width / scaledSpacing) + 2; // +2 для перекрытия
    const yCount = Math.floor(height / scaledSpacing) + 2;
    const startX = Math.floor(-offset.x / scaledSpacing); // Начальная позиция по X
    const startY = Math.floor(-offset.y / scaledSpacing); // Начальная позиция по Y

    // Очищаем массив точек перед новой отрисовкой
    pointsRef.current = [];

    // Отрисовываем сетку точек и сохраняем информацию о них
    for (let y = startY; y < startY + yCount; y++) {
      for (let x = startX; x < startX + xCount; x++) {
        const pointX = x * spacing;
        const pointY = y * spacing;
        const pointId = generatePointId(x, y);

        // Сохраняем информацию о точке
        pointsRef.current.push({
          id: pointId,
          gridX: x,
          gridY: y,
          worldX: pointX,
          worldY: pointY,
          screenX: pointX * scale + offset.x,
          screenY: pointY * scale + offset.y,
          radius: pointSize / scale,
        });

        // Рисуем точку
        ctx.beginPath();
        ctx.arc(pointX, pointY, pointSize / scale, 0, 2 * Math.PI);
        ctx.fill();

        // Если включены подписи, отображаем ID точки
        if (showLabels && scale > 2) {
          ctx.save();
          ctx.fillStyle = "#000000";
          ctx.globalAlpha = 0.7;
          ctx.font = `${8 / scale}px Arial`;
          ctx.textAlign = "center";
          ctx.fillText(pointId, pointX, pointY - 10 / scale);
          ctx.restore();
        }
      }
    }

    // Восстанавливаем состояние контекста
    ctx.restore();
  };

  // Функция для поиска точки по координатам мыши
  const findPointAt = (mouseX, mouseY) => {
    const points = pointsRef.current;
    const tolerance = 10; // Допустимое расстояние от мыши до центра точки

    console.log(points);

    for (const point of points) {
      // Вычисляем расстояние от курсора до центра точки
      const distance = Math.sqrt(
        Math.pow(mouseX - point.screenX, 2) +
          Math.pow(mouseY - point.screenY, 2),
      );

      // Если расстояние меньше радиуса точки + допуск, считаем что попали в точку
      if (distance <= point.radius + tolerance / scale) {
        return point;
      }

      console.log("попали в точку");
    }

    return null;
  };

  // Обработчик клика по canvas
  const handleClick = (e) => {
    console.log("клик мышки");

    if (isDragging) return; // Игнорируем клик если был драг

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Ищем точку под курсором
    const clickedPoint = findPointAt(mouseX, mouseY);
    if (clickedPoint && onPointClick) {
      console.log(mouseX, mouseY);
      onPointClick();
    }
  };

  // Обработчик колесика мыши для масштабирования
  const handleWheel = (e) => {
    e.preventDefault();

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Получаем позицию курсора относительно canvas
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Вычисляем мировые координаты курсора до масштабирования
    const worldX = (mouseX - offset.x) / scale;
    const worldY = (mouseY - offset.y) / scale;

    // Изменяем масштаб (ограничиваем от 1 до 3)
    const newScale = Math.max(
      1,
      Math.min(3, scale + (e.deltaY > 0 ? -0.4 : 0.4)),
    );

    if (newScale !== scale) {
      // Вычисляем новые координаты offset так, чтобы точка под курсором осталась на месте
      const newOffsetX = mouseX - worldX * newScale;
      const newOffsetY = mouseY - worldY * newScale;

      setScale(newScale);
      setOffset({ x: newOffsetX, y: newOffsetY });
    }
  };

  // Эффект для отрисовки при изменении параметров и ресайзе окна
  useEffect(() => {
    draw();
    const handleResize = () => draw();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [pointSize, opacity, color, spacing, scale, offset, showLabels]);

  // Эффект для первоначальной отрисовки
  useEffect(() => {
    draw();
  }, []);

  // Обработчики перетаскивания
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);
  console.log("log");

  // Функция для получения всех точек (может быть полезна извне)
  const getPoints = () => pointsRef.current;

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "calc(100vh - 60px)", // Учитываем высоту header
        overflow: "hidden",
        position: "relative",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          cursor: isDragging ? "grabbing" : "default", // Меняем курсор при перетаскивании
          display: "block",
        }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp} // Отпускаем при выходе за пределы canvas
        onClick={handleClick} // Добавляем обработчик клика
      />
    </div>
  );
};

export default VisualEditor;
