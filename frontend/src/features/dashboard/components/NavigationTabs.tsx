interface NavigationTabsProps {
    activeTab: "tasks" | "nutrition";
    setActiveTab: (tab: "tasks" | "nutrition") => void;
    tasksCount: number;
    mealsCount: number;
}

export default function NavigationTabs({ activeTab, setActiveTab, tasksCount, mealsCount }: NavigationTabsProps) {
    return (
        <div className="flex border-b border-gray-100 bg-gray-50/70 p-1.5 rounded-xl gap-1">
            <button
                onClick={() => setActiveTab("tasks")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    activeTab === "tasks"
                        ? "bg-white text-indigo-600 shadow-xs border border-gray-200/40"
                        : "text-gray-400 hover:text-gray-600"
                }`}
            >
                📝 Tareas ({tasksCount})
            </button>
            <button
                onClick={() => setActiveTab("nutrition")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    activeTab === "nutrition"
                        ? "bg-white text-emerald-600 shadow-xs border border-gray-200/40"
                        : "text-gray-400 hover:text-gray-600"
                }`}
            >
                🥗 Nutrición ({mealsCount})
            </button>
        </div>
    );
}