(function () {
  const STEP = 16; // Movement step in pixels
  const MOVE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

  const box = document.getElementById('box');
  const stage = document.getElementById('stage');
  const obstacle = document.getElementById('obstacle');

  if (!box || !stage) {
    return;
  }

  let dragOffset = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

  // Calculate box travel boundaries inside the stage
  const getLimits = () => {
    const stageRect = stage.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    return {
      minX: 0,
      minY: 0,
      maxX: stageRect.width - boxRect.width,
      maxY: stageRect.height - boxRect.height
    };
  };

  const hasCollision = () => {
    if (!obstacle) return false;

    const boxRect = box.getBoundingClientRect();
    const obstacleRect = obstacle.getBoundingClientRect();

    return !(
      boxRect.right <= obstacleRect.left ||
      boxRect.left >= obstacleRect.right ||
      boxRect.bottom <= obstacleRect.top ||
      boxRect.top >= obstacleRect.bottom
    );
  };

  const applyPosition = (x, y) => {
    const { minX, minY, maxX, maxY } = getLimits();
    const nextX = clamp(x, minX, maxX);
    const nextY = clamp(y, minY, maxY);
    const previous = { left: box.offsetLeft, top: box.offsetTop };

    box.style.left = `${nextX}px`;
    box.style.top = `${nextY}px`;

    if (hasCollision()) {
      box.style.left = `${previous.left}px`;
      box.style.top = `${previous.top}px`;
    }
  };

  const moveBy = (dx, dy) => {
    applyPosition(box.offsetLeft + dx, box.offsetTop + dy);
  };

  const handleKeyDown = event => {
    if (!MOVE_KEYS.has(event.key)) return;

    event.preventDefault();
    switch (event.key) {
      case 'ArrowLeft':
        moveBy(-STEP, 0);
        break;
      case 'ArrowRight':
        moveBy(STEP, 0);
        break;
      case 'ArrowUp':
        moveBy(0, -STEP);
        break;
      case 'ArrowDown':
        moveBy(0, STEP);
        break;
      default:
    }
  };

  const handleClick = event => {
    if (event.target.closest('header')) return;

    const stageRect = stage.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    const clickX = event.clientX - stageRect.left;
    const clickY = event.clientY - stageRect.top;
    const targetX = clickX - boxRect.width / 2;
    const targetY = clickY - boxRect.height / 2;

    applyPosition(targetX, targetY);
  };

  const handleMouseDown = event => {
    dragOffset = {
      dx: event.clientX - box.offsetLeft,
      dy: event.clientY - box.offsetTop
    };
    event.preventDefault();
  };

  const handleMouseMove = event => {
    if (!dragOffset) return;
    applyPosition(event.clientX - dragOffset.dx, event.clientY - dragOffset.dy);
  };

  const handleMouseUp = () => {
    dragOffset = null;
  };

  const handleResize = () => {
    applyPosition(box.offsetLeft, box.offsetTop);
  };

  stage.addEventListener('keydown', handleKeyDown);
  stage.addEventListener('click', handleClick);
  box.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
  window.addEventListener('resize', handleResize);

  // Focus the stage container so keyboard navigation works immediately
  stage.focus();
})();
