import React from 'react'
import { NavLink } from "react-router";
import { useCurrentTask } from '../context.jsx';
import { useLongPress } from '../hooks/useLongPress';

const AsideMenuItem = ({ category, categ, icon, to, setMenu, onLongPress }) => {
  const { updateCurrentTask } = useCurrentTask();

  const handleLongPress = () => {
    if (onLongPress) {
      onLongPress(category);
    }
  };

  const beforeTasks = () => {
    updateCurrentTask(categ);
    setMenu(false);
  };

  const { handlers, handleClick } = useLongPress(handleLongPress, 500);

  return (
    <NavLink
      to={to}
      className="py-1 px-4 mb-1 hover:bg-slate-700 rounded-lg text-sm font-bold block select-none cursor-pointer"
      style={({ isActive }) => ({
        backgroundColor: isActive ? "#314158" : "",
      })}
      {...handlers}
      onClick={(e) => handleClick(e, beforeTasks)}
    >
      <span className="pr-3 text-xl">{icon}</span> {categ}
    </NavLink>
  );
}

export default AsideMenuItem