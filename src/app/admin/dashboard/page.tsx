"use client";

import { Heart } from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <Heart className="w-16 h-16 mx-auto text-primary mb-4" />
        <h1 className="font-serif text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="mt-2 text-muted-foreground">Quản lý hệ thống tiệc cưới.</p>
      </div>
    </div>
  );
}
