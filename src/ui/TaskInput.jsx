import React, { useRef, useState } from "react";
import { IoSend } from "react-icons/io5";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useParams } from "react-router";
import { db } from "../firebase";

const TaskInput = ({ user }) => {
  const taskInput = useRef("");
  const [task, setTask] = useState("");
  const { id } = useParams();

  const handleTaskInput = (e) => {
    setTask(e.target.value);
    const input = taskInput.current;
    input.style.height = "auto"; // reset
    input.style.height = input.scrollHeight + "px"; // grow
  };

  const handleKeyDown = (e) => {
    if (isMobileDevice()) return;
    if (e.key == "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isMobileDevice = () => {
    if (typeof window === "undefined") return false;
    return "ontouchstart" in window || navigator.maxTouchPoints > 0;
  };

  const handleSubmit = async () => {
    if (!task || !id || !user) return;
    taskInput.current.style.height = "auto";

    taskInput.current.focus();

    const taskObj = {
      value: task,
      sendDate: serverTimestamp(),
    };

    setTask("");

    const tasksRef = collection(db, `users/${user.uid}/categories/${id}/tasks`);
    try {
      await addDoc(tasksRef, taskObj);
    } catch (err) {
      console.error(err.message);
    }
  };

  return (
    <div className="shrink-0 w-full px-4 py-3 bg-[#17212b] border-t border-[#0b1118]">
      <div className="flex items-end gap-2.5">
        {/* Textarea */}
        <textarea
          ref={taskInput}
          rows={1}
          placeholder="Write a message..."
          className="flex-1 bg-[#242f3d] text-[#f5f5f5] placeholder-[#6c7883] resize-none outline-none max-h-40 rounded-2xl py-2.5 px-4 border border-transparent focus:border-[#5288c1]/60 transition-colors"
          value={task}
          onChange={(e) => handleTaskInput(e)}
          onKeyDown={(e) => handleKeyDown(e)}
        />

        {/* Send Button */}
        <button
          onClick={handleSubmit}
          className="w-11 h-11 flex items-center justify-center bg-[#5288c1] hover:bg-[#6097d1] active:scale-95 text-white rounded-full transition text-lg shrink-0 cursor-pointer"
        >
          <IoSend />
        </button>
      </div>
    </div>
  );
};

export default TaskInput;
