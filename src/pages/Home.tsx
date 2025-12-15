import { useEffect, useState } from "react";
import { getDashboard, getTransactions } from "../lib/api";
import type { BudgetStatus, Transaction } from "../lib/types";

export default function Home() {
  const [budgets, setBudgets] = useState<BudgetStatus[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [dashboardData, transactionsData] = await Promise.all([
          getDashboard(), // defaults to current month
          getTransactions(),
        ]);
        setBudgets(dashboardData.presupuestos);
        setTransactions(transactionsData.slice(0, 5)); // show only last 5
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Calculate totals from budgets
  const totalBudgeted = budgets.reduce((acc, b) => acc + b.limite.amount, 0);
  const totalSpent = budgets.reduce((acc, b) => acc + b.gastado.amount, 0);
  // Simple heuristic for income/balance demonstration if not available from API yet
  const totalIncome = totalBudgeted * 1.1; // Placeholder logic
  const balance = totalIncome - totalSpent;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
          Resumen General
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Bienvenido de nuevo, aquí está el estado de tus finanzas.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Balance */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Balance Estimado
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white">
            ${balance.toFixed(2)}
          </div>
        </div>

        {/* Card 2: Presupuesto Total */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Presupuesto Total
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white">
            ${totalBudgeted.toFixed(2)}
          </div>
        </div>

        {/* Card 3: Gastado */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Total Gastado
          </div>
          <div className="text-3xl font-bold text-red-500 dark:text-red-400">
            ${totalSpent.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-bold text-lg">Actividad Reciente</h3>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {transactions.length === 0 ? (
             <div className="p-6 text-center text-slate-500">
                No hay transacciones recientes para mostrar.
             </div>
          ) : (
            transactions.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <div>
                        <div className="font-medium text-slate-900 dark:text-white">{t.descripcion}</div>
                        <div className="text-sm text-slate-500">{t.fecha}</div>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">
                        $ {t.monto.amount.toFixed(2)}
                    </div>
                </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
