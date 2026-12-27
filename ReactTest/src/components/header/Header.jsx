import { useEffect, useState } from "react";
import { MdLightMode, MdDarkMode } from "react-icons/md";

const Header = () => {
    const [lightMode, setLightMode] = useState(() => {
        return localStorage.getItem("theme") !== "dark";
    });

    useEffect(() => {
        if (lightMode) {
            document.documentElement.classList.remove("dark-mode");
            localStorage.setItem("theme", "light");
        } else {
            document.documentElement.classList.add("dark-mode");
            localStorage.setItem("theme", "dark");
        }
    }, [lightMode]);

    const handleMode = () => {
        setLightMode(prev => !prev);
    };
    return (
        <div className="flex flex-row justify-between items-center py-5 bg-background/80 w-full px-10 backdrop-blur-2xl sticky top-0 z-10">

            <div>
                <h1 className="text-2xl font-bold">
                    Dashboard
                </h1>
            </div>

            <div>
                <div className="flex flex-row items-center">
                    <button
                        onClick={handleMode}
                        className=" px-3 py-1 text-white rounded-3xl border-blue-400 border bg-linear-to-r from-blue-600 via-blue-500 to-blue-600 hover:cursor-pointer"
                    >
                        {
                            lightMode ?
                                (<MdLightMode size={20} />) :
                                (<MdDarkMode size={20} />)
                        }
                    </button>
                </div>
            </div>

        </div>
    )
}

export default Header