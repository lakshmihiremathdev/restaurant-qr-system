import Link from "next/link";
import { Utensils, LogIn, ShoppingBag, ShieldCheck, ChefHat, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] flex flex-col justify-between text-[#202124] p-4 sm:p-8">
      {/* Top Header */}
      <header className="max-w-5xl mx-auto w-full flex items-center justify-between py-4 border-b border-[#E8E8E6]">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#F15A3A] text-white flex items-center justify-center font-bold shadow-sm shadow-[#F15A3A]/20">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-[#202124] text-lg tracking-tight">DinePulse</h1>
            <p className="text-xs text-[#6B6F76] font-medium">QR Dining & Management Platform</p>
          </div>
        </div>

        <Link
          href="/login"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-[#FFF3EE] hover:bg-[#FFE8DF] text-[#F15A3A] border border-[#FFE8DF] font-semibold rounded-xl text-xs transition-all"
        >
          <LogIn className="w-4 h-4" />
          <span>Staff Login</span>
        </Link>
      </header>

      {/* Hero Content */}
      <main className="max-w-4xl mx-auto w-full my-12 text-center space-y-8">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FFF3EE] border border-[#FFE8DF] text-xs font-bold text-[#F15A3A]">
          <span>Production-Ready Restaurant Technology</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold text-[#202124] tracking-tight leading-tight">
          Next-Generation Contactless Dining & Restaurant Operations
        </h2>

        <p className="text-base text-[#6B6F76] max-w-2xl mx-auto font-medium">
          Instant QR guest menu ordering, real-time kitchen displays, multi-table grouping, and offline settlement workflows.
        </p>

        {/* Portal Access Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-left">
          {/* Guest Ordering */}
          <Link href="/customer" className="group p-5 bg-white rounded-2xl border border-[#E8E8E6] hover:border-[#F15A3A]/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mb-3">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#202124] text-sm group-hover:text-[#F15A3A] transition-colors">Guest Dining</h3>
              <p className="text-xs text-[#6B6F76] mt-1">Scan QR, OTP login & place orders at table</p>
            </div>
            <span className="mt-4 text-xs font-bold text-[#F15A3A] group-hover:underline">Launch Portal →</span>
          </Link>

          {/* Staff Portal */}
          <Link href="/staff" className="group p-5 bg-white rounded-2xl border border-[#E8E8E6] hover:border-[#F15A3A]/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mb-3">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#202124] text-sm group-hover:text-[#F15A3A] transition-colors">Staff Operations</h3>
              <p className="text-xs text-[#6B6F76] mt-1">Live order queue, offline payment & table groups</p>
            </div>
            <span className="mt-4 text-xs font-bold text-[#F15A3A] group-hover:underline">Launch Portal →</span>
          </Link>

          {/* Kitchen Display */}
          <Link href="/kitchen" className="group p-5 bg-white rounded-2xl border border-[#E8E8E6] hover:border-[#F15A3A]/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mb-3">
                <ChefHat className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#202124] text-sm group-hover:text-[#F15A3A] transition-colors">Kitchen KDS</h3>
              <p className="text-xs text-[#6B6F76] mt-1">High-clarity cooking status Kanban queue</p>
            </div>
            <span className="mt-4 text-xs font-bold text-[#F15A3A] group-hover:underline">Launch Portal →</span>
          </Link>

          {/* Manager & Admin */}
          <Link href="/manager" className="group p-5 bg-white rounded-2xl border border-[#E8E8E6] hover:border-[#F15A3A]/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mb-3">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#202124] text-sm group-hover:text-[#F15A3A] transition-colors">Manager & Admin</h3>
              <p className="text-xs text-[#6B6F76] mt-1">Operational audits, menu control & multi-tenant</p>
            </div>
            <span className="mt-4 text-xs font-bold text-[#F15A3A] group-hover:underline">Launch Portal →</span>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto w-full text-center py-4 border-t border-[#E8E8E6] text-xs text-[#9A9DA3] font-medium">
        © 2026 DinePulse Restaurant Technology. All operational rules & tenant isolation enforced.
      </footer>
    </div>
  );
}
