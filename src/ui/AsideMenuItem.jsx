import React from "react";
import { NavLink } from "react-router";
import { motion } from "motion/react";
import { useCurrentTask } from "../context.jsx";
import { useLongPress } from "../hooks/useLongPress";

const AsideMenuItem = ({
  category,
  categ,
  icon,
  to,
  onSelect,
  onLongPress,
  index = 0,
}) => {
  const { updateCurrentTask } = useCurrentTask();

  const handleLongPress = () => {
    if (onLongPress) {
      onLongPress(category);
    }
  };

  const beforeTasks = () => {
    updateCurrentTask(categ);
    if (onSelect) onSelect();
  };

  const { handlers, handleClick } = useLongPress(handleLongPress, 500);

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.035, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <NavLink
        to={to}
        className={({ isActive }) =>
          [
            "group relative flex items-center px-3 py-0.5 my-2 rounded-xl text-sm font-medium select-none cursor-pointer transition-colors duration-200",
            isActive
              ? "text-white bg-[#2b5278]"
              : "text-[#d5dce2] hover:text-white hover:bg-[#202b36]",
          ].join(" ")
        }
        {...handlers}
        onClick={(e) => handleClick(e, beforeTasks)}
      >
        {({ isActive }) => (
          <>
            <span
              className={`flex items-center justify-center w-9 h-9 rounded-full text-lg shrink-0 transition-colors              }`}
            >
              {icon}
            </span>
            <span className="truncate flex-1">{categ}</span>
          </>
        )}
      </NavLink>
    </motion.div>
  );
};

export default AsideMenuItem;
