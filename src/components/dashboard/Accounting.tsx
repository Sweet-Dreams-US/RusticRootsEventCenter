import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import type { ReactNode } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Receipt,
  CircleDollarSign,
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  Landmark,
  Banknote,
  WalletCards,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { currency, compactCurrency, formatDate, monthShort } from "@/lib/format";
import { Card, StatCard, Pill, SectionTitle, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

const YEAR = "2026";

// Earthy palette pulled from ACCENTS, used to color the expense breakdown.
const EXPENSE_PALETTE = ["wine", "clay", "gold", "vine", "plum", "honey", "sage", "blush", "stone"];

interface MonthlyDatum {
  month: string;
  income: number;
  expense: number;
}

interface CategoryDatum {
  category: string;
  amount: number;
  accent: string;
}

// Tooltip styling shared by every chart (matches Overview.tsx).
const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid #e7d8c0",
  background: "#fcf8f0",
  fontSize: 13,
} as const;

// recharts v3 hands formatters loosely-typed values; coerce without `any`.
const toNum = (v: unknown): number => (typeof v === "number" ? v : Number(v ?? 0));

const incomeExpenseFormatter = (value: unknown, name: unknown): [string, ReactNode] => [
  currency(toNum(value)),
  name === "income" ? "Income" : "Expenses",
];

const spentFormatter = (value: unknown): [string, ReactNode] => [currency(toNum(value)), "Spent"];

const monthLabelFormatter = (label: ReactNode): ReactNode => `${label} ${YEAR}`;

