import { useState } from "react";
import { MdDelete } from "react-icons/md";
import { useLongPress } from "../hooks/useLongPress";

const URL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
const URL_CHECK_REGEX = /^(https?:\/\/[^\s]+|www\.[^\s]+)$/i;

const renderTextWithLinks = (text) => {
  if (!text) return null;

  return text.split(URL_REGEX).map((part, index) => {
    if (URL_CHECK_REGEX.test(part)) {
      const href = part.startsWith("http") ? part : `https://${part}`;
      return (
        <a
          key={index}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-[#78c6ff] underline underline-offset-2 hover:text-[#a8dcff] break-all transition-colors"
        >
          {part}
        </a>
      );
    }
    return part;
  });
};

const TaskItem = ({ task, value, id, onDeleteTask, timestamp, onLongPress }) => {
  const [showDeleteIcon, setShowDeleteIcon] = useState(false);

  const dateFormat = {
    hour: "2-digit",
    minute: "2-digit",
  };

  let taskDate = "";

  if (timestamp) {
    taskDate = timestamp?.toDate().toLocaleString("en-US", dateFormat);
  } else {
    taskDate = new Date().toLocaleString("en-US", dateFormat);
  }

  const handleLongPress = () => {
    if (onLongPress) {
      onLongPress(task || { id, value, timestamp });
    }
  };

  const { handlers } = useLongPress(handleLongPress, 500);

  return (
    <div
      {...handlers}
      className="cursor-text rounded-2xl rounded-br-sm bg-[#2b5278] px-3.5 py-2 min-w-40 flex flex-col relative whitespace-pre-line cursor-pointer hover:bg-[#325e89] transition-colors shadow-sm shadow-black/20 text-[#f5f5f5]"
    >
      <span>{renderTextWithLinks(value)}</span>
      <span className="text-[#8eb3d3] text-[11px] text-right mt-0.5 select-none cursor-default">{taskDate}</span>
      {showDeleteIcon && (
        <MdDelete
          onClick={(e) => {
            e.stopPropagation();
            onDeleteTask(id);
          }}
          className="box-content p-1 rounded-full bg-slate-600 absolute -left-10 top-1/2 text-red-400 -translate-y-1/2 text-xl hover:bg-slate-500 transition-colors"
        />
      )}
    </div>
  );
};

export default TaskItem;

