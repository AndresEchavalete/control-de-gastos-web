import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { getCategories, createPurchase, createTransfer, createExpense } from "../lib/api";
import type { Category } from "../lib/types";

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

type TransactionType = "purchase" | "transfer";

export default function NewTransactionModal({ onClose, onSuccess }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<TransactionType>("purchase"); // UX Tab state

  // Common Fields
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");

  // Purchase Specific
  const [categoryId, setCategoryId] = useState("");
  const [installments, setInstallments] = useState(1);
  
  // Transfer Specific
  const [originId, setOriginId] = useState("");
  const [destinationId, setDestinationId] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load categories for purchase interactions
    getCategories().then(setCategories).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (activeTab === 'purchase') {
        const selectedCategory = categories.find(c => c.id === categoryId);
        if (!selectedCategory) {
          alert('Selecciona una categoría');
          setLoading(false);
          return;
        }
        
        // Si es 1 cuota, lo tratamos como Gasto Simple
        if (installments === 1) {
          await createExpense({
            descripcion: description,
            monto: parseFloat(amount),
            moneda: 'ARS',
            fecha: date,
            cuenta_id: 'CASH', // Default CASH
            categoria_id: selectedCategory.id
          });
        } else {
          // Si son más cuotas, es Compra con Tarjeta
          await createPurchase({
            tarjeta_id: 'DEFAULT_CARD', // TODO: Implementar selección de tarjeta real
            concepto: description,
            monto_total: parseFloat(amount),
            cuotas: installments,
            moneda: 'ARS',
            fecha_compra: date
          });
        }
      } else {
        await createTransfer({
          origen_id: originId || "CASH", 
          destino_id: destinationId || "SAVINGS",
          monto: parseFloat(amount),
          moneda: "ARS",
          fecha: date,
        });
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to create transaction", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Registrar Movimiento
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setActiveTab("purchase")}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === "purchase"
                ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            Gasto / Compra
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("transfer")}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === "transfer"
                ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            Transferencia
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Monto
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-400">$</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-7 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Fecha
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {activeTab === "purchase" ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Descripción
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Ej: Cena con amigos"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Categoría
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                    >
                      <option value="">Seleccionar...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.icono} {c.nombre}
                        </option>
                      ))}
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Cuotas
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={installments}
                      onChange={(e) => setInstallments(parseInt(e.target.value))}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                 </div>
              </div>
            </>
          ) : (
             <>
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Origen
                  </label>
                  <input
                    type="text" 
                    value={originId}
                    onChange={(e) => setOriginId(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="ID Cuenta Origen (Mock)"
                  />
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Destino
                  </label>
                  <input
                    type="text" 
                    value={destinationId}
                    onChange={(e) => setDestinationId(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="ID Cuenta Destino (Mock)"
                  />
               </div>
             </>
          )}

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2"
            >
              {loading ? (
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Check className="w-5 h-5" />
              )}
              <span>Guardar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
