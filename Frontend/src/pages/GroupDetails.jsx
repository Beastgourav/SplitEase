import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Receipt,
    Users,
    Wallet,
    ArrowRight,
    X,
    LoaderCircle
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

const formatMoney = (paise) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(paise / 100);
};

const GroupDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [group, setGroup] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [balances, setBalances] = useState([]);
    const [settlements, setSettlements] = useState([]);

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const [description, setDescription] = useState("");
    const [amount, setAmount] = useState("");
    const [paidBy, setPaidBy] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch group details
    const fetchGroupDetails = async () => {
        try {
            setError("");

            const response = await api.get(`/groups/${id}`);

            const data = response.data;

            setGroup(data.group);
            setExpenses(data.expenses);
            setBalances(data.balances);
            setSettlements(data.settlements);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch group details"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGroupDetails();
    }, [id]);

    // Add new expense
    const handleAddExpense = async (e) => {
        e.preventDefault();

        const rupees = Number(amount);

        const hasValidPaisePrecision =
            /^\d+(\.\d{1,2})?$/.test(amount);

        if (
            !hasValidPaisePrecision ||
            !Number.isFinite(rupees) ||
            rupees < 1 ||
            rupees > 100000
        ) {
            setError("Enter an amount between ₹1 and ₹1,00,000 with maximum 2 decimal places.");
            return;
        }

        const amountInPaise = Math.round(rupees * 100);;

        if (
            !description.trim() ||
            !Number.isFinite(rupees) ||
            rupees < 1 ||
            rupees > 100000
        ) {
            setError("Enter a valid description and amount between ₹1 and ₹1,00,000.");
            return;
        }

        try {
            setCreating(true);
            setError("");
            setSuccess("");

            await api.post(`/groups/${id}/expenses`, {
                description: description.trim(),
                amount: amountInPaise,
                paidBy
            });

            setDescription("");
            setAmount("");
            setShowForm(false);

            await fetchGroupDetails();

            setSuccess("Expense added successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to add expense"
            );
        } finally {
            setCreating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950">
                <Navbar />
                <Loader text="Loading group details..." />
            </div>
        );
    }

    if (!group) {
        return (
            <div className="min-h-screen bg-slate-950">
                <Navbar />

                <div className="max-w-7xl mx-auto px-6 py-10">
                    <p className="text-red-400">
                        {error || "Group not found"}
                    </p>

                    <button
                        onClick={() => navigate("/")}
                        className="text-blue-400 mt-4"
                    >
                        Back to dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-10">

                {/* Back button */}
                <button
                    onClick={() => navigate("/")}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
                >
                    <ArrowLeft size={18} />
                    Back to groups
                </button>

                {/* Group heading */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">

                    <div>
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <Wallet className="text-blue-400" size={28} />
                            </div>

                            <h1 className="text-3xl font-bold text-white">
                                {group.name}
                            </h1>
                        </div>

                        <p className="text-slate-400 mt-3">
                            {group.members.length} members · Shared expenses
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setPaidBy(user?.id || "");
                            setShowForm(true);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg flex items-center justify-center gap-2"
                    >
                        <Plus size={20} />
                        Add Expense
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

                {/* Add expense form */}
                {showForm && (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-10">

                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold text-white">
                                Add a new expense
                            </h2>

                            <button
                                onClick={() => setShowForm(false)}
                                aria-label="Close form"
                                className="text-slate-400 hover:text-white"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleAddExpense}
                            className="grid md:grid-cols-2 gap-5"
                        >

                            <div>
                                <label className="block text-sm text-slate-300 mb-2">
                                    Expense description
                                </label>

                                <input
                                    type="text"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="e.g. Hotel booking"
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-slate-300 mb-2">
                                    Amount (₹)
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    max="100000"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="e.g. 1500"
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-slate-300 mb-2">
                                    Paid by
                                </label>

                                <select
                                    value={paidBy}
                                    onChange={(e) => setPaidBy(e.target.value)}
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                                >
                                    <option value="">Select payer</option>

                                    {group.members.map((member) => (
                                        <option
                                            key={member._id}
                                            value={member._id}
                                        >
                                            {member.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    disabled={creating || !description.trim() || !amount || !paidBy}
                                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-lg flex items-center justify-center gap-2"
                                >
                                    {creating ? (
                                        <>
                                            <LoaderCircle className="animate-spin" size={18} />
                                            Adding...
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={18} />
                                            Add Expense
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>

                        <p className="text-xs text-slate-500 mt-4">
                            The expense will be split equally among all group members.
                        </p>
                    </div>
                )}

                {/* Balances */}
                <section className="mb-10">

                    <div className="flex items-center gap-2 mb-5">
                        <Users className="text-blue-400" size={22} />

                        <h2 className="text-xl font-semibold text-white">
                            Member Balances
                        </h2>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                        {balances.map((member) => (
                            <div
                                key={member.userId}
                                className="bg-slate-900 border border-slate-800 rounded-xl p-5"
                            >
                                <p className="text-slate-300 font-medium">
                                    {member.name}
                                    {member.userId === user?.id && (
                                        <span className="text-blue-400 text-xs ml-2">
                                            (You)
                                        </span>
                                    )}
                                </p>

                                <p className={`text-2xl font-bold mt-3 ${member.balance > 0
                                        ? "text-green-400"
                                        : member.balance < 0
                                            ? "text-red-400"
                                            : "text-slate-300"
                                    }`}>
                                    {member.balance > 0
                                        ? `+${formatMoney(member.balance)}`
                                        : formatMoney(member.balance)}
                                </p>

                                <p className="text-slate-500 text-xs mt-2">
                                    {member.balance > 0
                                        ? "Gets back"
                                        : member.balance < 0
                                            ? "Owes"
                                            : "Settled up"}
                                </p>
                            </div>
                        ))}

                    </div>
                </section>

                {/* Settlement suggestions */}
                <section className="mb-10">

                    <h2 className="text-xl font-semibold text-white mb-5">
                        Who Pays Whom?
                    </h2>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

                        {settlements.length === 0 ? (
                            <p className="text-slate-400 text-center py-4">
                                Everyone is settled up!
                            </p>
                        ) : (
                            <div className="space-y-4">

                                {settlements.map((settlement, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 last:border-0 last:pb-0"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-white font-medium">
                                                {settlement.from.name}
                                            </span>

                                            <ArrowRight className="text-blue-400" size={18} />

                                            <span className="text-white font-medium">
                                                {settlement.to.name}
                                            </span>
                                        </div>

                                        <span className="text-green-400 font-bold">
                                            {formatMoney(settlement.amount)}
                                        </span>
                                    </div>
                                ))}

                            </div>
                        )}

                    </div>
                </section>

                {/* Expense history */}
                <section>

                    <div className="flex items-center gap-2 mb-5">
                        <Receipt className="text-blue-400" size={22} />

                        <h2 className="text-xl font-semibold text-white">
                            Expense History
                        </h2>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">

                        {expenses.length === 0 ? (
                            <div className="p-10 text-center">
                                <Receipt className="text-slate-500 mx-auto mb-3" size={36} />

                                <p className="text-slate-400">
                                    No expenses added yet.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-800">

                                {expenses.map((expense) => (
                                    <div
                                        key={expense._id}
                                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div>
                                            <h3 className="text-white font-medium">
                                                {expense.description}
                                            </h3>

                                            <p className="text-slate-400 text-sm mt-1">
                                                Paid by {expense.paidBy.name}
                                            </p>

                                            <p className="text-slate-500 text-xs mt-1">
                                                {new Date(expense.createdAt).toLocaleString("en-IN")}
                                            </p>
                                        </div>

                                        <div className="sm:text-right">
                                            <p className="text-white font-bold text-lg">
                                                {formatMoney(expense.amount)}
                                            </p>

                                            <p className="text-slate-500 text-xs mt-1">
                                                Equal split · {expense.splits.length} members
                                            </p>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        )}

                    </div>
                </section>

            </main>
        </div>
    );
};

export default GroupDetails;