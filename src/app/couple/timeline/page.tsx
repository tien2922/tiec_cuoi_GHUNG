"use client";

import { useState, useEffect, useTransition } from "react";
import { Clock, Plus, Pencil, Trash2, Loader2, CheckCircle2, CircleDot, Circle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { getTimelineEvents, createTimelineEvent, updateTimelineEvent, deleteTimelineEvent, updateEventStatus } from "@/app/actions/timeline";

const statusConfig = {
  pending: { label: "Chờ xử lý", icon: Circle, color: "text-gray-500 bg-gray-50", dot: "bg-gray-400" },
  in_progress: { label: "Đang thực hiện", icon: CircleDot, color: "text-amber-600 bg-amber-50", dot: "bg-amber-500" },
  done: { label: "Hoàn thành", icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50", dot: "bg-emerald-500" },
};

interface TimelineEvent { id: string; event_time: string; title: string; description: string | null; status: string; assigned_to: string | null; }

export default function TimelinePage() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editEvent, setEditEvent] = useState<TimelineEvent | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const load = async () => { setEvents(await getTimelineEvents() as TimelineEvent[]); setLoading(false); };
  useEffect(() => { load(); }, []);

  const stats = { total: events.length, done: events.filter(e => e.status === "done").length, progress: events.filter(e => e.status === "in_progress").length, pending: events.filter(e => e.status === "pending").length };

  const handleSubmit = async (fd: FormData) => {
    startTransition(async () => {
      editEvent ? await updateTimelineEvent(editEvent.id, fd) : await createTimelineEvent(fd);
      setShowForm(false); setEditEvent(null); await load();
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa sự kiện này?")) return;
    startTransition(async () => { await deleteTimelineEvent(id); await load(); });
  };

  const handleStatus = async (id: string, status: string) => {
    startTransition(async () => { await updateEventStatus(id, status); await load(); });
  };

  const fmtTime = (t: string) => new Date(t).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Lịch trình</h1>
          <p className="mt-1 text-muted-foreground">Quản lý timeline và hậu cần ngày cưới.</p>
        </div>
        <button onClick={() => { setEditEvent(null); setShowForm(true); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <Plus className="w-4 h-4" /> Thêm sự kiện
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Tổng sự kiện", value: stats.total, color: "text-primary bg-primary/10" },
          { label: "Hoàn thành", value: stats.done, color: "text-emerald-600 bg-emerald-50" },
          { label: "Đang thực hiện", value: stats.progress, color: "text-amber-600 bg-amber-50" },
          { label: "Chờ xử lý", value: stats.pending, color: "text-gray-600 bg-gray-50" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Timeline */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold text-lg">Chưa có sự kiện nào</h3>
          <p className="text-sm text-muted-foreground mt-1">Thêm sự kiện đầu tiên vào lịch trình.</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
          <div className="space-y-6">
            {events.map((ev) => {
              const cfg = statusConfig[ev.status as keyof typeof statusConfig] || statusConfig.pending;
              const StatusIcon = cfg.icon;
              return (
                <div key={ev.id} className="relative flex gap-6 pl-12">
                  <div className={`absolute left-4 top-5 w-4 h-4 rounded-full border-2 border-card ${cfg.dot}`} />
                  <div className="flex-1 rounded-2xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground font-medium">{fmtTime(ev.event_time)}</p>
                        <h3 className="font-semibold text-lg mt-1">{ev.title}</h3>
                        {ev.description && <p className="text-sm text-muted-foreground mt-1">{ev.description}</p>}
                        {ev.assigned_to && <p className="text-xs text-muted-foreground mt-2">👤 {ev.assigned_to}</p>}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color}`}><StatusIcon className="w-3 h-3" />{cfg.label}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border">
                      {(["pending", "in_progress", "done"] as const).map(s => (
                        <button key={s} onClick={() => handleStatus(ev.id, s)} disabled={ev.status === s} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${ev.status === s ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"}`}>
                          {statusConfig[s].label}
                        </button>
                      ))}
                      <div className="ml-auto flex gap-1">
                        <button onClick={() => { setEditEvent(ev); setShowForm(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(ev.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditEvent(null); }} title={editEvent ? "Chỉnh sửa sự kiện" : "Thêm sự kiện"}>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-1.5"><label className="block text-sm font-medium">Tiêu đề *</label><input name="title" required defaultValue={editEvent?.title} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          <div className="space-y-1.5"><label className="block text-sm font-medium">Thời gian *</label><input name="eventTime" type="datetime-local" required defaultValue={editEvent?.event_time?.slice(0, 16)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          <div className="space-y-1.5"><label className="block text-sm font-medium">Mô tả</label><textarea name="description" rows={2} defaultValue={editEvent?.description || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="block text-sm font-medium">Trạng thái</label><select name="status" defaultValue={editEvent?.status || "pending"} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"><option value="pending">Chờ xử lý</option><option value="in_progress">Đang thực hiện</option><option value="done">Hoàn thành</option></select></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Phụ trách</label><input name="assignedTo" defaultValue={editEvent?.assigned_to || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowForm(false); setEditEvent(null); }} className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted transition-colors">Hủy</button>
            <button type="submit" disabled={isPending} className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md disabled:opacity-60 transition-all">{isPending ? "Đang lưu..." : editEvent ? "Cập nhật" : "Thêm"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
