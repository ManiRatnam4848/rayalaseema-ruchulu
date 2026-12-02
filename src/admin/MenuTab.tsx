import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatUsd } from '../utils/menuLogic';
import {
  checkPhoto,
  createDish,
  deleteDish,
  DIETARY,
  loadMenu,
  makeDishId,
  SPICE_LEVELS,
  updateDish,
  uploadDishPhoto,
  type AdminCategory,
  type AdminDish,
} from './adminApi';
import { Button, Card, ErrorBox, Field, inputClass, TextInput, Toggle, useToast } from './ui';

type Draft = Omit<AdminDish, 'price' | 'variants'> & {
  price: string;
  variants: { label: string; price: string }[];
};

const toDraft = (dish: AdminDish): Draft => ({
  ...dish,
  price: dish.price.toFixed(2),
  variants: dish.variants.map((v) => ({ label: v.label, price: v.price.toFixed(2) })),
});

function newDraft(categoryId: string): Draft {
  return {
    id: '',
    category_id: categoryId,
    name: '',
    subcategory: '',
    description: '',
    price: '',
    variants: [],
    image_url: '',
    image_focus: null,
    spice_level: 'Medium',
    dietary: 'Non-Veg',
    is_vegetarian: false,
    origin_note: null,
    is_special: false,
    special_order: null,
    is_available: true,
    is_published: true,
    sort_order: 999,
  };
}

/** Checks the editor form. Returns field errors (empty object = OK). */
export function checkDraft(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.name.trim()) errors.name = 'Please enter the dish name.';
  const price = Number(draft.price);
  if (draft.price.trim() === '' || !Number.isFinite(price) || price < 0 || price >= 10000) {
    errors.price = 'Enter a price like 13.99';
  }
  draft.variants.forEach((v, i) => {
    if (!v.label.trim()) errors[`variant-${i}`] = 'Name this size, e.g. "Family Pack".';
    const vp = Number(v.price);
    if (v.price.trim() === '' || !Number.isFinite(vp) || vp < 0) errors[`variant-${i}`] = 'Enter a price for this size.';
  });
  if (draft.description.length > 600) errors.description = 'Keep the description under 600 characters.';
  return errors;
}

