"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, BriefcaseBusiness, FileText, MessageSquare, RefreshCw, Star, Users, Video } from "lucide-react";

type DashboardCounts = {
  users: number;
  blogs: number;
  contacts: number;
  services: number;
  videos: number;
  testimonials: number;
  clients: number;
  careers: number;
};

type ContactItem = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  createdAt: string;
};

type AdminData = { name?: string; email?: string };

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");
const EMPTY_COUNTS: DashboardCounts = {
  users: 0, blogs: 0, contacts: 0, services: 0, videos: 0,
  testimonials: 0, clients: 0, careers: 0,
};

const Dashboard: React.FC = () => {
  const [admin, setAdmin] = useState<AdminData | null>(null);
  const [counts, setCounts] = useState<DashboardCounts>(EMPTY_COUNTS);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    const token = localStorage.getItem("admin-auth");
    if (!token) {
      setError("Admin session nahi mila. Dobara login karein.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [statsResponse, contactsResponse, adminResponse] = await Promise.all([
        fetch(`${API_BASE}/dashboard/stats`, { headers, cache: "no-store" }),
        fetch(`${API_BASE}/contacts`, { headers, cache: "no-store" }),
        fetch(`${API_BASE}/auth/me`, { headers, cache: "no-store" }),
      ]);

      if ([statsResponse, contactsResponse, adminResponse].some((response) => response.status === 401 || response.status === 403)) {
        localStorage.removeItem("admin-auth");
        window.location.replace("/admin");
        return;
      }
      if (!statsResponse.ok) throw new Error("Dashboard stats load nahi ho sake. Backend/API URL check karein.");

      const statsResult = await statsResponse.json();
      setCounts({ ...EMPTY_COUNTS, ...(statsResult.data?.counts || {}) });

      if (contactsResponse.ok) {
        const contactsResult = await contactsResponse.json();
        setContacts(Array.isArray(contactsResult.data) ? contactsResult.data.slice(0, 6) : []);
      }
      if (adminResponse.ok) {
        const adminResult = await adminResponse.json();
        setAdmin(adminResult.data || null);
      }
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Dashboard data load nahi ho saka.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadDashboard(); }, []);

  const cards = [
    { label: "Contacts / Enquiries", value: counts.contacts, href: "/admin/dashboard/contact-us", icon: MessageSquare, color: "text-sky-300" },
    { label: "Published Content / Blogs", value: counts.blogs, href: "/admin/dashboard/blogs", icon: FileText, color: "text-violet-300" },
    { label: "Services", value: counts.services, href: "/admin/dashboard/home/services-section", icon: BriefcaseBusiness, color: "text-amber-300" },
    { label: "Videos", value: counts.videos, href: "/admin/dashboard/home/video", icon: Video, color: "text-rose-300" },
    { label: "Testimonials", value: counts.testimonials, href: "/admin/dashboard/home/reviews", icon: Star, color: "text-emerald-300" },
    { label: "Clients", value: counts.clients, href: "/admin/dashboard/home/our-clients", icon: Users, color: "text-cyan-300" },
    { label: "Career Applications / Jobs", value: counts.careers, href: "/admin/dashboard/careers", icon: Activity, color: "text-orange-300" },
    { label: "Admin Users", value: counts.users, href: "/admin/dashboard/profile", icon: Users, color: "text-indigo-300" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-4 text-white md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-red-400">Jaivik Technology</p>
            <h1 className="text-3xl font-bold md:text-4xl">Welcome, {admin?.name || "Admin"}</h1>
            <p className="mt-2 text-gray-400">{admin?.email || "Live overview of your website content"}</p>
          </div>
          <button onClick={() => void loadDashboard()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-50">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh data
          </button>
        </div>

        {error && <div role="alert" className="rounded-xl border border-red-800 bg-red-950/50 p-4 text-red-200">{error}</div>}

        <section aria-label="Live content totals" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, href, icon: Icon, color }) => (
            <Link key={label} href={href} className="rounded-2xl border border-gray-800 bg-gray-900/70 p-5 transition hover:border-red-700 hover:bg-gray-800/80">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{label}</span>
                <Icon size={20} className={color} />
              </div>
              <p className="mt-4 text-3xl font-bold">{loading ? "—" : value.toLocaleString()}</p>
              <p className="mt-2 text-xs text-gray-500">{loading ? "Loading live count…" : "Current database total"}</p>
            </Link>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900/70">
          <div className="flex items-center justify-between border-b border-gray-800 px-5 py-4">
            <div>
              <h2 className="text-lg font-semibold">Recent enquiries</h2>
              <p className="text-sm text-gray-500">Latest contact requests from your website</p>
            </div>
            <Link href="/admin/dashboard/contact-us" className="text-sm text-red-400 hover:text-red-300">View all</Link>
          </div>
          {loading ? <p className="p-5 text-sm text-gray-400">Loading enquiries…</p> : contacts.length ? (
            <div className="divide-y divide-gray-800">
              {contacts.map((contact) => (
                <div key={contact._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{contact.name}</p>
                    <p className="truncate text-sm text-gray-400">{contact.subject || contact.email}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="rounded-full bg-gray-800 px-3 py-1 capitalize text-gray-300">{contact.status || "new"}</span>
                    <time className="text-gray-500">{new Date(contact.createdAt).toLocaleDateString()}</time>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="p-5 text-sm text-gray-400">Abhi koi enquiry nahi hai.</p>}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
