import { useRef, useCallback } from "react";

export function useLongPress(onTrigger, delay = 500) {
  const timerRef = useRef(null);
  const isLongPressRef = useRef(false);

  // 1. للعمل على الموبايل فقط (Touch events)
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

        window.addEventListener("touchend", cleanupSuppress, { once: true });
      }
      onTrigger();
    }, delay);
  }, [onTrigger, delay]);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // 2. للعمل على الديسك توب (Right Click)
  const handleContextMenu = useCallback(
    (e) => {
      e.preventDefault(); // عشان نقفل قائمة المتصفح الافتراضية
      e.stopPropagation();
      onTrigger(e); // بنبعت الـ event لو احتجت إحداثيات الماوس (e.clientX, e.clientY)
    },
    [onTrigger]
  );

  // (اختياري) لو كنت تقصد Double Click بدل Right Click استخدم دي
  const handleDoubleClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      onTrigger(e);
    },
    [onTrigger]
  );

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
      // Touch فقط عشان الـ Long Press ميشتغلش بالماوس وأنت بتعمل Select للنص
      onTouchStart: start,
      onTouchEnd: clear,
      onTouchMove: clear,
      // للرايت كليك على الديسك توب
      onContextMenu: handleContextMenu,
      // لو عايزها دبل كليك شيل السطر اللي فوق وفعل السطر ده:
      // onDoubleClick: handleDoubleClick,
    },
    handleClick,
    isLongPressRef,
  };
}