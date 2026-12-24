import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronDown, Landmark, Sprout, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { groupAccounts, groupTotal, type Block } from "@/lib/finance/clara";
import {
  ACCOUNTS,
  CATEGORIES,
  GROUPS,
  GROUP_ORDER,
  TRANSACTIONS,
  type Account,
  type GroupId,
} from "@/lib/finance/data";
import { NOT_INFORMED, dateBR, usd } from "@/lib/finance/format";

const GROUP_ICON = { disponivel: Wallet, investimentos: Sprout, dividas: Landmark } as const;

function Money({ cents, className }: { cents: number; className?: string }) {
  return <span className={cn("whitespace-nowrap tabular-nums", className)}>{usd(cents)}</span>;
}

function AccountRow({ account }: { account: Account }) {
  const isDebt = account.group === "dividas";
  const extraLabel = isDebt ? "Crédito disponível" : "Disponível";
  const extra = isDebt ? account.creditAvailableCents : account.availableCents;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{account.name}</p>
        <p className="text-xs text-muted-foreground">
          {extraLabel}:{" "}
          {extra === undefined ? NOT_INFORMED : <Money cents={extra} />}
        </p>
      </div>
      <div className="text-right">
        <Money cents={account.balanceCents} className="text-sm font-semibold" />
        <p className="text-xs text-muted-foreground">{GROUPS[account.group].balanceLabel}</p>
      </div>
    </li>
  );
}

export function AccountList({ group }: { group: GroupId }) {
  const list = groupAccounts(group);
  const Icon = GROUP_ICON[group];
  return (
    <div className="rounded-xl border bg-card p-4 shadow-soft">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon className="size-4 shrink-0 text-primary" aria-hidden />
          <p className="truncate text-sm font-semibold">
            {GROUPS[group].label} · {list.length} contas
          </p>
        </div>
        <Money cents={groupTotal(group)} className="font-display text-lg font-semibold" />
      </div>
      <ul className="divide-y">
        {list.map((a) => (
          <AccountRow key={a.id} account={a} />
        ))}
      </ul>
    </div>
  );
}

/** Os três grupos com totais, nunca somados; o detalhe abre ao tocar. */
export function GroupsCard({ initialOpen }: { initialOpen?: GroupId }) {
  const [open, setOpen] = useState<GroupId | null>(initialOpen ?? null);
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
      {GROUP_ORDER.map((g) => {
        const Icon = GROUP_ICON[g];
        const list = groupAccounts(g);
        const isOpen = open === g;
        return (
          <div key={g} className="border-b last:border-b-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : g)}
              className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 px-3 py-3 text-left sm:gap-3 sm:px-4 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
            >
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-lg",
                  g === "dividas" ? "bg-muted text-foreground" : "bg-secondary text-primary",
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{GROUPS[g].label}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {list.length} contas<span className="hidden sm:inline"> · {GROUPS[g].description}</span>
                </span>
              </span>
              <Money cents={groupTotal(g)} className="font-display text-[15px] font-semibold sm:text-lg" />
              <ChevronDown
                className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")}
                aria-hidden
              />
            </button>
            {isOpen && (
              <ul className="divide-y border-t bg-background/60 px-4">
                {list.map((a) => (
                  <AccountRow key={a.id} account={a} />
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TransactionsTable({ ids }: { ids: string[] }) {
  const rows = ids.flatMap((id) => TRANSACTIONS.filter((t) => t.id === id));
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Data</th>
            <th className="px-3 py-2 font-medium">Descrição</th>
            <th className="hidden px-3 py-2 font-medium sm:table-cell">Categoria</th>
            <th className="px-3 py-2 text-right font-medium">Valor</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((t) => {
            const out = t.direction === "saida";
            const Icon = out ? ArrowUpRight : ArrowDownLeft;
            return (
              <tr key={t.id}>
                <td className="whitespace-nowrap px-3 py-2 align-top text-xs text-muted-foreground tabular-nums">
                  {dateBR(t.date)}
                </td>
                <td className="px-3 py-2 align-top">
                  <span className="block break-words font-medium">{t.description}</span>
                  <span className="block text-xs text-muted-foreground sm:hidden">
                    {CATEGORIES[t.category].label}
                  </span>
                </td>
                <td className="hidden px-3 py-2 align-top text-muted-foreground sm:table-cell">
                  {CATEGORIES[t.category].label}
                </td>
                <td className="px-3 py-2 text-right align-top">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-xs font-medium",
                      out ? "text-muted-foreground" : "text-primary",
                    )}
                  >
                    <Icon className="size-3" aria-hidden />
                    {out ? "saiu" : "entrou"}
                  </span>
                  <Money cents={t.amountCents} className="block font-semibold" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Bars({ title, items }: { title: string; items: { label: string; cents: number; note?: string }[] }) {
  const max = Math.max(...items.map((i) => i.cents), 1);
  return (
    <div className="rounded-xl border bg-card p-4 shadow-soft">
      <p className="mb-3 text-sm font-semibold">{title}</p>
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.label}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-sm">
              <span className="min-w-0 truncate">{i.label}</span>
              <Money cents={i.cents} className="font-semibold" />
            </div>
            <div className="mt-1 h-2 rounded-full bg-muted">
              <div
                className={cn("h-2 rounded-full", i.note?.includes("não é consumo") ? "bg-chart-4" : "bg-primary")}
                style={{ width: `${Math.max((i.cents / max) * 100, 1.5)}%` }}
              />
            </div>
            {i.note && <p className="mt-1 text-xs text-muted-foreground">{i.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stats({ items }: { items: { label: string; value: string; hint?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map((i) => (
        <div key={i.label} className="min-w-0 rounded-xl border bg-card p-3 shadow-soft">
          <dt className="truncate text-xs text-muted-foreground">{i.label}</dt>
          <dd className="mt-0.5 whitespace-nowrap font-display text-base font-semibold tabular-nums">{i.value}</dd>
          {i.hint && <p className="mt-0.5 text-xs text-muted-foreground">{i.hint}</p>}
        </div>
      ))}
    </dl>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-notice-border bg-notice px-3 py-2 text-sm text-notice-foreground">
      {children}
    </p>
  );
}

export function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "groups":
      return block.open ? <GroupsCard initialOpen={block.open} /> : <GroupsCard />;
    case "accounts":
      return <AccountList group={block.group} />;
    case "account": {
      const a = ACCOUNTS.find((x) => x.id === block.id);
      return a ? (
        <ul className="rounded-xl border bg-card px-4 shadow-soft">
          <AccountRow account={a} />
        </ul>
      ) : null;
    }
    case "transactions":
      return <TransactionsTable ids={block.ids} />;
    case "bars":
      return <Bars title={block.title} items={block.items} />;
    case "stats":
      return <Stats items={block.items} />;
    case "notice":
      return <Notice>{block.text}</Notice>;
  }
}