export function Accounting() {
  const transactions = useStore((s) => s.transactions);
  const invoices = useStore((s) => s.invoices);

  // ---- KPI totals -------------------------------------------------------
  const kpis = useMemo(() => {
    const paid2026 = transactions.filter((t) => t.status === "paid" && t.date.startsWith(YEAR));
    const revenue = paid2026
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = paid2026
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    const net = revenue - expenses;
    const outstanding = invoices
      .filter((i) => i.status !== "paid")
      .reduce((sum, i) => sum + Math.max(0, i.total - i.paid), 0);
    const margin = revenue > 0 ? (net / revenue) * 100 : 0;
    return { revenue, expenses, net, outstanding, margin };
  }, [transactions, invoices]);

  // ---- Income vs. Expenses, monthly Jan–Jun 2026 ------------------------
  const monthly = useMemo<MonthlyDatum[]>(() => {
    const income: number[] = Array(6).fill(0);
    const expense: number[] = Array(6).fill(0);
    transactions
      .filter((t) => t.status === "paid" && t.date.startsWith(YEAR))
      .forEach((t) => {
        const mo = Number(t.date.slice(5, 7)) - 1;
        if (mo < 0 || mo > 5) return;
        if (t.type === "income") income[mo] += t.amount;
        else expense[mo] += t.amount;
      });
    return Array.from({ length: 6 }, (_, i) => ({
      month: monthShort(i),
      income: income[i],
      expense: expense[i],
    }));
  }, [transactions]);

  // ---- Expense breakdown by category (paid, 2026) -----------------------
  const byCategory = useMemo<CategoryDatum[]>(() => {
    const totals = new Map<string, number>();
    transactions
      .filter((t) => t.type === "expense" && t.status === "paid" && t.date.startsWith(YEAR))
      .forEach((t) => totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount));
    return Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount], i) => ({
        category,
        amount,
        accent: EXPENSE_PALETTE[i % EXPENSE_PALETTE.length],
      }));
  }, [transactions]);

  const expenseTotal = byCategory.reduce((sum, c) => sum + c.amount, 0);

  // ---- Invoices, newest issued first ------------------------------------
  const sortedInvoices = useMemo(
    () => [...invoices].sort((a, b) => b.issued.localeCompare(a.issued)),
    [invoices],
  );

  // ---- Recent transactions (newest first, 12) ---------------------------
  const recentTxns = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
        .slice(0, 12),
    [transactions],
  );

  return (
    <TabFade k="accounting">
      <SectionTitle
        title="Accounting"
        subtitle={`Cash in, cash out, and what's still owed · ${YEAR}`}
        icon={Wallet}
      />

      {/* ---- KPIs ---- */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue · Collected"
          value={currency(kpis.revenue)}
          icon={TrendingUp}
          accent="vine"
          hint={`Paid income · ${YEAR}`}
        />
        <StatCard
          label="Expenses · Paid"
          value={currency(kpis.expenses)}
          icon={TrendingDown}
          accent="ember"
          hint={`Operating costs · ${YEAR}`}
        />
        <StatCard
          label="Net Profit"
          value={currency(kpis.net)}
          icon={PiggyBank}
          accent="wine"
          delta={{ value: `${Math.round(kpis.margin)}% margin`, up: kpis.net >= 0 }}
        />
        <StatCard
          label="Outstanding"
          value={currency(kpis.outstanding)}
          icon={Receipt}
          accent="gold"
          hint="Across open invoices"
        />
      </div>

      {/* ---- Charts ---- */}
      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        {/* Income vs. Expenses */}
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="font-display text-xl text-ink">Income vs. Expenses</h2>
              <p className="text-sm text-cocoa/60">Collected payments &amp; paid costs · Jan–Jun {YEAR}</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-vine">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ACCENTS.vine.solid }} />
                Income
              </span>
              <span className="flex items-center gap-1.5 text-ember">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ACCENTS.ember.solid }} />
                Expenses
              </span>
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 4, bottom: 0, left: -8 }} barGap={4}>
                <CartesianGrid vertical={false} stroke="#e7d8c0" strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#6b5346", fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tick={{ fill: "#6b5346", fontSize: 11 }}
                  tickFormatter={(v: number) => compactCurrency(v)}
                />
                <Tooltip
                  cursor={{ fill: "rgba(111,38,64,0.06)" }}
                  formatter={incomeExpenseFormatter}
                  labelFormatter={monthLabelFormatter}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Bar dataKey="income" name="income" fill={ACCENTS.vine.solid} radius={[6, 6, 0, 0]} maxBarSize={26} />
                <Bar dataKey="expense" name="expense" fill={ACCENTS.ember.solid} radius={[6, 6, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Where the money goes */}
        <Card className="lg:col-span-2">
          <h2 className="font-display text-xl text-ink">Where the money goes</h2>
          <p className="text-sm text-cocoa/60">Paid expenses by category · {YEAR}</p>
          <div className="mt-3 h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byCategory}
                layout="vertical"
                margin={{ top: 0, right: 12, bottom: 0, left: 0 }}
              >
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="category" hide />
                <Tooltip
                  cursor={{ fill: "rgba(111,38,64,0.06)" }}
                  formatter={spentFormatter}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Bar dataKey="amount" radius={[5, 5, 5, 5]} maxBarSize={22}>
                  {byCategory.map((c) => (
                    <Cell key={c.category} fill={(ACCENTS[c.accent] ?? ACCENTS.wine).solid} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-1.5 border-t border-sand/60 pt-3">
            {byCategory.map((c) => {
              const pct = expenseTotal > 0 ? Math.round((c.amount / expenseTotal) * 100) : 0;
              return (
                <div key={c.category} className="flex items-center gap-2 text-sm">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: (ACCENTS[c.accent] ?? ACCENTS.wine).solid }}
                  />
                  <span className="min-w-0 flex-1 truncate text-espresso">{c.category}</span>
                  <span className="text-xs text-cocoa/55">{pct}%</span>
                  <span className="w-20 text-right font-semibold text-ink">{currency(c.amount)}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* ---- Invoices ---- */}
      <Card className="mt-5" pad={false}>
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <CircleDollarSign className="h-5 w-5 text-wine" />
            <h2 className="font-display text-xl text-ink">Invoices</h2>
          </div>
          <span className="text-sm text-cocoa/60">
            {currency(kpis.outstanding)} outstanding
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-y border-sand/60 bg-linen/40 text-left text-[0.7rem] uppercase tracking-wider text-cocoa/55">
                <th className="px-5 py-2.5 font-semibold">Invoice #</th>
                <th className="px-3 py-2.5 font-semibold">Client</th>
                <th className="px-3 py-2.5 font-semibold">Issued</th>
                <th className="px-3 py-2.5 font-semibold">Due</th>
                <th className="px-3 py-2.5 text-right font-semibold">Total</th>
                <th className="px-3 py-2.5 text-right font-semibold">Paid</th>
                <th className="px-3 py-2.5 text-right font-semibold">Balance</th>
                <th className="px-5 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/50">
              {sortedInvoices.map((inv) => {
                const balance = Math.max(0, inv.total - inv.paid);
                const isOverdue = inv.status === "overdue";
                return (
                  <tr
                    key={inv.id}
                    className={cn("transition hover:bg-sand/20", isOverdue && "bg-ember/[0.04]")}
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs font-semibold text-espresso">
                      {inv.number}
                    </td>
                    <td className="px-3 py-3 font-medium text-ink">{inv.client}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-cocoa/70">{formatDate(inv.issued)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-cocoa/70">{formatDate(inv.due)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-ink">{currency(inv.total)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-vine">{currency(inv.paid)}</td>
                    <td
                      className={cn(
                        "whitespace-nowrap px-3 py-3 text-right font-semibold",
                        balance > 0 ? "text-ember" : "text-cocoa/45",
                      )}
                    >
                      {balance > 0 ? currency(balance) : "—"}
                    </td>
                    <td className="px-5 py-3">
                      <Pill status={inv.status} dot>
                        {inv.status}
                      </Pill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ---- Recent transactions ---- */}
      <Card className="mt-5" pad={false}>
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <WalletCards className="h-5 w-5 text-wine" />
            <h2 className="font-display text-xl text-ink">Recent transactions</h2>
          </div>
          <span className="text-sm text-cocoa/60">Last {recentTxns.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-y border-sand/60 bg-linen/40 text-left text-[0.7rem] uppercase tracking-wider text-cocoa/55">
                <th className="px-5 py-2.5 font-semibold">Date</th>
                <th className="px-3 py-2.5 font-semibold">Description</th>
                <th className="px-3 py-2.5 font-semibold">Category</th>
                <th className="px-3 py-2.5 font-semibold">Method</th>
                <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                <th className="px-5 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/50">
              {recentTxns.map((t) => {
                const isIncome = t.type === "income";
                const MethodIcon = METHOD_ICON[t.method ?? "none"];
                return (
                  <tr key={t.id} className="transition hover:bg-sand/20">
                    <td className="whitespace-nowrap px-5 py-3 text-cocoa/70">{formatDate(t.date)}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "grid h-7 w-7 shrink-0 place-items-center rounded-lg",
                            isIncome ? "bg-vine/12 text-vine" : "bg-ember/12 text-ember",
                          )}
                        >
                          {isIncome ? (
                            <ArrowDownRight className="h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4" />
                          )}
                        </span>
                        <span className="font-medium text-ink">{t.description}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-cocoa/70">{t.category}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-cocoa/70">
                      {t.method ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MethodIcon className="h-3.5 w-3.5 text-stone" />
                          {t.method}
                        </span>
                      ) : (
                        <span className="text-cocoa/40">—</span>
                      )}
                    </td>
                    <td
                      className={cn(
                        "whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums",
                        isIncome ? "text-vine" : "text-ember",
                      )}
                    >
                      {isIncome ? "+" : "−"}
                      {currency(t.amount)}
                    </td>
                    <td className="px-5 py-3">
                      <Pill status={t.status} dot>
                        {t.status}
                      </Pill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </TabFade>
  );
}

// Payment-method → icon (no brand icons; lucide v1 generic set only).
const METHOD_ICON: Record<string, typeof CreditCard> = {
  Card: CreditCard,
  ACH: Landmark,
  Check: Receipt,
  Cash: Banknote,
  none: CircleDollarSign,
};
