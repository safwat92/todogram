import React, {useEffect, useState} from "react";
import { RxHamburgerMenu } from "react-icons/rx";
import {getDoc, doc} from "firebase/firestore"
import {auth, db} from '../firebase.js'
import { useCurrentTask } from "../context.jsx";
import {  getAuth, signOut } from "firebase/auth";
import { Navigate } from "react-router-dom";

const Header = ({ toggleMenu }) => {
  const { currentTask } = useCurrentTask();
  const [showMenu, setShowMenu] = useState(false);  
  const auth = getAuth();

  const logout = async () => {
    await signOut(auth);
    Navigate("/login");
  };

  return (
    <div className="flex items-center justify-between px-5 py-3 shadow relative">
      <div className="flex gap-4 items-center">
        <RxHamburgerMenu
          className="text-2xl stroke-[.3px] cursor-pointer"
          onClick={toggleMenu}
        />
        <h2 className="select-none">{currentTask}</h2>
      </div>
      <div className="left-section select-none">
        <div onClick={() => setShowMenu(!showMenu)} className=" rounded-full bg-purple-500 w-10 h-10 text-white flex items-center justify-center cursor-pointer">
          <span className="">AS</span>
          {showMenu && <div className="absolute bottom-[-98px] w-[200px] border">
            <ul>
              <li className="p-3">Profile</li>
              <li className="p-3" onClick={logout}>Logout</li>
            </ul>
          </div>}
        </div>
      </div>
    </div>
  );
};

export default Header;
