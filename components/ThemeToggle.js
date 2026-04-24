"use client";

export default function ThemeToggle() {
  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
  };

  return (
    <button onClick={toggleDark} className="p-2 border">
      Toggle Theme
    </button>
  );
}