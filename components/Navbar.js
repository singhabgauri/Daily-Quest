"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const Navbar = () => {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme") === "dark";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  const toggleDark = () => {
    const newTheme = !dark;
    setDark(newTheme);
    document.documentElement.classList.toggle("dark", newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  return (
    <nav className='h-18  bg-blue-200 flex justify-center items-center text-black dark:bg-blue-950 dark:text-white'>     
      <div className="logo font-bold text-lg">
        Daily Quest
      </div>
        {/* Theme Toggle Button */}
        <button 
          onClick={toggleDark} 
          className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded cursor-pointer absolute right-4"
        >
          {dark ? "☀️" : "🌙"}
        </button>     
    </nav>
  );
};

export default Navbar;