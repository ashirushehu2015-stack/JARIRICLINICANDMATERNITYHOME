import React from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import { formatNGN, formatDateTime } from '../lib/api';
import { ClinicLogo } from './ClinicLogo';

interface PrintDocumentModalProps {
  title: string;
  documentType: 'receipt' | 'invoice' | 'lab_report' | 'prescription' | 'consultation';
  data: any;
  onClose: () => void;
}

const CLINIC_NAME = 'JARIRI CLINIC & MATERNITY HOME';
const CLINIC_ADDRESS = 'Opp. Old Mayanchi PHC, Sabon Fegi Area, Mayanchi, Maru Local Govt. Zamfara State';
const CLINIC_PHONES = '08089608332, 070842734881';

const JCMH_WATERMARK_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='340' height='22'%3E%3Ctext x='0' y='15' font-family='Arial,sans-serif' font-size='10' font-weight='700' fill='%23ec4899' fill-opacity='0.075' letter-spacing='0.8'%3EJARIRI CLINIC %26 MATERNITY HOME  JARIRI CLINIC %26 MATERNITY HOME%3C/text%3E%3C/svg%3E")`;

function splitDateParts(isoDate?: string): { day: string; month: string; year: string; formatted: string } {
  const d = isoDate ? new Date(isoDate) : new Date();
  const valid = Number.isNaN(d.getTime()) ? new Date() : d;
  const day = String(valid.getDate()).padStart(2, '0');
  const month = String(valid.getMonth() + 1).padStart(2, '0');
  const year = String(valid.getFullYear());
  return { day, month, year, formatted: `${day}/${month}/${year}` };
}

function splitNairaKobo(amount: number | string | undefined): { naira: string; kobo: string } {
  const num = Number(amount || 0);
  const safe = Number.isNaN(num) ? 0 : Math.max(0, num);
  const fixed = safe.toFixed(2);
  const [wholeStr, koboStr] = fixed.split('.');
  const naira = Number(wholeStr).toLocaleString('en-NG');
  return { naira, kobo: koboStr || '00' };
}

function integerToWords(n: number): string {
  if (n === 0) return 'Zero';
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const underThousand = (num: number): string => {
    let out = '';
    if (num >= 100) {
      out += `${ones[Math.floor(num / 100)]} Hundred`;
      num %= 100;
      if (num > 0) out += ' and ';
    }
    if (num >= 20) {
      out += tens[Math.floor(num / 10)];
      if (num % 10 > 0) out += `-${ones[num % 10]}`;
    } else if (num > 0) {
      out += ones[num];
    }
    return out;
  };

  const scales = ['', 'Thousand', 'Million', 'Billion'];
  const parts: string[] = [];
  let rem = Math.floor(n);
  let scaleIdx = 0;

  while (rem > 0 && scaleIdx < scales.length) {
    const chunk = rem % 1000;
    if (chunk > 0) {
      const label = scales[scaleIdx] ? ` ${scales[scaleIdx]}` : '';
      parts.unshift(`${underThousand(chunk)}${label}`);
    }
    rem = Math.floor(rem / 1000);
    scaleIdx++;
  }

  return parts.join(', ');
}

function amountToNairaWords(amount: number | string | undefined): string {
  const num = Number(amount || 0);
  const safe = Number.isNaN(num) ? 0 : Math.max(0, num);
  const whole = Math.floor(safe);
  const kobo = Math.round((safe - whole) * 100);
  const nairaPart = `${integerToWords(whole)} Naira`;
  if (kobo > 0) {
    return `${nairaPart}, ${integerToWords(kobo)} Kobo Only`;
  }
  return `${nairaPart} Only`;
}

