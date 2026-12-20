import { useRef, useCallback } from "react";

export function useLongPress(onLongPress, delay = 500) {
  const timerRef = useRef(null);
  const isLongPressRef = useRef(false);

  const start = useCallback(() => {
    isLongPressRef.current = false;
    timerRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      if (typeof window !== "undefined") {
        if (navigator.vibrate) {
          try {
            navigator.vibrate(50);
          } catch (e) {
            // ignore vibration error if not allowed
          }
        }

        // Prevent the mouseup/click from releasing a long press from
        // immediately closing a newly opened drawer/backdrop underneath.
        const suppressClick = (event) => {
          event.preventDefault();
          event.stopPropagation();
          isLongPressRef.current = false;
        };

        window.addEventListener("click", suppressClick, {
          capture: true,
          once: true,
        });

        const cleanupSuppress = () => {
          setTimeout(() => {
            window.removeEventListener("click", suppressClick, {
              capture: true,
            });
            isLongPressRef.current = false;
          }, 0);
        };

        window.addEventListener("mouseup", cleanupSuppress, { once: true });
        window.addEventListener("touchend", cleanupSuppress, { once: true });
      }
      onLongPress();
    }, delay);
  }, [onLongPress, delay]);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleClick = useCallback((e, onClickCallback) => {
    if (isLongPressRef.current) {
      e.preventDefault();
      e.stopPropagation();
      isLongPressRef.current = false;
      return;
    }
    if (onClickCallback) {
      onClickCallback(e);
    }
  }, []);

  return {
    handlers: {
      onMouseDown: start,
      onMouseUp: clear,
      onMouseLeave: clear,
      onTouchStart: start,
      onTouchEnd: clear,
      onTouchMove: clear,
    },
    handleClick,
    isLongPressRef,
  };
}
