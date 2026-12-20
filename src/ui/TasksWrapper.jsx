import React, { useState, useEffect, useRef } from "react";
import TaskItem from "./TaskItem";
import TaskDrawer from "./TaskDrawer";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import { useParams } from "react-router";

const SKELETON_BUBBLES = [
  { width: "w-48", lines: 1 },
  { width: "w-64", lines: 2 },
  { width: "w-40", lines: 1 },
  { width: "w-56", lines: 2 },
  { width: "w-44", lines: 1 },
  { width: "w-48", lines: 1 },
  { width: "w-64", lines: 2 },
  { width: "w-48", lines: 1 },
  { width: "w-64", lines: 2 },
];

const TasksWrapper = ({ user, tasks, onFetchTasks, onDeleteTask, onUpdateTask }) => {
  const wrapper = useRef(null);
  const { id } = useParams();
  const [selectedTaskForDrawer, setSelectedTaskForDrawer] = useState(null);
  const [isTaskDrawerOpen, setIsTaskDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const el = wrapper.current;
    if (el) {
      el.scrollTo(0, el.scrollHeight);
    }
  }, [tasks]);

  useEffect(() => {
    if (!user || !id) return;
    setIsLoading(true);
    const tasksRef = collection(db, `users/${user.uid}/categories/${id}/tasks`);

    const q = query(tasksRef, orderBy("sendDate", "asc"));

    const unsub = onSnapshot(q, (snapshot) => {
      let tasksArr = [];
      snapshot.forEach((task) => {
        tasksArr.push({
          id: task.id,
          ...task.data(),
        });
      });
      onFetchTasks(tasksArr);
    //   setIsLoading(false);
    });

    return () => {
      unsub();
    };
  }, [user, id]);

  const handleTaskLongPress = (task) => {
    setSelectedTaskForDrawer(task);
    setIsTaskDrawerOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex-1 min-h-0 w-full flex flex-col items-end px-4 py-6 overflow-y-auto">
        <div className="flex flex-col items-end gap-3 mt-auto w-full max-w-70">
          {SKELETON_BUBBLES.map((bubble, idx) => (
            <div
              key={idx}
              className={`rounded-2xl rounded-br-sm bg-[#1c2c3d] px-3.5 py-3.5 ${bubble.width} max-w-full animate-pulse`}
            >
              <div className="h-3 w-full rounded bg-[#2b5278]/50" />
              {bubble.lines > 1 && (
                <div className="h-3 w-3/4 rounded bg-[#2b5278]/40 mt-2" />
              )}
              <div className="h-2 w-10 rounded bg-[#2b5278]/35 mt-2.5 ml-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tasks.length == 0) {
    return (<div className="flex-1 min-h-0 w-full flex flex-col justify-center items-center px-4 py-6 overflow-y-auto">
    <img src="/not-found.png" alt="not found" className="max-w-xs w-full object-contain" />
    <div className="text-base mt-[-45px] text-center text-[#7f91a4]">Start by adding your first Todo here!</div>
  </div>)
  }

  return (
    <>
      <div
        ref={wrapper}
        className="flex-1 min-h-0 w-full flex flex-col items-end px-4 py-6 overflow-y-auto"
      >
        <div className="flex flex-col items-end max-w-80 md:max-w-120 gap-3 mt-auto">
          {tasks &&
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                id={task.id}
                value={task.value}
                timestamp={task.sendDate}
                onDeleteTask={onDeleteTask}
                onLongPress={handleTaskLongPress}
              />
            ))}
        </div>
        
      </div>

      <TaskDrawer
        isOpen={isTaskDrawerOpen}
        onOpenChange={setIsTaskDrawerOpen}
        task={selectedTaskForDrawer}
        onUpdateTask={onUpdateTask}
        onDeleteTask={onDeleteTask}
      />
    </>
  );
};

export default TasksWrapper;

