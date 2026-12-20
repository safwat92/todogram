import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import AsideMenuItem from "./AsideMenuItem";
import CategoryDrawer from "./CategoryDrawer";
import { db } from "../firebase";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import {
  Check,
  PanelLeftClose,
  Plus,
  SmilePlus,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { useCurrentTask } from "../context.jsx";

const EMOJIS = ["🛒", "🔒", "📚", "💻", "💭", "🛜", "🔗", "🤲", "✏️", "🎯", "⭐", "📌"];

const DESKTOP_TRANSITION = {
  duration: 0.36,
  ease: [0.16, 1, 0.3, 1],
};

const MOBILE_DRAWER_SPRING = {
  type: "spring",
  stiffness: 340,
  damping: 32,
  mass: 0.9,
};

const SIDEBAR_SKELETON_WIDTHS = ["w-24", "w-32", "w-20", "w-28", "w-24"];

const AsideMenu = ({ isMenuHidden, onClose, user, isDesktop }) => {
  const [categories, setCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showCreateCategoryInput, setShowCreateCategoryInput] = useState(false);
  const [selectedEmojie, setSelectedEmojie] = useState(null);
  const [categoryInput, setCategoryInput] = useState("");
  const [selectedCategoryForDrawer, setSelectedCategoryForDrawer] =
    useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const inputRef = useRef(null);

  const navigate = useNavigate();
  const { id } = useParams();
  const { updateCurrentTask } = useCurrentTask();

  useEffect(() => {
    if (!user) {
      setIsLoadingCategories(true);
      return;
    }
    setIsLoadingCategories(true);
    const categroiesRef = collection(db, `users/${user.uid}/categories`);
    const unsub = onSnapshot(categroiesRef, (querySnapshot) => {
      let categoriesArr = [];
      querySnapshot.forEach((category) => {
        categoriesArr.push({
          id: category.id,
          ...category.data(),
        });
      });
      setCategories(categoriesArr);
      setIsLoadingCategories(false);
    });
    return () => {
      unsub();
    };
  }, [user]);

  useEffect(() => {
    if (showCreateCategoryInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showCreateCategoryInput]);

  useEffect(() => {
    if (isDesktop || isMenuHidden) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDesktop, isMenuHidden, onClose]);

  const createCategoryHandler = () => {
    setShowCreateCategoryInput((prev) => !prev);
    setShowEmojiPicker(false);
    setSelectedEmojie(null);
    setCategoryInput("");
  };

  const submitCategoryHandler = async () => {
    const trimmed = categoryInput.trim();
    if (!trimmed || !user) return;
    setShowCreateCategoryInput(false);
    setShowEmojiPicker(false);

    const newCategory = {
      categoryName: trimmed,
      icon: selectedEmojie || "✏️",
    };

    const categoriesRef = doc(collection(db, "users", user.uid, "categories"));
    await setDoc(categoriesRef, newCategory);

    setCategoryInput("");
    setSelectedEmojie(null);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitCategoryHandler();
    } else if (e.key === "Escape") {
      setShowCreateCategoryInput(false);
      setShowEmojiPicker(false);
      setCategoryInput("");
      setSelectedEmojie(null);
    }
  };

  const handleCategoryLongPress = (category) => {
    setSelectedCategoryForDrawer(category);
    setIsDrawerOpen(true);
  };

  const handleUpdateCategory = async (categoryId, updatedData) => {
    if (!user) return;
    const categoryRef = doc(db, "users", user.uid, "categories", categoryId);
    await updateDoc(categoryRef, updatedData);

    if (id === categoryId && updatedData.categoryName) {
      updateCurrentTask(updatedData.categoryName);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!user) return;
    const categoryRef = doc(db, "users", user.uid, "categories", categoryId);
    await deleteDoc(categoryRef);

    if (id === categoryId) {
      navigate("/");
      updateCurrentTask("Inbox");
    }
  };

  const handleItemSelect = () => {
    if (!isDesktop) {
      onClose();
    }
  };

  const sidebarContent = (
    <div className="h-full w-full flex flex-col text-[#f5f5f5] bg-[#17212b]">
      {/* Sidebar Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-[#0b1118]">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/logo.png"
            alt="Todogram"
            className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-white/10"
          />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-[#f5f5f5] truncate">
              Categories
            </h2>
            <p className="text-[11px] text-[#7f91a4] leading-tight">
              {isLoadingCategories ? (
                <span className="inline-block h-2.5 w-12 rounded bg-[#242f3d] animate-pulse align-middle" />
              ) : (
                <>
                  {categories.length}{" "}
                  {categories.length === 1 ? "chat" : "chats"}
                </>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={isDesktop ? "Close sidebar" : "Close menu"}
          title={isDesktop ? "Close sidebar" : "Close menu"}
          className="p-2 rounded-full text-[#7f91a4] hover:text-[#f5f5f5] hover:bg-[#202b36] active:scale-95 transition-all cursor-pointer shrink-0"
        >
          {isDesktop ? (
            <PanelLeftClose className="w-5 h-5" />
          ) : (
            <X className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Categories List */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2 py-2">
        {isLoadingCategories ? (
          <div className="space-y-0.5">
            {SIDEBAR_SKELETON_WIDTHS.map((widthClass, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl animate-pulse"
              >
                <div className="w-9 h-9 rounded-full bg-[#242f3d] shrink-0" />
                <div className={`h-3.5 rounded-md bg-[#242f3d] ${widthClass}`} />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="px-3 py-4 text-xs text-[#7f91a4] text-center">
            No categories yet. Create one below.
          </p>
        ) : (
          categories.map((category, index) => (
            <AsideMenuItem
              key={category.id}
              index={index}
              onSelect={handleItemSelect}
              category={category}
              categ={category.categoryName}
              icon={category.icon}
              to={`/task/${category.id}`}
              onLongPress={handleCategoryLongPress}
            />
          ))
        )}

        {/* Animated Create Category Form */}
        <AnimatePresence initial={false}>
          {showCreateCategoryInput && (
            <motion.div
              key="create-category-form"
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="p-2 rounded-xl bg-[#202b36] border border-[#2b3947] space-y-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Pick emoji"
                    onClick={() => setShowEmojiPicker((prev) => !prev)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-lg shrink-0 transition-colors cursor-pointer ${
                      showEmojiPicker
                        ? "bg-[#2b5278] text-[#f5f5f5]"
                        : "bg-[#242f3d] hover:bg-[#2c3949] text-[#6ab2f2]"
                    }`}
                  >
                    {!selectedEmojie ? (
                      <SmilePlus className="w-4.5 h-4.5" />
                    ) : (
                      selectedEmojie
                    )}
                  </button>
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Category name..."
                    className="flex-1 min-w-0 bg-[#242f3d] border border-transparent rounded-lg px-2.5 py-2 text-sm text-[#f5f5f5] placeholder-[#6c7883] focus:outline-none focus:border-[#5288c1] transition-colors"
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                  <button
                    type="button"
                    aria-label="Save category"
                    onClick={submitCategoryHandler}
                    disabled={!categoryInput.trim()}
                    className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#5288c1] hover:bg-[#6097d1] disabled:opacity-40 disabled:hover:bg-[#5288c1] text-white shrink-0 active:scale-95 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {showEmojiPicker && (
                    <motion.div
                      key="emoji-picker"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-4 gap-1 pt-1">
                        {EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              setSelectedEmojie(emoji);
                              setShowEmojiPicker(false);
                            }}
                            className={`h-9 flex items-center justify-center rounded-lg text-xl transition-all cursor-pointer active:scale-90 ${
                              selectedEmojie === emoji
                                ? "bg-[#2b5278] ring-1 ring-[#6ab2f2]/50"
                                : "hover:bg-[#242f3d]"
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sidebar Footer */}
      <div className="shrink-0 p-3 border-t border-[#0b1118] space-y-2">
        <button
          type="button"
          onClick={createCategoryHandler}
          className={`w-full flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-medium transition-all active:scale-[0.98] cursor-pointer ${
            showCreateCategoryInput
              ? "bg-[#202b36] text-[#7f91a4] hover:text-[#f5f5f5] hover:bg-[#242f3d]"
              : "bg-[#242f3d] text-[#f5f5f5] hover:bg-[#2b5278]"
          }`}
        >
          {showCreateCategoryInput ? (
            <>
              <X className="w-4 h-4" />
              Cancel
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 text-[#6ab2f2]" />
              New category
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {isDesktop ? (
        /* Desktop collapsible flex sidebar */
        <motion.aside
          initial={false}
          animate={{
            width: isMenuHidden ? 0 : 300,
            opacity: isMenuHidden ? 0 : 1,
          }}
          transition={DESKTOP_TRANSITION}
          aria-hidden={isMenuHidden}
          className={`shrink-0 h-dvh overflow-hidden relative z-30 ${
            isMenuHidden
              ? "border-r-0 pointer-events-none"
              : "border-r border-[#0b1118]"
          }`}
        >
          <motion.div
            initial={false}
            animate={{
              x: isMenuHidden ? -24 : 0,
              scale: isMenuHidden ? 0.98 : 1,
            }}
            transition={DESKTOP_TRANSITION}
            className="w-[300px] h-full"
          >
            {sidebarContent}
          </motion.div>
        </motion.aside>
      ) : (
        /* Mobile slide-over drawer + backdrop */
        <AnimatePresence>
          {!isMenuHidden && (
            <>
              <motion.div
                key="mobile-backdrop"
                className="fixed inset-0 z-40 bg-black/80"
                onClick={onClose}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              />
              <motion.aside
                key="mobile-sidebar"
                initial={{ x: "-100%", opacity: 0.85, scale: 0.98 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                exit={{ x: "-100%", opacity: 0.85, scale: 0.98 }}
                transition={MOBILE_DRAWER_SPRING}
                className="fixed inset-y-0 left-0 z-50 w-[85vw] max-w-80 h-dvh rounded-r-2xl overflow-hidden border-r border-[#0b1118] shadow-2xl shadow-black/60"
              >
                {sidebarContent}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      )}

      {/* Category Management Drawer */}
      <CategoryDrawer
        isOpen={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        category={selectedCategoryForDrawer}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
      />
    </>
  );
};

export default AsideMenu;
