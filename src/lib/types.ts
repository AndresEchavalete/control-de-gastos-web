export interface Money {
  amount: number;
  currency: string;
}

export interface BudgetStatus {
  categoria_id: string;
  categoria_nombre: string;
  limite: Money;
  gastado: Money;
  restante: Money;
  porcentaje_consumido: number;
  excedido: boolean;
}

export interface BudgetDashboardResponse {
  periodo: string;
  presupuestos: BudgetStatus[];
}

export interface Transaction {
  id: string;
  descripcion: string;
  monto: Money;
  fecha: string;
  cuenta_id: string;
  categoria_id: string;
  etiquetas: string[];
}

export interface Category {
  id: string;
  nombre: string;
  icono: string | null;
  color: string | null;
}

export interface PurchaseRequest {
  tarjeta_id?: string;
  cuenta_id?: string;
  concepto: string;
  monto_total: number;
  cuotas: number;
  moneda: string;
  fecha_compra: string;
}

export interface TransferRequest {
  origen_id: string;
  destino_id: string;
  monto: number;
  moneda: string;
  fecha: string;
}
