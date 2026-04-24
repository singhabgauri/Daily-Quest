"use client"
import React, { useState, useRef, useEffect } from 'react'
import confetti from 'canvas-confetti';

const Page = () => {
    // Move ALL state declarations to the top, before any useEffect hooks
    const [popup, setPopup] = useState(false)
    const [openDropdown, setOpenDropdown] = useState(null);
    const [selectedOption1, setSelectedOption1] = useState("Task Type ");
    const [selectedOption2, setSelectedOption2] = useState("Task Category");
    const [taskName, setTaskName] = useState("");
    const [sections, setSections] = useState([]); // This needs to be moved up!
    const [xp, setXp] = useState(0);
    const [level, setLevel] = useState(1);
    const [levelXp, setLevelXp] = useState(100);
    const [streak, setStreak] = useState(0);
    const [lastLogin, setLastLogin] = useState(null);
    const [badges, setBadges] = useState([
        { id: 1, name: "First Quest", description: "Complete your first task", unlocked: false, icon: "🎯" },
        { id: 2, name: "Voyager", description: "Reach level 2", unlocked: false, icon: "⭐" },
        { id: 3, name: "Taskmaster", description: "Complete 5 tasks", unlocked: false, icon: "🏆" },
        { id: 4, name: "Navigator", description: "Complete tasks 3 days in a row", unlocked: false, icon: "🔥" },
    ]);

    // Refs
    const dropdownRef1 = useRef(null);
    const dropdownRef2 = useRef(null);
    
    // Options for dropdowns
    const options = ['Work Task', 'Home Task', 'Personal Task'];
    const categoryOptions = ['Habit', 'One-time', 'Daily'];

    // Now all the useEffect hooks after state initialization
    useEffect(() => {
        const today = new Date().toDateString();
        const storedLastLogin = localStorage.getItem('lastLoginDate');
        const storedStreak = parseInt(localStorage.getItem('streak') || '0');
        
        if (storedLastLogin) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayString = yesterday.toDateString();
            
            if (storedLastLogin === yesterdayString) {
                // Consecutive day login
                setStreak(storedStreak + 1);
                localStorage.setItem('streak', (storedStreak + 1).toString());
            } else if (storedLastLogin !== today) {
                // Missed a day, reset streak
                setStreak(1);
                localStorage.setItem('streak', '1');
            } else {
                // Same day login
                setStreak(storedStreak);
            }
        } else {
            // First time login
            setStreak(1);
            localStorage.setItem('streak', '1');
        }
        
        // Update last login
        localStorage.setItem('lastLoginDate', today);
        setLastLogin(today);
    }, []);

    useEffect(() => {
        const newBadges = [...badges];
        
        // Check total completed tasks
        const totalCompleted = sections.filter(s => s.completed).length;
        
        // First task badge
        if (totalCompleted >= 1 && !badges[0].unlocked) {
            newBadges[0].unlocked = true;
            alert(`🎉 Badge Unlocked: ${badges[0].name}!`);
        }
        
        // Level 2 badge
        if (level >= 2 && !badges[1].unlocked) {
            newBadges[1].unlocked = true;
            alert(`🎉 Badge Unlocked: ${badges[1].name}!`);
        }
        
        // Complete 5 tasks badge
        if (totalCompleted >= 5 && !badges[2].unlocked) {
            newBadges[2].unlocked = true;
            alert(`🎉 Badge Unlocked: ${badges[2].name}!`);
        }
        
        // 3-day streak badge
        if (streak >= 3 && !badges[3].unlocked) {
            newBadges[3].unlocked = true;
            alert(`🎉 Badge Unlocked: ${badges[3].name}!`);
        }
        
        setBadges(newBadges);
    }, [sections, level, streak]);

    useEffect(() => {
        console.log("State updated - selectedOption1:", selectedOption1);
        console.log("State updated - selectedOption2:", selectedOption2);
    }, [selectedOption1, selectedOption2]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (
                dropdownRef1.current && !dropdownRef1.current.contains(event.target) &&
                dropdownRef2.current && !dropdownRef2.current.contains(event.target)
            ) {
                setOpenDropdown(null);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Handle option selection for both dropdowns
    const handleSelect = (option, dropdownNumber) => {
        console.log(`✅ Option selected for dropdown ${dropdownNumber}:`, option);
        if (dropdownNumber === 1) {
            setSelectedOption1(option);
        } else if (dropdownNumber === 2) {
            setSelectedOption2(option);
        }
        setOpenDropdown(null);
    };

    // Toggle popup
    const handleAddTaskClick = () => {
        setPopup(true);
    };

    // Toggle dropdown
    const toggleDropdown = (dropdownName) => {
        setOpenDropdown(openDropdown === dropdownName ? null : dropdownName);
    };

    // Level up celebration
    const triggerLevelUpCelebration = () => {
        // Confetti celebration
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
        
        // You could also play a sound effect here
        // const audio = new Audio('/levelup-sound.mp3');
        // audio.play();
    };

    const addSection = () => {
        if (taskName.trim() === "") {
            alert("Please enter a task name");
            return;
        }

        setSections([...sections, {
            id: Date.now(),
            name: taskName,
            type: selectedOption1,
            category: selectedOption2,
            completed: false
        }]);

        // Reset form and close popup
        setTaskName("");
        setPopup(false);
    };

    const deleteSection = (id) => {
        // Find the section to delete
        const sectionToDelete = sections.find(section => section.id === id);
        
        // If section was completed, also remove the XP
        if (sectionToDelete && sectionToDelete.completed) {
            const newXp = Math.max(0, xp - 25); // Prevent negative XP
            setXp(newXp);
        }
        
        setSections(sections.filter(section => section.id !== id));
    };

    // Toggle task completion and update XP
    const toggleCompletion = (id) => {
        setSections(sections.map(section => {
            if (section.id === id) {
                const updatedSection = { ...section, completed: !section.completed };
                
                // Update XP based on completion status
                if (updatedSection.completed) {
                    // Add XP when task is completed
                    const newXp = xp + 25;
                    
                    // Level up if XP exceeds level requirement
                    if (newXp >= levelXp) {
                        setLevel(prevLevel => prevLevel + 1);
                        setXp(newXp - levelXp); // Carry over remaining XP
                        setLevelXp(prevLevelXp => prevLevelXp + 100); // Increase XP needed for next level
                        
                        // Trigger celebration effect
                        triggerLevelUpCelebration();
                    } else {
                        setXp(newXp);
                    }
                } else {
                    // Remove XP when task is unchecked
                    setXp(prevXp => Math.max(0, prevXp - 25)); // Prevent negative XP
                }
                
                return updatedSection;
            }
            return section;
        }));
    };

    // Get character image based on level
    const getCharacterImage = (level) => {
        if (level < 3) return "🐣"; // Beginner
        if (level < 5) return "🐥"; // Intermediate
        if (level < 10) return "🐓"; // Advanced
        return "🦅"; // Master
    };

    // Calculate progress
    const completedTasks = sections.filter(task => task.completed).length;
    const totalTasks = sections.length;
    const progress = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;
    
    // Calculate XP progress
    const xpProgress = levelXp === 0 ? 0 : (xp / levelXp) * 100; // XP progress as percentage

    return (
        <div className='relative mx-auto max-w-2xl bg-[var(--background)] text-[var(--foreground)] my-16 p-1 rounded-lg flex flex-col gap-4 shadow-xl'>
            <h1 className='font-bold text-3xl text-[var(--foreground)] flex items-center gap-2 mb-4'>
                <span>🗺️</span> Daily Adventure Log
            </h1>
            
            {/* Character avatar section */}
            <div className="bg-[var(--background)] border p-1 rounded-lg shadow-md flex items-center">
                <div className="text-7xl mr-4">
                    {getCharacterImage(level)}
                </div>
                <div>
                    <p className="font-bold text-lg text-[var(--foreground)]">Adventure Level: {level}</p>
                    <p className="text-sm text-[var(--foreground)]">Daily Streak: {streak} days 🔥</p>
                    <p className="text-xs text-[var(--foreground)]">Keep completing quests to level up your character!</p>
                </div>
            </div>

            <div className='flex flex-col gap-5'>
                <button
                    onClick={handleAddTaskClick}
                    className="font-bold flex justify-center items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                >
                    <span>➕</span> New Quest
                </button>

                {/* 📊 Progress Bar */}
                <div className="w-full bg-gray-300 h-4 rounded-full mt-4">
                    <div
                        className="h-4 rounded-full bg-green-500 transition-all"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <p className="text-sm text-[var(--foreground)] opacity-70">{completedTasks}/{totalTasks} quests completed</p>

                {/* 🏆 Achievement Journey - with animated ocean scene */}
                <div className="mt-4 p-4 bg-gradient-to-r from-blue-200 to-blue-300 rounded-lg shadow-md">
                    <h2 className="font-bold text-xl flex items-center gap-2 text-black">
                        <span>🏆</span> Achievement Journey
                    </h2>
                    <p className="text-sm text-gray-700">Level {level} - XP: {xp}/{levelXp}</p>
                    
                    {/* Ocean scene with boat animation */}
                    <div className="w-full h-24 mt-3 rounded-lg overflow-hidden relative">
                        {/* Sky background */}
                        <div className="absolute inset-0 bg-gradient-to-b from-sky-300 to-blue-400 w-full h-full"></div>
                        
                        {/* Progress tracker (invisible but functional) */}
                        <div 
                            className="absolute h-full transition-all duration-500 ease-out"
                            style={{ width: `${xpProgress}%` }} 
                        />
                        
                        {/* Ocean waves with multiple layers */}
                        <div className="absolute bottom-0 w-full h-12 bg-gradient-to-b from-blue-500 to-blue-600">
                            {/* First wave layer (back) */}
                            <div className="absolute w-full h-6 bottom-0 overflow-hidden">
                                <div className="wave-back"></div>
                            </div>
                            
                            {/* Second wave layer (middle) */}
                            <div className="absolute w-full h-6 bottom-0 overflow-hidden">
                                <div className="wave-middle"></div>
                            </div>
                            
                            {/* Third wave layer (front) */}
                            <div className="absolute w-full h-6 bottom-0 overflow-hidden">
                                <div className="wave-front"></div>
                            </div>
                        </div>
                        
                        {/* Island destination */}
                        <div 
                            className="absolute text-5xl z-10"
                            style={{
                                right: '10px',
                                bottom: '5px',
                            }}
                        >
                            🏝️
                        </div>
                        
                        {/* Boat that moves with progress */}
                        <div 
                            className="absolute transition-all duration-500 ease-out z-10"
                            style={{ 
                                left: `${Math.min(92, Math.max(5, xpProgress))}%`,
                                bottom: '10px',
                                transform: 'translateX(-50%)'
                            }}
                        >
                            <div className="text-5xl animate-boat-ride">
                                ⛵
                            </div>
                        </div>
                        
                        {/* Clouds decoration */}
                        <div className="absolute text-4xl text-white opacity-80" style={{ top: '5px', left: '5%' }}>☁️</div>
                        <div className="absolute text-3xl text-white opacity-60" style={{ top: '2px', left: '35%' }}>☁️</div>
                        <div className="absolute text-4xl text-white opacity-70" style={{ top: '4px', left: '75%' }}>☁️</div>
                    </div>
                    
                    {/* Achievement message */}
                    <p className="text-xs text-[var(--foreground)] mt-2">
                        {xpProgress < 30 ? 
                            "Your journey has just begun! Complete tasks to sail forward!" : 
                            xpProgress < 70 ? 
                                "You're making great progress! Keep sailing!" : 
                                "Almost there! The island awaits your arrival!"}
                    </p>
                    
                    {/* Level milestone markers */}
                    {/* <div className="w-full flex justify-between mt-1 px-1">
                        <div className="text-xs text-blue-800">Start</div>
                        <div className="text-xs text-blue-800">Level {level + 1}</div>
                    </div> */}
                </div>

                {/* Badges section */}
                <div className="mt-4 p-4 bg-[var(--background)] border rounded-lg shadow-md">
                    <h2 className="font-bold text-xl flex items-center gap-2 text-[var(--foreground)]">
                        <span>🎖️</span> Badges & Achievements
                    </h2>
                    <div className="flex flex-wrap gap-3 mt-3">
                        {badges.map(badge => (
                            <div 
                                key={badge.id}
                                className={`flex flex-col items-center justify-center p-3 rounded-lg ${
                                    badge.unlocked 
                                        ? 'bg-[var(--background)] text-[var(--foreground)] shadow-md' 
                                        : 'bg-[var(--background)] text-[var(--foreground)] opacity-50'
                                }`}
                            >
                                <div className="text-2xl mb-1 ">{badge.icon}</div>
                                <div className="text-xs font-bold text-[var(--foreground)">{badge.name}</div>
                                <div className="text-xs text-center mt-1 text-[var(--foreground)] opacity-70">{badge.description}</div>
                            </div>
                        ))}
                    </div>
                </div>
                
                {/* Add this to your CSS file or as a style tag */}
                <style jsx>{`
                    @keyframes wave {
                        0% {
                            background-position: 0 0;
                        }
                        100% {
                            background-position: 100px 0;
                        }
                    }
                    
                    .water-animation {
                        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 4'%3E%3Cpath d='M0,3.5 C2,2.5 3,2.5 5,3.5 C7,4.5 8,4.5 10,3.5 C12,2.5 13,2.5 15,3.5 C17,4.5 18,4.5 20,3.5 L20,10 L0,10 Z' fill='white'/%3E%3C/svg%3E") repeat-x;
                        background-size: 20px 4px;
                        width: 100%;
                        height: 100%;
                        animation: wave 2s linear infinite;
                    }
                    
                    /* Wave animations */
                    @keyframes waveAnimation1 {
                        0% { transform: translateX(0) translateZ(0) scaleY(1); }
                        50% { transform: translateX(-25%) translateZ(0) scaleY(0.8); }
                        100% { transform: translateX(-50%) translateZ(0) scaleY(1); }
                    }
                    
                    @keyframes waveAnimation2 {
                        0% { transform: translateX(0) translateZ(0) scaleY(1); }
                        50% { transform: translateX(-30%) translateZ(0) scaleY(1.2); }
                        100% { transform: translateX(-60%) translateZ(0) scaleY(1); }
                    }
                    
                    @keyframes waveAnimation3 {
                        0% { transform: translateX(0) translateZ(0) scaleY(1); }
                        40% { transform: translateX(-20%) translateZ(0) scaleY(0.9); }
                        100% { transform: translateX(-40%) translateZ(0) scaleY(1); }
                    }
                    
                    /* Wave styles */
                    .wave-back {
                        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 88.7'%3E%3Cpath d='M800 56.9c-155.5 0-204.9-50-405.5-49.9-200 0-250 49.9-394.5 49.9v31.8h800v-31.8z' fill='%23ffffff'/%3E%3C/svg%3E");
                        position: absolute;
                        width: 200%;
                        height: 100%;
                        animation: waveAnimation1 12s -3s linear infinite;
                        transform-origin: center bottom;
                        opacity: 0.4;
                    }
                    
                    .wave-middle {
                        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 88.7'%3E%3Cpath d='M800 56.9c-155.5 0-204.9-50-405.5-49.9-200 0-250 49.9-394.5 49.9v31.8h800v-31.8z' fill='%23ffffff'/%3E%3C/svg%3E");
                        position: absolute;
                        width: 200%;
                        height: 100%;
                        animation: waveAnimation2 8s -2s linear infinite;
                        transform-origin: center bottom;
                        opacity: 0.6;
                    }
                    
                    .wave-front {
                        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 88.7'%3E%3Cpath d='M800 56.9c-155.5 0-204.9-50-405.5-49.9-200 0-250 49.9-394.5 49.9v31.8h800v-31.8z' fill='%23ffffff'/%3E%3C/svg%3E");
                        position: absolute;
                        width: 200%;
                        height: 100%;
                        animation: waveAnimation3 6s -1s linear infinite;
                        transform-origin: center bottom;
                        opacity: 0.8;
                    }
                    
                    @keyframes boat-ride {
                        0%, 100% {
                            transform: translateY(0px) rotate(0deg);
                        }
                        25% {
                            transform: translateY(-5px) rotate(-2deg);
                        }
                        75% {
                            transform: translateY(-5px) rotate(2deg);
                        }
                    }
                    
                    .animate-boat-ride {
                        animation: boat-ride 4s ease-in-out infinite;
                    }
                    
                    @keyframes bounce-gentle {
                        0%, 100% {
                            transform: translateY(0);
                        }
                        50% {
                            transform: translateY(-3px);
                        }
                    }
                    
                    .animate-bounce-gentle {
                        animation: bounce-gentle 2s ease-in-out infinite;
                    }
                    
                    @keyframes pulse-glow {
                        0%, 100% { box-shadow: 0 0 5px rgba(79, 70, 229, 0.5); }
                        50% { box-shadow: 0 0 20px rgba(79, 70, 229, 0.8); }
                    }
                    
                    .task-card-new {
                        transition: all 0.3s ease;
                        animation: pulse-glow 2s infinite;
                    }
                    
                    .task-card-new:hover {
                        transform: translateY(-5px);
                    }
                `}</style>

                <div className="flex flex-col gap-4 mt-4">
                    {/* Sort sections to put completed tasks at the bottom */}
                    {[...sections]
                        .sort((a, b) => Number(a.completed) - Number(b.completed))
                        .map((section) => (
                            <div 
                                key={section.id} 
                                className={`p-4 rounded-lg shadow-md border-l-4 
                                ${section.completed  ? 'bg-[var(--background)] text-[var(--foreground)] opacity-60 border-gray-400' : 'bg-[var(--background)] text-[var(--foreground)] border-amber-500'} 
                                transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1`}
                            >
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            checked={section.completed}
                                            onChange={() => toggleCompletion(section.id)}
                                            className="w-6 h-6 accent-amber-500 cursor-pointer"
                                        />
                                        <div className={section.completed ? "line-through text-gray-500" : ""}>
                                            <h2 className="font-bold text-lg flex items-center">
                                                {section.category === 'Daily' ? '🔄 ' : 
                                                section.category === 'One-time' ? '🎯 ' : '⚙️ '}
                                                {section.name}
                                            </h2>
                                            <p className="text-sm text-gray-600">
                                                {section.type} - {section.category} 
                                                <span className="ml-2 text-amber-600 font-medium">+25 XP</span>
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteSection(section.id)}
                                        className="bg-red-50 hover:bg-red-100 text-red-500 p-2 rounded-full transition-colors"
                                    >
                                        ❌
                                    </button>
                                </div>
                            </div>
                        ))}
                </div>

                {popup && (
                    <div className='absolute bg-[var(--background)] text-[var(--foreground)] bg-opacity-95 left-0 right-0 top-35 mx-auto w-full max-w-2xl p-4 rounded-lg shadow-xl border border-indigo-200'>
                        <div className='flex flex-col gap-2'>
                            <div className="flex">
                                <h1 className='font-bold mx-2 my-1 p-2 text-xl text-[var(--foreground)] flex items-center gap-2'>
                                    <span>📜</span> New Quest
                                </h1>
                            </div>

                            <div className="flex gap-4">
                                <input
                                    type="text"
                                    placeholder="Enter Quest Name"
                                    value={taskName}
                                    onChange={(e) => setTaskName(e.target.value)}
                                    className="w-full p-2 mx-4 m-2 rounded border bg-[var(--background)] text-[var(--foreground)] focus:border-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex">
                                <input
                                    type="text"
                                    placeholder='Enter Quest Type'
                                    className='w-full p-2 mx-4 m-2 rounded border-2 '
                                />
                            </div>
                        </div>

                        <div className="flex gap-8 p-3 relative">
                            {/* First dropdown */}
                            <div className='w-1/2'>
                                <div ref={dropdownRef1} className='relative'>
                                    <button
                                        key={`dropdown1-${selectedOption1}`}
                                        onClick={() => toggleDropdown("dropdown1")}
                                        className='w-full bg-[var(--background)] text-[var(--foreground)] p-2 rounded-lg'
                                    >
                                        {selectedOption1}
                                    </button>

                                    {openDropdown === "dropdown1" && (
                                        <div className='absolute top-full left-0 w-full bg-[var(--background)] text-[var(--foreground)] shadow-lg border rounded-b-lg z-10'>
                                            <ul>
                                                {options.map((option, index) => (
                                                    <li
                                                        key={index}
                                                        onClick={() => handleSelect(option, 1)}
                                                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
                                                    >
                                                        {option}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Second dropdown - Updated with dynamic behavior */}
                            <div className='w-1/2'>
                                <div ref={dropdownRef2} className='relative'>
                                    <button
                                        key={`dropdown2-${selectedOption2}`}
                                        onClick={() => toggleDropdown("dropdown2")}
                                        className='w-full bg-[var(--background)] text-[var(--foreground)] p-2 rounded-lg'
                                    >
                                        {selectedOption2}
                                    </button>

                                    {openDropdown === "dropdown2" && (
                                        <div className='absolute top-full left-0 w-full bg-[var(--background)] text-[var(--foreground)] shadow-lg border rounded-b-lg z-10'>
                                            <ul>
                                                {categoryOptions.map((option, index) => (
                                                    <li
                                                        key={index}
                                                        onClick={() => handleSelect(option, 2)}
                                                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
                                                    >
                                                        {option}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className='flex justify-end gap-4 p-2 m-2'>
                            <button 
                                className='bg-[var(--background)] text-[var(--foreground)] p-2 rounded-lg hover:shadow-lg transition-all' 
                                onClick={addSection}
                            >
                                Begin Quest
                            </button>
                            <button
                                className='bg-[var(--background)] text-[var(--foreground)] p-2 rounded-lg hover:shadow-lg transition-all'
                                onClick={() => setPopup(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Page