import { LoaderCircle } from "lucide-react";

const Loader = ({ text = "Loading..." }) => {
    return (
        <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle className="animate-spin text-blue-500" size={32} />
            <p className="text-slate-400 mt-3 text-sm">{text}</p>
        </div>
    );
};

export default Loader;