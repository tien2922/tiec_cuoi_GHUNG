"use client";

import { useState, useEffect, useTransition } from "react";
import {
  Armchair,
  Plus,
  Pencil,
  Trash2,
  Users,
  UserPlus,
  UserMinus,
  Loader2,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import {
  getTables,
  createTable,
  updateTable,
  deleteTable,
  removeGuestFromTable,
} from "@/app/actions/tables";
import { getGuests } from "@/app/actions/guests";
import { assignGuestToTable } from "@/app/actions/tables";

interface TableData {
  id: string;
  table_name: string;
  capacity: number;
  guest_seatings?: { guest_id: string; guests: { id: string; name: string } }[];
}

interface GuestData {
  id: string;
  name: string;
  guest_seatings?: { table_id: string }[];
}

export default function TablesPage() {
  const [tables, setTables] = useState<TableData[]>([]);
  const [allGuests, setAllGuests] = useState<GuestData[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editTable, setEditTable] = useState<TableData | null>(null);
  const [assignTable, setAssignTable] = useState<TableData | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const [t, g] = await Promise.all([getTables(), getGuests()]);
    setTables(t as TableData[]);
    setAllGuests(g as GuestData[]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const unseatedGuests = allGuests.filter(
    (g) => !g.guest_seatings || g.guest_seatings.length === 0
  );

  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      if (editTable) {
        await updateTable(editTable.id, formData);
      } else {
        await createTable(formData);
      }
      setShowForm(false);
      setEditTable(null);
      await loadData();
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa bàn này? Khách đang ngồi bàn này sẽ bị gỡ.")) return;
    startTransition(async () => {
      await deleteTable(id);
      await loadData();
    });
  };

  const handleAssign = async (guestId: string, tableId: string) => {
    startTransition(async () => {
      await assignGuestToTable(guestId, tableId);
      await loadData();
    });
  };

  const handleRemove = async (guestId: string) => {
    startTransition(async () => {
      await removeGuestFromTable(guestId);
      await loadData();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bàn tiệc</h1>
          <p className="mt-1 text-muted-foreground">
            {tables.length} bàn · {unseatedGuests.length} khách chưa có chỗ
          </p>
        </div>
        <button
          onClick={() => { setEditTable(null); setShowForm(true); }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Thêm bàn
        </button>
      </div>

      {/* Tables Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : tables.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-muted mb-4">
            <Armchair className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg">Chưa có bàn tiệc</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Thêm bàn tiệc để bắt đầu sắp xếp chỗ ngồi.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => {
            const seated = table.guest_seatings || [];
            const occupancy = seated.length;
            const isFull = occupancy >= table.capacity;
            const percent = Math.min((occupancy / table.capacity) * 100, 100);

            return (
              <div
                key={table.id}
                className="rounded-2xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
              >
                {/* Table Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Armchair className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">{table.table_name}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setAssignTable(table)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Thêm khách"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setEditTable(table); setShowForm(true); }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Sửa"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(table.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Capacity Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{occupancy}/{table.capacity} chỗ</span>
                    <span>{isFull ? "Đầy" : `Còn ${table.capacity - occupancy}`}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFull ? "bg-red-500" : percent > 70 ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Seated Guests */}
                <div className="space-y-1.5">
                  {seated.map((s) => (
                    <div
                      key={s.guest_id}
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-muted/50 text-sm"
                    >
                      <span>{s.guests?.name}</span>
                      <button
                        onClick={() => handleRemove(s.guest_id)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                        title="Gỡ khỏi bàn"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {seated.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-2">
                      Chưa có khách nào
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add/Edit Table Modal ─────────────────────────── */}
      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditTable(null); }}
        title={editTable ? "Chỉnh sửa bàn" : "Thêm bàn tiệc"}
      >
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Tên bàn *</label>
            <input
              name="tableName"
              required
              defaultValue={editTable?.table_name}
              placeholder="Bàn VIP 1"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Sức chứa</label>
            <input
              name="capacity"
              type="number"
              min={1}
              defaultValue={editTable?.capacity || 10}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditTable(null); }}
              className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md shadow-primary/20 hover:shadow-lg disabled:opacity-60 transition-all"
            >
              {isPending ? "Đang lưu..." : editTable ? "Cập nhật" : "Thêm"}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Assign Guest Modal ───────────────────────────── */}
      <Modal
        open={!!assignTable}
        onClose={() => setAssignTable(null)}
        title={`Thêm khách vào ${assignTable?.table_name}`}
      >
        {assignTable && (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {unseatedGuests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Tất cả khách đã có chỗ ngồi.
              </p>
            ) : (
              unseatedGuests.map((guest) => (
                <button
                  key={guest.id}
                  onClick={() => {
                    handleAssign(guest.id, assignTable.id);
                    setAssignTable(null);
                  }}
                  disabled={isPending}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors text-left"
                >
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{guest.name}</span>
                </button>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
