import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Redeem from "./Redeem";

export const metadata: Metadata = {
  title: "Redeem a voucher · ใช้ Voucher · SANN Stay",
  description: "Enter your SANN Stay voucher code to choose your dates. กรอกรหัส Voucher เพื่อเลือกวันเข้าพัก",
  robots: { index: false, follow: true },
};

export default function RedeemPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-sann-off pt-24">
        <Redeem />
      </main>
      <Footer />
    </>
  );
}
