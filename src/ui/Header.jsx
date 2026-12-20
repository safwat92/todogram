import React, {useEffect, useState} from "react";
import { RxHamburgerMenu } from "react-icons/rx";
import { PanelLeftOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {getDoc, doc} from "firebase/firestore"
import {auth, db} from '../firebase.js'
import { useCurrentTask } from "../context.jsx";
import {  getAuth, signOut } from "firebase/auth";
import { Navigate } from "react-router-dom";

const Header = ({ toggleMenu, isMenuHidden = true, isDesktop = false }) => {
  const { currentTask } = useCurrentTask();
  const [showMenu, setShowMenu] = useState(false);  
  const auth = getAuth();

  const logout = async () => {
    await signOut(auth);
    Navigate("/login");
  };

  const showToggleButton = !isDesktop || isMenuHidden;

  return (
    <div className="shrink-0 flex items-center justify-between px-4 md:px-5 py-3 bg-[#17212b] border-b border-[#0b1118] relative z-20 w-full">
      <div className="flex gap-3 items-center min-w-0">
        <AnimatePresence initial={false} mode="popLayout">
          {showToggleButton && (
            <motion.button
              key="sidebar-toggle"
              type="button"
              onClick={toggleMenu}
              aria-label="Open menu"
              title="Open sidebar"
              initial={{ opacity: 0, scale: 0.85, x: -6 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85, x: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="p-2 -ml-1 rounded-full text-[#7f91a4] hover:text-[#f5f5f5] hover:bg-[#202b36] active:scale-95 transition-colors cursor-pointer shrink-0"
            >
              {isDesktop ? (
                <PanelLeftOpen className="w-5 h-5" />
              ) : (
                <RxHamburgerMenu className="text-xl stroke-[.3px]" />
              )}
            </motion.button>
          )}
        </AnimatePresence>
        <h2 className="select-none font-semibold text-base text-[#f5f5f5] truncate">{currentTask}</h2>
      </div>
      <div className="left-section select-none">
        <div onClick={() => setShowMenu(!showMenu)} className="rounded-full bg-[#5288c1] hover:bg-[#6097d1] transition-colors w-9 h-9 text-white text-sm font-semibold flex items-center justify-center cursor-pointer relative">
          <span className="">AS</span>
          {showMenu && (
            <div className="absolute right-0 top-12 w-[180px] bg-[#17212b] border border-[#232e3c] rounded-xl shadow-xl shadow-black/40 overflow-hidden z-30">
              <ul>
                <li className="px-4 py-2.5 text-sm text-[#f5f5f5] hover:bg-[#202b36] transition-colors">Profile</li>
                <li className="px-4 py-2.5 text-sm text-[#e5534b] hover:bg-[#202b36] transition-colors" onClick={logout}>Logout</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