export const PrintDocumentModal: React.FC<PrintDocumentModalProps> = ({
  title,
  documentType,
  data,
  onClose
}) => {
  const handlePrint = () => {
    window.print();
  };

  const isCustomStationery =
    documentType === 'receipt' || documentType === 'invoice' || documentType === 'prescription';

  const dateParts = splitDateParts(data?.created_at || data?.date);

  const printableSheet = (
    <div
      className="text-slate-800 text-xs font-sans print:text-black"
      style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' } as React.CSSProperties}
    >

          {/* ============================================================== */}
          {/* 1. OFFICIAL CASH RECEIPT (JCMH NAVY & MAGENTA STATIONERY)      */}
          {/* ============================================================== */}
          {documentType === 'receipt' && (() => {
            const { naira, kobo } = splitNairaKobo(data.amount);
            const itemSummary = Array.isArray(data.items) && data.items.length > 0
              ? data.items.map((it: any) => it.description).join(', ')
              : 'Clinical & Maternity Services';
            const paymentMeta = [
              data.invoice_no ? `Ref: ${data.invoice_no}` : '',
              data.payment_method ? data.payment_method.toUpperCase() : '',
              data.transaction_reference ? data.transaction_reference : ''
            ].filter(Boolean).join(' · ');

            return (
              <div
                className="border-2 border-[#1e2a78] rounded-lg p-5 bg-white"
                style={{ backgroundImage: JCMH_WATERMARK_BG, color: '#1e2a78' }}
              >
                {/* Header */}
                <div className="flex items-start gap-3">
                  <div className="shrink-0 flex flex-col items-center">
                    <ClinicLogo variant="icon-only" className="w-14 h-14" />
                    <span className="font-black text-[10px] tracking-widest text-[#d91b7a] leading-none mt-0.5">JCMH</span>
                  </div>
                  <div className="flex-1 text-center leading-tight">
                    <h1 className="font-black text-xl sm:text-2xl tracking-tight text-[#4B2E83] uppercase">
                      {CLINIC_NAME}
                    </h1>
                    <p className="text-[10px] font-bold tracking-[0.18em] text-[#C7387D] uppercase mt-0.5">
                      JCMH · CARE FOR MOTHER &amp; CHILD
                    </p>
                    <p className="text-[11px] font-semibold text-[#1e2a78] mt-0.5">
                      <span className="text-[#d91b7a] font-bold">Address:</span> {CLINIC_ADDRESS}
                    </p>
                    <p className="text-[11px] font-bold text-[#1e2a78] mt-0.5">
                      <span className="text-[#d91b7a]">Tel:</span> {CLINIC_PHONES}
                    </p>
                  </div>
                </div>

                {/* Date Box + CASH RECEIPT Pill + Receipt No */}
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                  <div className="shrink-0">
                    <div className="text-[11px] font-semibold text-[#1e2a78] text-center leading-none mb-0.5">Date</div>
                    <div className="grid grid-cols-3 border border-[#1e2a78] text-center text-[11px] bg-white">
                      <div className="bg-[#1e2a78] text-white font-bold px-2 py-0.5 border-r border-white/40">DAY</div>
                      <div className="bg-[#1e2a78] text-white font-bold px-2 py-0.5 border-r border-white/40">MONTH</div>
                      <div className="bg-[#1e2a78] text-white font-bold px-2 py-0.5">YEAR</div>
                      <div className="px-2 py-1 font-mono font-bold text-[#1e2a78] border-r border-[#1e2a78]">{dateParts.day}</div>
                      <div className="px-2 py-1 font-mono font-bold text-[#1e2a78] border-r border-[#1e2a78]">{dateParts.month}</div>
                      <div className="px-2 py-1 font-mono font-bold text-[#1e2a78]">{dateParts.year}</div>
                    </div>
                  </div>

                  <div className="bg-[#d91b7a] text-white font-black text-sm sm:text-base tracking-wider uppercase px-5 py-1.5 rounded-full shadow-xs">
                    CASH RECEIPT
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold text-[#1e2a78]">No:</span>
                    <span className="font-mono font-black text-sm text-[#d91b7a] ml-1">
                      {data.payment_no || 'REC-2026-0001'}
                    </span>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#1e2a78] shrink-0 w-28">Received from</span>
                    <div className="flex-1 border border-[#1e2a78] bg-white/95 px-2.5 py-1.5 font-semibold text-slate-900">
                      {data.patient_name || 'Patient'}
                      {data.patient_no && (
                        <span className="text-slate-500 font-mono ml-1.5">({data.patient_no})</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#1e2a78] shrink-0 w-28">The sum of</span>
                    <div className="flex-1 border border-[#1e2a78] bg-white/95 px-2.5 py-1.5 font-semibold italic text-slate-900">
                      {amountToNairaWords(data.amount)}
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="font-bold text-[#1e2a78] shrink-0 w-28 pt-1.5">Being payment for</span>
                    <div className="flex-1 border border-[#1e2a78] bg-white/95 px-2.5 py-1.5 font-medium text-slate-900 leading-snug">
                      <div>{itemSummary}</div>
                      {paymentMeta && (
                        <div className="text-[11px] text-slate-600 font-mono mt-0.5">{paymentMeta}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Row: N : K Box + Receiver's Sign */}
                <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                  <div className="border-2 border-[#1e2a78] bg-white px-3 py-1.5 flex items-center gap-3 min-w-[220px]">
                    <span className="font-black text-base text-[#1e2a78]">₦</span>
                    <span className="font-mono font-black text-base text-slate-950 flex-1 text-right">{naira}</span>
                    <span className="font-black text-base text-[#1e2a78]">:</span>
                    <span className="font-mono font-black text-base text-slate-950 w-7 text-center">{kobo}</span>
                    <span className="font-black text-base text-[#1e2a78]">K</span>
                  </div>

                  <div className="text-center min-w-[200px]">
                    <div className="text-xs font-semibold text-slate-800 pb-0.5">
                      {data.cashier_name || 'Accounts Desk'}
                    </div>
                    <div className="border-t border-[#1e2a78] pt-1 text-xs font-bold text-[#1e2a78]">
                      Receiver&apos;s Sign
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* 2. OFFICIAL CASH/CREDIT INVOICE (JCMH NAVY & MAGENTA)          */}
          {/* ============================================================== */}
          {documentType === 'invoice' && (() => {
            const totalAmount = Number(data.total_amount ?? data.amount ?? 0);
            const items = Array.isArray(data.items) ? data.items : [];

            return (
              <div
                className="border-2 border-[#1e2a78] rounded-lg p-5 bg-white"
                style={{ backgroundImage: JCMH_WATERMARK_BG, color: '#1e2a78' }}
              >
                {/* Header */}
                <div className="flex items-start gap-3">
                  <div className="shrink-0 flex flex-col items-center">
                    <ClinicLogo variant="icon-only" className="w-14 h-14" />
                    <span className="font-black text-[10px] tracking-widest text-[#d91b7a] leading-none mt-0.5">JCMH</span>
                  </div>
                  <div className="flex-1 text-center leading-tight">
                    <h1 className="font-black text-xl sm:text-2xl tracking-tight text-[#4B2E83] uppercase">
                      {CLINIC_NAME}
                    </h1>
                    <p className="text-[10px] font-bold tracking-[0.18em] text-[#C7387D] uppercase mt-0.5">
                      JCMH · CARE FOR MOTHER &amp; CHILD
                    </p>
                    <p className="text-[11px] font-semibold text-[#1e2a78] mt-0.5">
                      <span className="text-[#d91b7a] font-bold">Address:</span> {CLINIC_ADDRESS}
                    </p>
                    <p className="text-[11px] font-bold text-[#1e2a78]">
                      <span className="text-[#d91b7a]">Tel:</span> {CLINIC_PHONES}
                    </p>
                  </div>
                </div>

                {/* CASH/CREDIT INVOICE Pill */}
                <div className="mt-2.5 flex justify-center">
                  <div className="bg-[#1e2a78] text-white font-black text-sm tracking-wider uppercase px-6 py-1 rounded-md">
                    CASH/CREDIT INVOICE
                  </div>
                </div>

                {/* Patient Meta + NO. & Date Box */}
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3 text-xs">
                  <div className="flex-1 min-w-[220px] space-y-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-bold text-[#1e2a78] shrink-0">NAME:</span>
                      <div className="flex-1 border-b border-[#1e2a78] font-semibold text-slate-900 pb-0.5">
                        {data.patient_name || 'Patient'}
                        {data.patient_no && (
                          <span className="text-slate-500 font-mono ml-1.5">({data.patient_no})</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-bold text-[#1e2a78] shrink-0">ADDRESS:</span>
                      <div className="flex-1 border-b border-[#1e2a78] font-medium text-slate-800 pb-0.5">
                        {data.patient_address || 'Sabon Fegi, Mayanchi'}
                        {data.visit_no && <span className="text-slate-500 ml-2">· Visit: {data.visit_no}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 w-44">
                    <div className="border border-[#1e2a78] bg-white px-2 py-0.5 flex items-center justify-between">
                      <span className="font-bold text-[#1e2a78]">NO.</span>
                      <span className="font-mono font-black text-[#d91b7a]">{data.invoice_no || 'INV-2026-0001'}</span>
                    </div>
                    <div className="grid grid-cols-3 border-x border-b border-[#1e2a78] text-center bg-white text-[11px]">
                      <div className="bg-[#1e2a78] text-white font-bold py-0.5 border-r border-white/40">DAY</div>
                      <div className="bg-[#1e2a78] text-white font-bold py-0.5 border-r border-white/40">MONTH</div>
                      <div className="bg-[#1e2a78] text-white font-bold py-0.5">YEAR</div>
                      <div className="py-0.5 font-mono font-bold text-[#1e2a78] border-r border-[#1e2a78]">{dateParts.day}</div>
                      <div className="py-0.5 font-mono font-bold text-[#1e2a78] border-r border-[#1e2a78]">{dateParts.month}</div>
                      <div className="py-0.5 font-mono font-bold text-[#1e2a78]">{dateParts.year}</div>
                    </div>
                  </div>
                </div>

                {/* Itemized Table */}
                <table className="w-full mt-3 border-collapse border border-[#1e2a78] text-xs bg-white/95">
                  <thead>
                    <tr className="bg-[#1e2a78] text-white">
                      <th className="border-r border-white/40 px-2 py-1 text-center w-14">QTY.</th>
                      <th className="border-r border-white/40 px-2 py-1 text-left">DESCRIPTION</th>
                      <th className="border-r border-white/40 px-2 py-1 text-right w-24">RATE</th>
                      <th className="px-2 py-1 text-center w-32">
                        <div>AMOUNT</div>
                        <div className="flex justify-between border-t border-white/40 pt-0.5 mt-0.5 px-1">
                          <span>₦</span><span>k</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e2a78]/40">
                    {items.map((item: any, i: number) => {
                      const amt = splitNairaKobo(item.total_price);
                      return (
                        <tr key={item.id || i}>
                          <td className="border-r border-[#1e2a78] px-2 py-1.5 text-center font-mono font-semibold text-slate-900">
                            {item.quantity}
                          </td>
                          <td className="border-r border-[#1e2a78] px-2 py-1.5 text-slate-900">
                            {item.description}
                          </td>
                          <td className="border-r border-[#1e2a78] px-2 py-1.5 text-right font-mono text-slate-800">
                            {Number(item.unit_price || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-2 py-1.5 font-mono font-bold text-slate-950 bg-[#d91b7a]/10">
                            <div className="flex justify-between">
                              <span>{amt.naira}</span>
                              <span>{amt.kobo}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Policy Notice & Total Row */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="italic font-semibold text-[#d91b7a] leading-tight text-[11px]">
                    <div>Received the above Services/Goods in good condition</div>
                    <div>No Refund of money after Payment</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-black text-sm text-[#d91b7a]">TOTAL ₦</span>
                    <div className="border-2 border-[#1e2a78] bg-white px-3 py-1 font-mono font-black text-sm text-slate-950 min-w-[130px] text-right">
                      {totalAmount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>

                {/* Amount In Words Ribbon */}
                <div className="mt-2.5 border border-[#1e2a78] bg-white flex items-stretch text-xs overflow-hidden">
                  <div className="bg-[#1e2a78] text-white font-bold px-2.5 py-1 shrink-0">Amount In Words:</div>
                  <div className="flex-1 px-2.5 py-1 font-semibold italic text-slate-900">
                    {amountToNairaWords(totalAmount)}
                  </div>
                  <div className="bg-[#1e2a78] text-white font-bold px-2.5 py-1 shrink-0">Kobo</div>
                </div>

                {/* Footer: Patronage Pill + Signatures */}
                <div className="mt-3 flex flex-col items-center">
                  <div className="bg-[#d91b7a] text-white font-black text-[11px] tracking-wider uppercase px-5 py-0.5 rounded-full">
                    THANKS FOR YOUR PATRONAGE
                  </div>
                  <div className="w-full mt-5 flex justify-between items-end text-xs">
                    <div className="text-center w-48">
                      <div className="font-semibold text-slate-800 pb-0.5">
                        {data.generated_by_name || data.cashier_name || 'Accounts Desk'}
                      </div>
                      <div className="border-t border-[#1e2a78] pt-0.5 font-bold text-[#1e2a78]">
                        Manager&apos;s Sign.
                      </div>
                    </div>
                    <div className="text-center w-48">
                      <div className="pb-0.5 text-transparent select-none">.</div>
                      <div className="border-t border-[#1e2a78] pt-0.5 font-bold text-[#1e2a78]">
                        Customer&apos;s Sign.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ============================================================== */}
          {/* 3. OFFICIAL PRESCRIPTION FORM (JCMH GREEN & GOLD LETTERHEAD)   */}
          {/* ============================================================== */}
          {documentType === 'prescription' && (
            <div className="border border-slate-300 rounded-lg overflow-hidden bg-white text-slate-900">
              <div className="px-6 pt-5 pb-4">
                {/* Centered JCMH Emblem */}
                <div className="flex flex-col items-center text-center">
                  <ClinicLogo variant="icon-only" className="w-16 h-16" />
                  <h1 className="mt-1.5 font-extrabold text-xl tracking-wide text-[#14532d] uppercase">
                    {CLINIC_NAME}
                  </h1>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#C7387D] uppercase mt-0.5">
                    JCMH · CARE FOR MOTHER &amp; CHILD
                  </p>
                </div>

                {/* Address & Telephone Row with Gold Vertical Divider */}
                <div className="mt-2.5 grid grid-cols-12 items-center gap-2 text-xs">
                  <div className="col-span-7 flex items-start gap-1.5">
                    <span className="mt-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-900 text-white shrink-0 text-[10px] leading-none">⌖</span>
                    <div className="leading-snug">
                      <div className="font-bold text-[#b91c1c]">Address:</div>
                      <div className="text-slate-700 font-medium">{CLINIC_ADDRESS}</div>
                    </div>
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <div className="w-0.5 h-10 bg-[#c48b32] rounded-full" />
                  </div>
                  <div className="col-span-4 flex items-start gap-1.5">
                    <span className="mt-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-900 text-white shrink-0 text-[10px] leading-none">☎</span>
                    <div className="leading-snug">
                      <div className="font-bold text-[#b91c1c]">Telephone:</div>
                      <div className="text-slate-800 font-semibold font-mono">08089608332</div>
                      <div className="text-slate-800 font-semibold font-mono">070842734881</div>
                    </div>
                  </div>
                </div>

                {/* Our Ref / Your Ref / Date Line */}
                <div className="mt-3 grid grid-cols-3 gap-4 text-xs pt-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="italic font-semibold text-slate-700 shrink-0">Our Ref:</span>
                    <span className="flex-1 border-b border-slate-500 font-mono font-bold text-[#14532d] px-1 whitespace-nowrap">
                      {data.prescription_no || 'RX-2026-0001'}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="italic font-semibold text-slate-700 shrink-0">Your Ref:</span>
                    <span className="flex-1 border-b border-slate-500 font-mono font-semibold text-slate-800 px-1 whitespace-nowrap">
                      {data.patient_no || '—'}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="italic font-semibold text-slate-700 shrink-0">Date:</span>
                    <span className="flex-1 border-b border-slate-500 font-mono font-semibold text-slate-800 px-1 whitespace-nowrap">
                      {dateParts.formatted}
                    </span>
                  </div>
                </div>

                {/* Patient Banner + Rx Heading */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 bg-emerald-50/70 border border-emerald-200 rounded px-3 py-1.5 text-xs">
                  <div>
                    <span className="text-slate-500">Patient:</span>
                    <strong className="text-slate-950 ml-1">{data.patient_name}</strong>
                    <span className="text-slate-500 ml-2">
                      · Allergies: <strong className="text-red-700">{data.allergies || 'None'}</strong>
                    </span>
                  </div>
                  <span className="font-black text-sm text-[#14532d] tracking-wider uppercase">℞ PRESCRIPTION</span>
                </div>

                {/* Medications Table */}
                <table className="w-full mt-3 border-collapse border border-slate-300 text-xs">
                  <thead>
                    <tr className="bg-[#14532d] text-white">
                      <th className="px-2.5 py-1.5 text-left w-8">#</th>
                      <th className="px-2.5 py-1.5 text-left">Medication</th>
                      <th className="px-2.5 py-1.5 text-left">Dosage &amp; Route</th>
                      <th className="px-2.5 py-1.5 text-left">Frequency &amp; Duration</th>
                      <th className="px-2.5 py-1.5 text-center">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.items && data.items.map((item: any, i: number) => (
                      <tr key={i}>
                        <td className="px-2.5 py-1.5 font-mono">{i + 1}</td>
                        <td className="px-2.5 py-1.5 font-semibold text-slate-900">
                          {item.medicine_name}
                          {item.instructions && (
                            <div className="text-[11px] text-slate-500 font-normal">{item.instructions}</div>
                          )}
                        </td>
                        <td className="px-2.5 py-1.5">{item.dosage} · {item.route}</td>
                        <td className="px-2.5 py-1.5">{item.frequency} × {item.duration_days} days</td>
                        <td className="px-2.5 py-1.5 text-center font-mono font-bold">{item.quantity_prescribed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Signature Row */}
                <div className="mt-8 flex justify-between items-end gap-12 text-xs">
                  <div className="text-center w-56">
                    <div className="font-semibold text-slate-800 pb-0.5">{data.doctor_name}</div>
                    <div className="border-t border-slate-400 pt-0.5 font-bold text-[#14532d]">
                      Prescribing Clinician Signature
                    </div>
                  </div>
                  <div className="text-center w-52">
                    <div className="pb-0.5 text-transparent select-none">.</div>
                    <div className="border-t border-slate-400 pt-0.5 font-bold text-[#14532d]">
                      Pharmacist Stamp / Sign
                    </div>
                  </div>
                </div>
              </div>

              {/* Gold + Forest Green Dual Bottom Accent Bar */}
              <div className="h-1.5 bg-[#c48b32] mx-4" />
              <div className="h-3 bg-[#14532d]" />
            </div>
          )}

          {/* ============================================================== */}
          {/* 4. STANDARD CLINICAL LETTERHEAD (LAB REPORT & CONSULTATION)    */}
          {/* ============================================================== */}
          {!isCustomStationery && (
            <>
              <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-start gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 shrink-0">
                    <ClinicLogo variant="icon-only" className="w-14 h-14" />
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight text-slate-950 uppercase">
                      {CLINIC_NAME}
                    </h1>
                    <p className="text-[11px] text-slate-600">
                      {CLINIC_ADDRESS} · Tel: {CLINIC_PHONES}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      FMOH / State Ministry of Health Licensed Private Clinic &amp; Maternity Home
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-mono font-semibold text-slate-600 uppercase border border-slate-300 px-2 py-0.5 rounded">
                    Official Staff Record
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">Printed: {formatDateTime(new Date().toISOString())}</p>
                </div>
              </div>

              {documentType === 'lab_report' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded border border-slate-200">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Laboratory Request Ref:</span>
                      <div className="font-mono font-bold text-sm text-slate-900">{data.request_no}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Doctor in Charge:</span>
                      <div className="font-semibold text-slate-800">{data.doctor_name}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-2 bg-slate-50 rounded border border-slate-200 text-xs">
                    <div>Patient: <strong>{data.patient_name}</strong></div>
                    <div>ID: <strong className="font-mono">{data.patient_no}</strong></div>
                    <div>Age/Sex: {data.age}y / {data.sex}</div>
                  </div>

                  <div className="border border-slate-200 rounded mt-4">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-700">
                        <tr>
                          <th className="p-2">Test Name</th>
                          <th className="p-2">Specimen</th>
                          <th className="p-2">Result</th>
                          <th className="p-2">Reference Range</th>
                          <th className="p-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {data.tests && data.tests.map((t: any, i: number) => (
                          <tr key={i} className={t.flag === 'critical' || t.flag === 'abnormal' ? 'bg-red-50/50' : ''}>
                            <td className="p-2 font-medium">{t.test_name}</td>
                            <td className="p-2">{t.specimen_type}</td>
                            <td className="p-2 font-mono font-bold text-slate-900">
                              {t.result_value || 'Pending'} {t.unit || ''}
                              {t.flag !== 'normal' && (
                                <span className="ml-1 text-[10px] px-1 py-0.5 rounded bg-red-100 text-red-800 uppercase font-bold">
                                  {t.flag}
                                </span>
                              )}
                            </td>
                            <td className="p-2 text-slate-600">{t.reference_range || '—'}</td>
                            <td className="p-2 uppercase text-[10px] font-semibold text-emerald-700">
                              {t.status}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-8 flex justify-between items-end text-xs text-slate-500">
                    <div>
                      <p>Electronically Verified Laboratory Report.</p>
                      <p className="text-[10px]">Medical Laboratory Science Council of Nigeria (MLSCN) Standardized Diagnostic Record.</p>
                    </div>
                    <div className="text-center border-t border-slate-400 pt-1 w-52">
                      <span className="font-semibold text-slate-800">MLS Chinedu Okafor</span>
                      <div className="text-[10px] text-slate-500">Verified Medical Laboratory Scientist</div>
                    </div>
                  </div>
                </div>
              )}

              {documentType === 'consultation' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded border border-slate-200">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Consultation Note:</span>
                      <div className="font-mono font-bold text-sm text-slate-900">Signed Clinical Encounter</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Attending Physician:</span>
                      <div className="font-semibold text-slate-800">{data.doctor_name}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-500">Presenting Complaint:</span>
                      <p className="font-medium text-slate-900 mt-0.5">{data.presenting_complaint}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">History of Present Illness:</span>
                      <p className="font-medium text-slate-900 mt-0.5">{data.history_of_present_illness}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-200">
                    <div>
                      <span className="text-slate-500">Physical Examination:</span>
                      <p className="font-medium text-slate-900 mt-0.5">{data.physical_examination}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Clinical Assessment:</span>
                      <p className="font-medium text-slate-900 mt-0.5">{data.clinical_assessment}</p>
                    </div>
                  </div>

                  <div className="p-3 bg-teal-50 border border-teal-200 rounded">
                    <span className="text-[10px] uppercase font-bold text-teal-800">Primary Diagnosis:</span>
                    <div className="text-sm font-bold text-teal-950 mt-0.5">{data.primary_diagnosis}</div>
                    {data.secondary_diagnoses && (
                      <div className="text-xs text-teal-800 mt-1">Secondary: {data.secondary_diagnoses}</div>
                    )}
                  </div>

                  <div className="text-xs">
                    <span className="text-slate-500">Management &amp; Treatment Plan:</span>
                    <p className="font-medium text-slate-900 mt-0.5">{data.treatment_plan}</p>
                  </div>

                  <div className="pt-8 flex justify-between items-end text-xs text-slate-500">
                    <div>
                      <p>Confidential Electronic Health Record. Protected under medical data privacy legislation.</p>
                    </div>
                    <div className="text-center border-t border-slate-400 pt-1 w-52">
                      <span className="font-semibold text-slate-800">{data.doctor_name}</span>
                      <div className="text-[10px] text-slate-500">Locked &amp; Authoritatively Signed</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-8 pt-3 border-t border-slate-200 text-center text-[10px] text-slate-400">
                {CLINIC_NAME} · {CLINIC_ADDRESS} · Tel: {CLINIC_PHONES}
              </div>
            </>
          )}
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 print:hidden">
        <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col">
          {/* Modal Top Actions */}
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Document</span>
              </button>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* On-Screen Document Preview */}
          <div className="p-6 overflow-y-auto">
            {printableSheet}
          </div>
        </div>
      </div>

      {/* Dedicated Full-Page Print Portal (only visible when printing) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div id="jcmh-print-portal" className="hidden print:block w-full bg-white">
            {printableSheet}
          </div>,
          document.body
        )}
    </>
  );
};
