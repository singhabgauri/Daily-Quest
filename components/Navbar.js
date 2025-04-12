"use client";
import React from 'react';
import Link from 'next/link';

const Navbar = () => {
  return (
    <nav className='h-18 bg-blue-950 flex justify-between px-3 items-center text-white'>
        <div className="logo font-bold text-lg">
            Daily Quest
        </div>
        <ul className='flex justify-center items-center text-white gap-6'>
            <Link href="/">Create Tasks</Link>
            <Link href="/">About</Link>
            <Link href="/">Contact</Link>
            <li>
                <Link 
                  href="/login" 
                  className="bg-blue-700 hover:bg-blue-600 text-white py-1 px-4 rounded-md transition-colors"
                >
                  Login
                </Link>
            </li>
        </ul>
    </nav>
  );
};

export default Navbar;
