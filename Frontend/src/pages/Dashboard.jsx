import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Users,
    Wallet,
    ArrowRight,
    X
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";

const Dashboard = () => {
    const navigate = useNavigate();

    const [groups, setGroups] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [groupName, setGroupName] = useState("");
    const [selectedMembers, setSelectedMembers] = useState([]);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch groups and users
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [groupResponse, userResponse] = await Promise.all([
                api.get("/groups"),
                api.get("/users")
            ]);

            setGroups(groupResponse.data.groups);
            setUsers(userResponse.data.users);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Select or deselect a member
    const toggleMember = (userId) => {
        setSelectedMembers((previous) =>
            previous.includes(userId)
                ? previous.filter((id) => id !== userId)
                : [...previous, userId]
        );
    };

    // Create a group
    const handleCreateGroup = async (e) => {
        e.preventDefault();

        try {
            setCreating(true);
            setError("");
            setSuccess("");

            const response = await api.post("/groups", {
                name: groupName,
                memberIds: selectedMembers
            });

            setGroups((previous) => [
                response.data.group,
                ...previous
            ]);

            setGroupName("");
            setSelectedMembers([]);
            setShowForm(false);

            setSuccess("Group created successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create group"
            );
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950">

            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-10">

                {/* Dashboard heading */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">

                    <div>
                        <h1 className="text-3xl font-bold text-white">
                            Dashboard
                        </h1>

                        <p className="text-slate-400 mt-2">
                            Manage your groups and shared expenses.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowForm(true);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg flex items-center justify-center gap-2"
                    >
                        <Plus size={20} />
                        Create Group
                    </button>

                </div>

                {/* Notifications */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-lg mb-6">
                        {success}
                    </div>
                )}

                {/* Group creation form */}
                {showForm && (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-10">

                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-white">
                                Create a new group
                            </h2>

                            <button
                                onClick={() => setShowForm(false)}
                                className="text-slate-400 hover:text-white"
                                aria-label="Close form"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateGroup}>

                            <label className="block text-sm text-slate-300 mb-2">
                                Group name
                            </label>

                            <input
                                type="text"
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                placeholder="e.g. Goa Trip"
                                required
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500 mb-6"
                            />

                            <h3 className="text-sm text-slate-300 mb-3">
                                Select group members
                            </h3>

                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">

                                {users.map((person) => (
                                    <label
                                        key={person._id}
                                        className="flex items-center gap-3 bg-slate-950 border border-slate-800 p-3 rounded-lg cursor-pointer hover:border-blue-500"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedMembers.includes(person._id)}
                                            onChange={() => toggleMember(person._id)}
                                            className="accent-blue-600"
                                        />

                                        <div>
                                            <p className="text-white text-sm">
                                                {person.name}
                                            </p>
                                            <p className="text-slate-500 text-xs">
                                                {person.email}
                                            </p>
                                        </div>
                                    </label>
                                ))}

                            </div>

                            <p className="text-xs text-slate-500 mb-4">
                                You will automatically be included as the group creator.
                            </p>

                            <button
                                type="submit"
                                disabled={creating || !groupName.trim() || selectedMembers.length === 0}
                                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg"
                            >
                                {creating ? "Creating..." : "Create Group"}
                            </button>

                        </form>
                    </div>
                )}

                {/* Groups section */}
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white">
                        Your Groups
                    </h2>

                    <span className="text-sm text-slate-400">
                        {groups.length} groups
                    </span>
                </div>

                {loading ? (
                    <Loader text="Fetching your groups..." />
                ) : groups.length === 0 ? (

                    <div className="border border-dashed border-slate-700 rounded-xl p-12 text-center">

                        <Users size={42} className="text-slate-500 mx-auto mb-4" />

                        <h3 className="text-white text-lg font-semibold">
                            No groups yet
                        </h3>

                        <p className="text-slate-400 mt-2">
                            Create your first group to start splitting expenses.
                        </p>

                    </div>

                ) : (

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

                        {groups.map((group) => (
                            <button
                                key={group._id}
                                onClick={() => navigate(`/groups/${group._id}`)}
                                className="text-left bg-slate-900 border border-slate-800 hover:border-blue-500 rounded-xl p-6 transition group"
                            >

                                <div className="flex items-center justify-between mb-5">

                                    <div className="bg-blue-500/10 p-3 rounded-lg">
                                        <Wallet className="text-blue-400" size={24} />
                                    </div>

                                    <ArrowRight className="text-slate-500 group-hover:text-blue-400" size={20} />

                                </div>

                                <h3 className="text-lg font-semibold text-white">
                                    {group.name}
                                </h3>

                                <div className="flex items-center gap-2 mt-3 text-slate-400 text-sm">
                                    <Users size={16} />
                                    {group.members?.length || 0} members
                                </div>

                            </button>
                        ))}

                    </div>
                )}

            </main>
        </div>
    );
};

export default Dashboard;