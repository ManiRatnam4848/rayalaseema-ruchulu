import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadMenu, saveSpecialsOrder, updateDish, type AdminDish } from './adminApi';
import { Button, Card, ErrorBox, inputClass, useToast } from './ui';

/** Moves an item one place up or down in a list (returns a new list). */
export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function SpecialsTab() {
  const toast = useToast();
  const [dishes, setDishes] = useState<AdminDish[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [savedOrder, setSavedOrder] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toAdd, setToAdd] = useState('');

  const reload = useCallback(async () => {
    try {
      const { dishes: all } = await loadMenu();
      setDishes(all);
      const specials = all
        .filter((d) => d.is_special)
        .sort((a, b) => (a.special_order ?? 999) - (b.special_order ?? 999))
        .map((d) => d.id);
      setOrder(specials);
      setSavedOrder(specials);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const byId = useMemo(() => new Map(dishes.map((d) => [d.id, d])), [dishes]);
  const candidates = dishes.filter((d) => !d.is_special && d.is_published).sort((a, b) => a.name.localeCompare(b.name));
  const changed = order.join() !== savedOrder.join();

  const saveOrder = async () => {
    setBusy(true);
    try {
      await saveSpecialsOrder(order);
      setSavedOrder(order);
      toast('Wheel order saved');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const addSpecial = async () => {
    if (!toAdd) return;
    setBusy(true);
    try {
      await updateDish(toAdd, { is_special: true, special_order: order.length + 1 });
      toast(`${byId.get(toAdd)?.name ?? 'Dish'} added to the specials`);
      setToAdd('');
      await reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const removeSpecial = async (id: string) => {
    setBusy(true);
    try {
      await updateDish(id, { is_special: false, special_order: null });
      const remaining = order.filter((x) => x !== id);
      await saveSpecialsOrder(remaining);
      toast(`${byId.get(id)?.name ?? 'Dish'} removed from the specials`);
      await reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">Rayalaseema Specials</h1>
        <p className="text-sm text-[#231F20]/65">
          These {order.length} dishes spin in the wheel on the home page and are listed under "Rayalaseema Specials" on the menu.
          Use the arrows to change their order.
        </p>
      </div>
      <ErrorBox message={error} />

      <Card className="!p-2">
        <ol className="divide-y divide-[#4A0E14]/8">
          {order.map((id, index) => {
            const dish = byId.get(id);
            if (!dish) return null;
            return (
              <li key={id} className="flex items-center gap-3 p-2">
                <span className="w-6 text-center text-sm font-bold text-[#8A6A24]">{index + 1}</span>
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#1D080A]">
                  {dish.image_url && <img src={dish.image_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <p className="min-w-0 flex-1 truncate font-semibold text-[#4A0E14]">
                  {dish.name}
                  {!dish.is_available && <span className="ml-2 text-xs font-normal text-[#991b1b]">sold out today</span>}
                </p>
                <Button variant="ghost" aria-label={`Move ${dish.name} up`} disabled={index === 0 || busy} onClick={() => setOrder((o) => moveItem(o, index, -1))}>
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  aria-label={`Move ${dish.name} down`}
                  disabled={index === order.length - 1 || busy}
                  onClick={() => setOrder((o) => moveItem(o, index, 1))}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button variant="ghost" aria-label={`Remove ${dish.name} from specials`} disabled={busy} onClick={() => removeSpecial(id)}>
                  <X className="h-4 w-4 text-[#991b1b]" />
                </Button>
              </li>
            );
          })}
        </ol>
        {order.length === 0 && <p className="p-3 text-sm text-[#231F20]/60">No specials yet.</p>}
      </Card>

      {changed && (
        <div className="flex gap-2">
          <Button onClick={saveOrder} disabled={busy}>
            Save new order
          </Button>
          <Button variant="secondary" onClick={() => setOrder(savedOrder)} disabled={busy}>
            Undo
          </Button>
        </div>
      )}

      <Card className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <select className={inputClass} value={toAdd} onChange={(e) => setToAdd(e.target.value)} aria-label="Dish to add to specials">
          <option value="">Choose a dish to add to the specials…</option>
          {candidates.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <Button onClick={addSpecial} disabled={!toAdd || busy} className="shrink-0">
          <Plus className="h-4 w-4" /> Add to specials
        </Button>
      </Card>
      {order.length > 0 && order.length < 8 && (
        <p className="text-xs text-[#8A6A24]">Tip: the wheel looks best with at least 8 dishes.</p>
      )}
    </div>
  );
}
