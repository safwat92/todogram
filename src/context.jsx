import { createContext, useState, useContext } from 'react';

// 1. Create the context object
const CurrentTaskContext = createContext();

// 2. Build a custom provider component
export function CurrentTaskProvider({ children }) {
    const [currentTask, setCurrentTask] = useState("inbox");

    const updateCurrentTask = (task) => {
        setCurrentTask(task);
    };

    return (
        <CurrentTaskContext.Provider value={{ currentTask, updateCurrentTask }}>
            {children}
        </CurrentTaskContext.Provider>
    );
}

// 3. Create a custom hook for quick consumption
export function useCurrentTask() {
    return useContext(CurrentTaskContext);
}
