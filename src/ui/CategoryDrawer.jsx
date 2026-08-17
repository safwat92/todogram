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

const EMOJI_OPTIONS = ["🛒", "🔒", "📚", "💻", "💭", "🛜", "🔗", "🤲", "✏️", "🎯", "⭐", "📌"];

export default function CategoryDrawer({
  isOpen,
  onOpenChange,
  category,
  onUpdateCategory,
  onDeleteCategory,
}) {
  const [categoryName, setCategoryName] = useState("");
  const [icon, setIcon] = useState("✏️");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (category) {
      setCategoryName(category.categoryName || "");
      setIcon(category.icon || "✏️");
      setIsConfirmingDelete(false);
    }
  }, [category, isOpen]);

  if (!category) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!categoryName.trim() || isLoading) return;
    setIsLoading(true);
    try {
      await onUpdateCategory(category.id, {
        categoryName: categoryName.trim(),
        icon: icon,
      });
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
      await onDeleteCategory(category.id);
      onOpenChange(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent className="bg-slate-800 border-slate-700 text-white max-w-sm mx-auto p-4 rounded-t-2xl">
        <DrawerHeader className="p-0 mb-4">
          <DrawerTitle className="text-base font-bold flex items-center justify-between text-white">
            <span className="flex items-center gap-2">
              <span className="text-xl">{icon}</span>
              <span>تعديل القسم</span>
            </span>
          </DrawerTitle>
        </DrawerHeader>

        <form onSubmit={handleSave} className="space-y-3">
          {/* Emoji row */}
          <div className="flex gap-1.5 overflow-x-auto py-1 scrollbar-none">
            {EMOJI_OPTIONS.map((emojiOption, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setIcon(emojiOption)}
                className={`text-xl p-1.5 rounded-lg shrink-0 transition-all ${
                  icon === emojiOption ? "bg-amber-500/20 border border-amber-400 scale-105" : "hover:bg-slate-800"
                }`}
              >
                {emojiOption}
              </button>
            ))}
          </div>

          {/* Input */}
          <input
            type="text"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="اسم القسم"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
          />

          {/* Action buttons */}
          <div className="flex gap-2 pt-1">
            <Button
              type="submit"
              disabled={isLoading || !categoryName.trim()}
              className="flex-1 font-bold rounded-xl py-2 cursor-pointer"
            >
              Save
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

        <DrawerFooter className="p-0 mt-3">
          <DrawerClose asChild>
            <Button
              type="button"
              variant="ghost"
              className="w-full text-slate-400 hover:text-white rounded-xl py-1 cursor-pointer text-xs"
            >
              Cancel
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
