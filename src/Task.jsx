import React, { useState, useEffect } from "react";
import Header from "./ui/Header";
import TaskInput from "./ui/TaskInput";
import TasksWrapper from "./ui/TasksWrapper";
import AsideMenu from "./ui/AsideMenu";
import { getAuth, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { useNavigate, useParams } from "react-router";
import { useWindowWidth } from "./hooks/useWindowWidth";

const auth = getAuth();

const Task = () => {
    const [tasks, setTasks] = useState([]);
    const [user, setUser] = useState();
    const windowWidth = useWindowWidth();
    const isDesktop = windowWidth >= 768;

    const [menuHidden, setMenuHidden] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth < 768 : true
    );
    const navigate = useNavigate();
    const auth = getAuth();
    const { id } = useParams();

    useEffect(() => {
        setMenuHidden(!isDesktop);
    }, [isDesktop]);

    const onFetchTasks = (taskValue) => {
        setTasks(taskValue);
    };

    const onAddTask = (taskValue) => {
        setTasks((prev) => [...prev, taskValue]);
    };

    const onDeleteTask = async (taskId) => {
        const taskDoc = doc(
            db,
            `users/${user.uid}/categories/${id}/tasks/${taskId}`,
        );
        await deleteDoc(taskDoc);
    };

    const onUpdateTask = async (taskId, updatedValue) => {
        const taskDoc = doc(
            db,
            `users/${user.uid}/categories/${id}/tasks/${taskId}`,
        );
        await updateDoc(taskDoc, { value: updatedValue });
    };

    const toggleMenu = () => {
        setMenuHidden((prev) => !prev);
    };

    const closeMenu = () => {
        setMenuHidden(true);
    };

    const singUserOut = async () => {
        await signOut(auth);
        console.log("logged out");
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user) navigate("/login");
            setUser(user);
            console.log("Current User", user);
        });

        return () => unsubscribe();
    }, []);

    return (
        <div className="text-[#f5f5f5] bg-[#0e1621] h-dvh w-full flex overflow-hidden relative">
            <AsideMenu
                isMenuHidden={menuHidden}
                onClose={closeMenu}
                user={user}
                isDesktop={isDesktop}
            />
            <div className="flex-1 flex flex-col min-w-0 h-dvh relative overflow-hidden chat-bg">
                <Header
                    toggleMenu={toggleMenu}
                    isMenuHidden={menuHidden}
                    isDesktop={isDesktop}
                    user={user}
                    id={id}
                />
                {/*<button onClick={logout} className="p-2 bg-slate-900 cursor-pointer">logout test</button>}*/}
                <TasksWrapper
                    user={user}
                    tasks={tasks}
                    onFetchTasks={(value) => onFetchTasks(value)}
                    onDeleteTask={onDeleteTask}
                    onUpdateTask={onUpdateTask}
                />
                <TaskInput user={user} />
            </div>
        </div>
    );
};

export default Task;
