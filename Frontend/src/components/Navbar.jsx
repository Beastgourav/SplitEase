import { Wallet, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="border-b border-slate-800 bg-slate-900">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <Wallet size={22} className="text-white" />
                    </div>

                    <span className="text-xl font-bold text-white">
                        SplitEase
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <span className="text-slate-300 text-sm hidden sm:block">
                        Hello, {user?.name}
                    </span>

                    <button
                        onClick={logout}
                        className="flex items-center gap-2 text-slate-300 hover:text-red-400 transition"
                    >
                        <LogOut size={18} />
                        <span className="hidden sm:inline">Logout</span>
                    </button>
                </div>

            </div>
        </nav>
    );
};

export default Navbar;