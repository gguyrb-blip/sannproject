"use client";

// Redeem a voucher bought in the 11.11 sale (valid to 31 Mar 2027).
//
// The sale is over, so its popup and front-page strip are gone, but the
// vouchers are still out there. This is the way back in for anyone who lost the
// confirmation email: check the code, then hand over to the PMS's own voucher
// page to pick dates. Same flow as the box at the bottom of /1111.
import { useState } from "react";
import { useSiteLang } from "@/lib/site-lang";

const ADMIN_API = process.env.NEXT_PUBLIC_ADMIN_API || "https://app.sannstay.com";

/** Accepts it lower case, without dashes, pasted with spaces. */
function tidyCode(raw: string) {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
  return s.length > 6 ? `${s.slice(0, 2)}-${s.slice(2, 6)}-${s.slice(6)}`
       : s.length > 2 ? `${s.slice(0, 2)}-${s.slice(2)}`
       : s;
}

const T = {
  th: {
    title: "ใช้ Voucher", lead: "กรอกรหัสจากอีเมลยืนยัน เพื่อเลือกวันเข้าพัก",
    label: "รหัส Voucher", checking: "กำลังตรวจสอบ…", incomplete: "กรอกรหัสให้ครบก่อน", go: "ใช้ Voucher นี้",
    ok: "✓ ใช้ได้ — กำลังพาไปเลือกวันเข้าพัก", notFound: "ไม่พบรหัสนี้", offline: "เชื่อมต่อไม่สำเร็จ",
    help: "หาอีเมลไม่เจอ? ทักไลน์", helpTail: "พร้อมเบอร์ที่ใช้ซื้อ",
  },
  en: {
    title: "Redeem a voucher", lead: "Enter the code from your confirmation email to choose your dates.",
    label: "Voucher code", checking: "Checking…", incomplete: "Enter the full code", go: "Use this voucher",
    ok: "✓ Valid — taking you to choose your dates", notFound: "Code not found", offline: "Could not connect",
    help: "Cannot find the email? Message", helpTail: "on LINE with the phone number you bought with.",
  },
};

export default function Redeem() {
  const [lang] = useSiteLang();
  const t = T[lang];
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ bad: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const complete = code.replace(/-/g, "").length === 10;

  async function useVoucher() {
    if (!complete || busy) return;
    setBusy(true); setMsg(null);
    try {
      const r = await fetch(`${ADMIN_API}/api/public/voucher/${encodeURIComponent(code)}`);
      const j = await r.json();
      if (!r.ok) { setMsg({ bad: true, text: j.error ?? t.notFound }); return; }
      if (j.blocker) { setMsg({ bad: true, text: j.blocker }); return; }
      setMsg({ bad: false, text: t.ok });
      window.location.href = `${ADMIN_API}/voucher/${encodeURIComponent(code)}`;
    } catch {
      setMsg({ bad: true, text: t.offline });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[460px] px-6 pb-20">
      <div className="rounded-sann-lg border border-sann-line bg-white p-[18px] shadow-sann-sm">
        <h1 className="mb-1 font-display text-[26px]">{t.title}</h1>
        <p className="mb-3 text-[13.5px] text-sann-muted">{t.lead}</p>
        <label htmlFor="vcode" className="mb-1.5 block text-[12.5px] font-semibold">{t.label}</label>
        <input id="vcode" value={code}
          onChange={(e) => { setCode(tidyCode(e.target.value)); setMsg(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") void useVoucher(); }}
          placeholder="SV-XXXX-XXXX" maxLength={12} autoComplete="off" spellCheck={false}
          className="w-full rounded-sann-md border border-sann-line bg-white px-3.5 py-3
            text-center font-mono text-[19px] uppercase tracking-[0.1em] outline-none
            focus:border-sann-red focus:ring-2 focus:ring-sann-terracotta-soft" />
        {msg && (
          <p className={`mt-2 text-center text-[12.5px] ${msg.bad ? "text-red-700" : "text-sann-success"}`}>
            {msg.text}
          </p>
        )}
        <button onClick={useVoucher} disabled={!complete || busy}
          className="mt-3.5 w-full justify-center bg-sann-red hover:bg-sann-red-dk text-white text-base font-medium px-6 py-4 rounded-2xl shadow-sann-md transition-colors disabled:cursor-default disabled:bg-sann-beige disabled:text-sann-muted disabled:shadow-none">
          {busy ? t.checking : !complete ? t.incomplete : t.go}
        </button>
        <p className="mt-2.5 text-center text-[12.5px] text-sann-muted">
          {t.help} <b className="text-sann-text">@sannstay</b> {t.helpTail}
        </p>
      </div>
    </div>
  );
}