function DishEditor({
  draft: initial,
  categories,
  isNew,
  onClose,
  onSaved,
}: {
  draft: Draft;
  categories: AdminCategory[];
  isNew: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState<Draft>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');

  useEffect(() => {
    if (!photoFile) return;
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const save = async () => {
    const found = checkDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    setSaveError('');
    try {
      const id = isNew ? makeDishId(draft.name) : draft.id;
      let imageUrl = draft.image_url;
      if (photoFile) imageUrl = await uploadDishPhoto(id, photoFile);
      const record = {
        category_id: draft.category_id,
        name: draft.name.trim(),
        subcategory: draft.subcategory.trim(),
        description: draft.description.trim(),
        price: Number(Number(draft.price).toFixed(2)),
        variants: draft.variants.map((v) => ({ label: v.label.trim(), price: Number(Number(v.price).toFixed(2)) })),
        image_url: imageUrl,
        spice_level: draft.spice_level,
        dietary: draft.dietary,
        // Keep the existing vegetarian flag when no type is chosen.
        is_vegetarian: draft.dietary ? draft.dietary === 'Veg' : draft.is_vegetarian,
        is_available: draft.is_available,
        is_published: draft.is_published,
      };
      if (isNew) {
        await createDish({
          ...record,
          id,
          image_focus: null,
          origin_note: null,
          is_special: false,
          special_order: null,
          sort_order: 999,
        });
      } else {
        await updateDish(id, record);
      }
      toast(isNew ? `Added ${record.name}` : `Saved ${record.name}`);
      onSaved();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  };

  const shownPhoto = photoPreview || draft.image_url;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={isNew ? 'Add a dish' : `Edit ${draft.name}`}>
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-[#FAF7F2] p-5 sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#4A0E14]">{isNew ? 'Add a dish' : 'Edit dish'}</h2>
          <Button variant="ghost" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
          <div>
            <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#1D080A]">
              {shownPhoto ? (
                <img src={shownPhoto} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-white/60">No photo</div>
              )}
            </div>
            <label className="mt-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#4A0E14]/30 bg-white px-3 py-2 text-sm font-semibold text-[#4A0E14] hover:bg-[#F5F1E8]">
              <ImagePlus className="h-4 w-4" /> {shownPhoto ? 'Change photo' : 'Add photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const problem = checkPhoto(file);
                  if (problem) {
                    setErrors((er) => ({ ...er, photo: problem }));
                    return;
                  }
                  setErrors(({ photo: _photo, ...rest }) => rest);
                  setPhotoFile(file);
                }}
              />
            </label>
            {errors.photo && <p className="mt-1 text-xs text-[#991b1b]">{errors.photo}</p>}
            <p className="mt-1 text-xs text-[#231F20]/55">JPG, PNG or WebP, up to 5 MB. Square photos look best.</p>
          </div>

          <div className="space-y-3">
            <Field label="Dish name" error={errors.name}>
              <TextInput value={draft.name} onChange={(e) => set('name', e.target.value)} maxLength={120} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price ($)" error={errors.price}>
                <TextInput inputMode="decimal" value={draft.price} onChange={(e) => set('price', e.target.value)} placeholder="13.99" />
              </Field>
              <Field label="Category">
                <select className={inputClass} value={draft.category_id} onChange={(e) => set('category_id', e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.short_label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Group within the category" hint='e.g. "Veg Biryanis" or "Tiffins"'>
              <TextInput value={draft.subcategory} onChange={(e) => set('subcategory', e.target.value)} maxLength={80} />
            </Field>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <Field label="Description" error={errors.description}>
            <textarea
              className={inputClass}
              rows={3}
              value={draft.description}
              maxLength={600}
              onChange={(e) => set('description', e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Spice level">
              <select
                className={inputClass}
                value={draft.spice_level ?? ''}
                onChange={(e) => set('spice_level', (e.target.value || null) as Draft['spice_level'])}
              >
                <option value="">Not shown</option>
                {SPICE_LEVELS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Type">
              <select
                className={inputClass}
                value={draft.dietary ?? ''}
                onChange={(e) => set('dietary', (e.target.value || null) as Draft['dietary'])}
              >
                <option value="">Not shown</option>
                {DIETARY.map((d) => (
                  <option key={d} value={d}>
                    {d === 'Veg' ? 'Vegetarian' : d}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#4A0E14]/80">Sizes / options (optional)</p>
            <p className="mb-2 text-xs text-[#231F20]/60">For dishes with more than one price, e.g. Regular / Family Pack / Biryani Bucket.</p>
            {draft.variants.map((v, i) => (
              <div key={i} className="mb-2">
                <div className="flex gap-2">
                  <TextInput
                    aria-label={`Size ${i + 1} name`}
                    value={v.label}
                    placeholder="Family Pack"
                    onChange={(e) => set('variants', draft.variants.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  />
                  <TextInput
                    aria-label={`Size ${i + 1} price`}
                    inputMode="decimal"
                    className="max-w-[110px]"
                    value={v.price}
                    placeholder="34.99"
                    onChange={(e) => set('variants', draft.variants.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))}
                  />
                  <Button variant="ghost" aria-label={`Remove size ${i + 1}`} onClick={() => set('variants', draft.variants.filter((_, j) => j !== i))}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                {errors[`variant-${i}`] && <p className="mt-1 text-xs text-[#991b1b]">{errors[`variant-${i}`]}</p>}
              </div>
            ))}
            <Button variant="secondary" onClick={() => set('variants', [...draft.variants, { label: '', price: '' }])}>
              <Plus className="h-4 w-4" /> Add a size
            </Button>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl bg-white p-3">
            <label className="flex items-center gap-2 text-sm">
              <Toggle checked={draft.is_available} onChange={(v) => set('is_available', v)} label="Available today" />
              Available today
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Toggle checked={draft.is_published} onChange={(v) => set('is_published', v)} label="Shown on website" />
              Shown on website
            </label>
          </div>
        </div>

        <div className="mt-4">
          <ErrorBox message={saveError} />
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={busy}>
            {busy ? 'Saving…' : isNew ? 'Add dish' : 'Save changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MenuTab() {
  const toast = useToast();
  const [dishes, setDishes] = useState<AdminDish[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [editing, setEditing] = useState<{ draft: Draft; isNew: boolean } | null>(null);

  const reload = useCallback(async () => {
    try {
      const data = await loadMenu();
      setDishes(data.dishes);
      setCategories(data.categories);
      setLoadError('');
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const quickUpdate = async (dish: AdminDish, patch: Partial<AdminDish>, message: string) => {
    setDishes((prev) => prev.map((d) => (d.id === dish.id ? { ...d, ...patch } : d)));
    try {
      await updateDish(dish.id, patch);
      toast(message);
    } catch (error) {
      setDishes((prev) => prev.map((d) => (d.id === dish.id ? dish : d)));
      toast(error instanceof Error ? error.message : 'Could not save.', 'error');
    }
  };

  const remove = async (dish: AdminDish) => {
    if (!window.confirm(`Delete "${dish.name}" from the menu? This cannot be undone. (To hide it for now, switch off "Shown on website" instead.)`)) return;
    try {
      await deleteDish(dish.id);
      setDishes((prev) => prev.filter((d) => d.id !== dish.id));
      toast(`Deleted ${dish.name}`);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not delete.', 'error');
    }
  };

  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.short_label])), [categories]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dishes.filter(
      (d) =>
        (category === 'all' || d.category_id === category) &&
        (!q || d.name.toLowerCase().includes(q) || d.subcategory.toLowerCase().includes(q))
    );
  }, [dishes, query, category]);

  const soldOutCount = dishes.filter((d) => !d.is_available).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">Menu</h1>
          <p className="text-sm text-[#231F20]/65">
            {dishes.length} dishes{soldOutCount > 0 ? ` · ${soldOutCount} sold out today` : ''}. Changes show on the website straight away.
          </p>
        </div>
        <Button onClick={() => setEditing({ draft: newDraft(category === 'all' ? categories[0]?.id ?? '' : category), isNew: true })} disabled={categories.length === 0}>
          <Plus className="h-4 w-4" /> Add dish
        </Button>
      </div>

      <Card className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#231F20]/40" />
          <TextInput placeholder="Search dishes" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" aria-label="Search dishes" />
        </div>
        <select className={`${inputClass} sm:max-w-[220px]`} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.short_label}
            </option>
          ))}
        </select>
      </Card>

      <ErrorBox message={loadError} />
      {loading && <p className="text-sm text-[#231F20]/60">Loading menu…</p>}

      <ul className="space-y-2">
        {shown.map((dish) => (
          <li key={dish.id}>
            <Card className={`flex flex-wrap items-center gap-3 !p-3 ${dish.is_published ? '' : 'opacity-60'}`}>
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#1D080A]">
                {dish.image_url && <img src={dish.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#4A0E14]">
                  {dish.name}
                  {dish.is_special && <span className="ml-2 rounded bg-[#C59B3E]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#8A6A24]">Special</span>}
                </p>
                <p className="truncate text-xs text-[#231F20]/60">
                  {categoryName.get(dish.category_id) ?? dish.category_id}
                  {dish.subcategory ? ` · ${dish.subcategory}` : ''} · {formatUsd(dish.price)}
                  {dish.variants.length > 0 ? ` (+${dish.variants.length} sizes)` : ''}
                </p>
              </div>
              <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 sm:w-auto">
                <label className="flex items-center gap-2 text-xs">
                  <Toggle
                    checked={dish.is_available}
                    label={`${dish.name} available today`}
                    onChange={(v) => quickUpdate(dish, { is_available: v }, v ? `${dish.name} is available again` : `${dish.name} marked sold out`)}
                  />
                  <span className="w-16">{dish.is_available ? 'Available' : 'Sold out'}</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <Toggle
                    checked={dish.is_published}
                    label={`${dish.name} shown on website`}
                    onChange={(v) => quickUpdate(dish, { is_published: v }, v ? `${dish.name} is on the website` : `${dish.name} hidden from the website`)}
                  />
                  <span className="w-12">{dish.is_published ? 'Shown' : 'Hidden'}</span>
                </label>
                <Button variant="secondary" onClick={() => setEditing({ draft: toDraft(dish), isNew: false })} aria-label={`Edit ${dish.name}`}>
                  <Pencil className="h-4 w-4" /> Edit
                </Button>
                <Button variant="ghost" onClick={() => remove(dish)} aria-label={`Delete ${dish.name}`}>
                  <Trash2 className="h-4 w-4 text-[#991b1b]" />
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      {!loading && shown.length === 0 && !loadError && <p className="text-sm text-[#231F20]/60">No dishes match.</p>}

      {editing && (
        <DishEditor
          draft={editing.draft}
          categories={categories}
          isNew={editing.isNew}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void reload();
          }}
        />
      )}
    </div>
  );
}
