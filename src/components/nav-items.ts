import type { IconName } from "@/components/Icon";

export type NavItem = { href: string; label: string; icon: IconName };

const ITEMS: NavItem[] = [
  { href: "/", label: "Beranda", icon: "home" },
  { href: "/cek", label: "Cek Anak", icon: "ruler" },
  { href: "/resep", label: "Resep", icon: "bowl" },
  { href: "/posyandu", label: "Posyandu", icon: "calendar" },
  { href: "/akun", label: "Akun", icon: "user" },
];

// Admin langsung dapat menu "Tambah User" (menggantikan Resep) tanpa perlu mengetik /admin.
export function navItemsFor(role?: string | null): NavItem[] {
  return role === "admin"
    ? ITEMS.map((it) =>
        it.href === "/resep" ? { href: "/admin", label: "Tambah User", icon: "plus" as IconName } : it,
      )
    : ITEMS;
}
