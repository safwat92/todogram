import React, { useState, useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "../../components/ui/drawer";
import { Button } from "../../components/ui/button";
import { FaTrash } from "react-icons/fa";

export default function TaskDrawer({
  isOpen,
  onOpenChange,
  task,
  onUpdateTask,
  onDeleteTask,
}) {
  const [taskValue, setTaskValue] = useState("");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setTaskValue(task.value || "");
      setIsConfirmingDelete(false);
    }
  }, [task, isOpen]);

  if (!task) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!taskValue.trim() || isLoading) return;
    setIsLoading(true);
    try {
      await onUpdateTask(task.id, taskValue.trim());
      onOpenChange(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await onDeleteTask(task.id);
      onOpenChange(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent className="bg-[#17212b] border-[#232e3c] text-[#f5f5f5] max-w-sm md:max-w-2xl mx-auto p-4 rounded-t-2xl">
        <DrawerHeader className="p-0 mb-3">
          <DrawerTitle className="text-base font-bold text-white text-right">
            تعديل المهمة
          </DrawerTitle>
        </DrawerHeader>

        <form onSubmit={handleSave} className="space-y-3">
          <textarea
            rows={3}
            value={taskValue}
            onChange={(e) => setTaskValue(e.target.value)}
            placeholder="نص المهمة..."
            className="w-full min-h-[200px] border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-400 resize-none"
          />

          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={isLoading || !taskValue.trim()}
              className="flex-1 text-slate-950 font-bold rounded-xl py-2 cursor-pointer"
            >
              Edit
            </Button>

            {!isConfirmingDelete ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setIsConfirmingDelete(true)}
                className="bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-500/30 rounded-xl px-3 py-2 cursor-pointer"
              >
                <FaTrash />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleDelete}
                disabled={isLoading}
                className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl px-3 py-2 cursor-pointer text-xs"
              >
                تأكيد الحذف
              </Button>
            )}
          </div>
        </form>

        <DrawerFooter className="p-0 mt-2">
          <DrawerClose asChild>
            <Button
              type="button"
              variant="ghost"
              className="w-full text-slate-400 hover:text-white rounded-xl py-1 cursor-pointer text-xs"
            >
              إلغاء
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
