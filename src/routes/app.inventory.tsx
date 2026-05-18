import { createFileRoute } from "@tanstack/react-router";
import { useGame } from "@/store/game-store";
import { ITEMS } from "@/data/items";
import { ItemCard } from "@/components/ItemCard";

export const Route = createFileRoute("/app/inventory")({
  head: () => ({
    meta: [
      { title: "Mochila — Human Ascension" },
      { name: "description", content: "Itens, relíquias e auras desbloqueadas na sua jornada." },
    ],
  }),
  component: InventoryPage,
});

function InventoryPage() {
  const { ownedItems, equippedItems, toggleEquip } = useGame();
  const items = ITEMS.filter((i) => ownedItems.includes(i.id));

  return (
    <div className="px-5 pt-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Mochila</p>
        <h1 className="mt-0.5 font-display text-2xl font-bold">Seus tesouros</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {items.length} {items.length === 1 ? "item desbloqueado" : "itens desbloqueados"}
        </p>
      </header>

      {items.length === 0 ? (
        <div className="surface-card mt-6 rounded-2xl p-8 text-center">
          <p className="text-3xl">🎒</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Sua mochila está vazia. Conclua missões, ganhe ouro e desbloqueie itens lendários na loja.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-3">
          {items.map((it) => {
            const equipped = equippedItems.includes(it.id);
            return (
              <ItemCard
                key={it.id}
                item={it}
                owned
                equipped={equipped}
                actionLabel={equipped ? "Remover" : "Equipar"}
                onAction={() => toggleEquip(it.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
