import { Edit, Plus, Search, Trash2, ToggleLeft, ToggleRight, X } from "lucide-react";
import { useMemo, useState } from "react";

import { StatusPill } from "@/components/StatusPill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency, cn } from "@/lib/utils";
import { resolveAssetUrl } from "@/services/api";

const categories = [
  { key: "ALL", label: "Tất cả" },
  { key: "COFFEE", label: "Cà phê" },
  { key: "TEA", label: "Trà" },
  { key: "CAKE", label: "Bánh" },
];

const emptyForm = {
  name: "",
  price: "",
  image: "",
  imageFile: null,
  category: "COFFEE",
  status: "AVAILABLE",
};

function getImageSrc(image) {
  return resolveAssetUrl(image);
}

export default function MenuGrid({
  items,
  onAdd,
  onToggleStatus,
  onCreateMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
}) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = activeCategory === "ALL" || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(search.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, items, search]);

  function openCreateForm() {
    setEditingItem(null);
    setForm({ ...emptyForm });
    setFormError("");
    setFormOpen(true);
  }

  function openEditForm(item) {
    setEditingItem(item);
    setForm({
      name: item.name || "",
      price: String(item.price || ""),
      image: item.image || "",
      imageFile: null,
      category: item.category || "COFFEE",
      status: item.status || "AVAILABLE",
    });
    setFormError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingItem(null);
    setForm({ ...emptyForm });
    setFormError("");
    setSubmitting(false);
  }

  function updateForm(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Vui lòng nhập tên món.");
      return;
    }

    if (!form.price || Number(form.price) <= 0) {
      setFormError("Vui lòng nhập giá món lớn hơn 0.");
      return;
    }

    if (!form.image && !form.imageFile) {
      setFormError("Vui lòng chọn ảnh món.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        image: form.image,
        imageFile: form.imageFile,
        category: form.category,
        status: form.status,
      };

      if (editingItem) {
        await onUpdateMenuItem(editingItem.id, payload);
      } else {
        await onCreateMenuItem(payload);
      }

      closeForm();
    } catch (error) {
      console.error("Create/update menu item error:", error);

      setFormError(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.response?.data?.details?.[0] ||
          error?.message ||
          "Không tạo được món. Hãy kiểm tra backend, API upload ảnh hoặc POST /api/menu."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item) {
    const ok = window.confirm(`Bạn có chắc muốn xóa món "${item.name}" không?`);
    if (!ok) return;

    try {
      await onDeleteMenuItem(item.id);
    } catch (error) {
      console.error("Delete menu item error:", error);
      setFormError(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "Không xóa được món."
      );
    }
  }

  return (
    <Card className="flex min-h-0 flex-col">
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Menu bên phải</CardTitle>
            <CardDescription>
              Thêm món nhanh và kiểm soát trạng thái còn hoặc hết.
            </CardDescription>
          </div>

          <Button size="sm" onClick={openCreateForm}>
            <Plus className="mr-1 h-4 w-4" />
            Thêm món
          </Button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-400" />
          <Input
            className="pl-11"
            placeholder="Tìm món theo tên..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.key}
              type="button"
              onClick={() => setActiveCategory(category.key)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-all",
                activeCategory === category.key
                  ? "bg-ink text-white"
                  : "bg-latte/80 text-coffee-700 hover:bg-coffee-100"
              )}
            >
              {category.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-[1.5rem] border border-coffee-100 bg-latte/60 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-ink">
                {editingItem ? "Sửa món" : "Thêm món mới"}
              </h3>

              <button
                type="button"
                onClick={closeForm}
                className="text-coffee-500 hover:text-ink"
                disabled={submitting}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {formError}
              </div>
            )}

            <Input
              placeholder="Tên món"
              value={form.name}
              disabled={submitting}
              onChange={(event) => updateForm("name", event.target.value)}
            />

            <Input
              type="number"
              min="0"
              placeholder="Giá"
              value={form.price}
              disabled={submitting}
              onChange={(event) => updateForm("price", event.target.value)}
            />

            <div className="space-y-2">
              <Input
                type="file"
                accept="image/*"
                disabled={submitting}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  updateForm("imageFile", file || null);
                }}
              />

              {form.imageFile && (
                <p className="text-sm text-coffee-600">
                  Đã chọn: {form.imageFile.name}
                </p>
              )}

              {form.image && !form.imageFile && (
                <img
                  src={getImageSrc(form.image)}
                  alt="Ảnh món"
                  className="h-24 w-24 rounded-2xl object-cover"
                />
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <select
                className="h-11 rounded-2xl border border-coffee-100 bg-white/70 px-4 text-sm outline-none"
                value={form.category}
                disabled={submitting}
                onChange={(event) => updateForm("category", event.target.value)}
              >
                <option value="COFFEE">Cà phê</option>
                <option value="TEA">Trà</option>
                <option value="CAKE">Bánh</option>
              </select>

              <select
                className="h-11 rounded-2xl border border-coffee-100 bg-white/70 px-4 text-sm outline-none"
                value={form.status}
                disabled={submitting}
                onChange={(event) => updateForm("status", event.target.value)}
              >
                <option value="AVAILABLE">Còn bán</option>
                <option value="OUT_OF_STOCK">Hết món</option>
              </select>
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting
                  ? "Đang lưu..."
                  : editingItem
                    ? "Lưu thay đổi"
                    : "Tạo món"}
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={closeForm}
                disabled={submitting}
              >
                Hủy
              </Button>
            </div>
          </form>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="grid gap-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-[1.75rem] border border-coffee-100 bg-white/75"
              >
                <div className="grid gap-3 md:grid-cols-[104px_1fr]">
                  <img
                    src={getImageSrc(item.image)}
                    alt={item.name}
                    className="h-full min-h-[120px] w-full object-cover"
                  />

                  <div className="space-y-3 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.12em] text-coffee-500">
                          {item.categoryLabel}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-ink">
                          {item.name}
                        </h3>
                      </div>

                      <StatusPill status={item.status} label={item.statusLabel} />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-emerald">
                        {formatCurrency(item.price)}
                      </p>

                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onToggleStatus(item)}
                        >
                          {item.status === "AVAILABLE" ? (
                            <ToggleRight className="mr-1 h-4 w-4" />
                          ) : (
                            <ToggleLeft className="mr-1 h-4 w-4" />
                          )}
                          {item.status === "AVAILABLE"
                            ? "Đánh dấu hết"
                            : "Mở bán lại"}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditForm(item)}
                        >
                          <Edit className="mr-1 h-4 w-4" />
                          Sửa
                        </Button>

                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Xóa
                        </Button>

                        <Button
                          size="sm"
                          variant={item.status === "AVAILABLE" ? "default" : "secondary"}
                          disabled={item.status !== "AVAILABLE"}
                          onClick={() => onAdd(item)}
                        >
                          Thêm món
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!filteredItems.length && (
              <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-8 text-center text-coffee-500">
                Không tìm thấy món phù hợp.
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}