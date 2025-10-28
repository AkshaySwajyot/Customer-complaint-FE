// src/components/FinalPreview.jsx
import React, { useEffect, useState, useMemo } from "react";
import { FileDown, Layers, Box, Thermometer } from "lucide-react";

export default function FinalPreview() {
  const readRows = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  };

  const submittedRows = readRows("submittedRows");
  const [selectedMonth, setSelectedMonth] = useState("all");

  // Processed data with calculations
  const processedData = useMemo(() => {
    return submittedRows.map((row) => {
      const heatOn = row.heatOnTime ? new Date(`1970-01-01T${row.heatOnTime}:00`) : null;
      const heatOff = row.heatOffTime ? new Date(`1970-01-01T${row.heatOffTime}:00`) : null;

      let heatTotalTime = "";
      if (heatOn && heatOff && !isNaN(heatOn) && !isNaN(heatOff)) {
        heatTotalTime = ((heatOff - heatOn) / 60000).toFixed(2);
      }

      let kgPerMin = "";
      if (heatTotalTime && parseFloat(row.metalQty)) {
        kgPerMin = (parseFloat(row.metalQty) / parseFloat(heatTotalTime)).toFixed(2);
      }

      let difference = "";
      if (row.final2 != null && row.in != null) {
        difference = (parseFloat(row.final2 || 0) - parseFloat(row.in || 0)).toFixed(2);
      }

      return {
        ...row,
        heatTotalTime,
        kgPerMin,
        difference,
      };
    });
  }, [submittedRows]);

  // Group rows by month
  const groupByMonth = useMemo(() => {
    return processedData.reduce((acc, row) => {
      if (!row.date) return acc;
      const d = new Date(row.date);
      if (isNaN(d)) return acc;
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!acc[monthKey]) acc[monthKey] = [];
      acc[monthKey].push(row);
      return acc;
    }, {});
  }, [processedData]);

  // Filtered data based on selected month
  const filteredData = selectedMonth === "all" ? processedData : groupByMonth[selectedMonth] || [];

  // Totals & averages for filtered data
  const { totals, averages, slagPercent, perTonUnit } = useMemo(() => {
    const totalsObj = {};
    ["metalQty","electricUnit","finesDust","heavy","commercial","tina","looseTina","loose","tinaBundle","spongePellets"].forEach(f => {
      totalsObj[f] = filteredData.reduce((sum, r) => sum + (parseFloat(r[f] || 0) || 0), 0);
    });
    totalsObj.kgPerMin = filteredData.reduce((sum, r) => sum + (parseFloat(r.kgPerMin) || 0), 0);
    totalsObj.difference = filteredData.reduce((sum, r) => sum + (parseFloat(r.difference) || 0), 0);

    const averagesObj = {};
    ["finalC","mn","si","p","s","feM","feT","feO","feMtz","nmag"].forEach(f => {
      const vals = filteredData.map(r => parseFloat(r[f] || 0)).filter(v => !isNaN(v));
      averagesObj[f] = vals.length ? (vals.reduce((a,b)=>a+b,0) / vals.length) : 0;
    });
    const tempVals = filteredData.map(r => parseFloat(r.metalTemp)).filter(v => !isNaN(v));
    averagesObj.metalTemp = tempVals.length ? (tempVals.reduce((a,b)=>a+b,0) / tempVals.length) : 0;

    return {
      totals: totalsObj,
      averages: averagesObj,
      slagPercent: totalsObj.metalQty ? ((totalsObj.finesDust / totalsObj.metalQty) * 100).toFixed(2) : 0,
      perTonUnit: totalsObj.metalQty ? (totalsObj.electricUnit / totalsObj.metalQty).toFixed(2) : 0
    };
  }, [filteredData]);

  // ✅ Monthly summaries for all months
const monthlySummaries = useMemo(() => {
  return Object.entries(groupByMonth).map(([month, rows]) => {
    const monthTotals = {};
    ["metalQty","electricUnit","finesDust","heavy","commercial","tina","looseTina","loose","tinaBundle","spongePellets"].forEach(f => {
      monthTotals[f] = rows.reduce((sum, r) => sum + (parseFloat(r[f] || 0) || 0), 0);
    });

    const monthAverages = {};
    ["finalC","mn","si","p","s"].forEach(f => {
      const vals = rows.map(r => parseFloat(r[f] || 0)).filter(v => !isNaN(v));
      monthAverages[f] = vals.length ? (vals.reduce((a,b)=>a+b,0) / vals.length) : 0;
    });

    return {
      month,
      rows,
      totalHeats: rows.length,
      totalProduction: monthTotals.metalQty,
      totalUnits: monthTotals.electricUnit,
      slagPercent: monthTotals.metalQty ? ((monthTotals.finesDust / monthTotals.metalQty) * 100).toFixed(2) : 0,
      perTonUnit: monthTotals.metalQty ? (monthTotals.electricUnit / monthTotals.metalQty).toFixed(2) : 0,
      raw: monthTotals,
      chemistry: monthAverages
    };
  });
}, [groupByMonth]);

  // Summary object for cards
  const summary = {
    totalHeats: filteredData.length,
    totalProduction: totals.metalQty,
    totalUnits: totals.electricUnit,
    totalSlag: totals.finesDust,
    slagPercent,
    perTonUnit,
    dateRange: filteredData.length ? `${filteredData[0].date} - ${filteredData[filteredData.length-1].date}` : "",
    raw: {
      heavy: totals.heavy,
      commercial: totals.commercial,
      tina: totals.tina,
      looseTina: totals.looseTina,
      loose: totals.loose,
      tinaBundle: totals.tinaBundle,
      spongePellets: totals.spongePellets,
      finesDust: totals.finesDust
    },
    chemistry: {
      C: averages.finalC,
      Mn: averages.mn,
      Si: averages.si,
      P: averages.p,
      S: averages.s,
      FeM: averages.feM,
      FeT: averages.feT,
      FeO: averages.feO,
      FeMtz: averages.feMtz,
      Nmag: averages.nmag,
      "Metal Temp": averages.metalTemp
    }
  };

  useEffect(() => {
    const handleStorage = () => window.location.reload();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const previewFields = [
    "hsl","sl","date","heatOnTime","heatOffTime","heatTotalTime","kgPerMin","metalTemp",
    "patchingNo","bathTime","bathC","finalC","mn","s","p","si","cr",
    "pouringTime","in","final2","difference","ph","waterLevel","tankNo","ladleNo",
    "rpm","metalQty","electricUnit","cpc","mn2","si2","al","perliteOre",
    "heavy","commercial","tina","looseTina","loose","tinaBundle","spongePellets","finesDust","remarks"
  ];

  const fieldLabels = {
    hsl: "T H.SL. No", sl: "SL/ No", date: "Date",
    heatOnTime: "Heat On Time", heatOffTime: "Heat Off Time",
    heatTotalTime: "Heat Total Time", kgPerMin: "Kg/Minutes", metalTemp: "Metal Temp",
    patchingNo: "Patching No", bathTime: "Bath Time", bathC: "Bath C %",
    finalC: "Final C%", mn: "Mn %", s: "S %", p: "P %", si: "Si %", cr: "Cr %",
    pouringTime: "Pouring Time", in: "In", final2: "Final", difference: "Difference",
    ph: "PH", waterLevel: "Water Level", tankNo: "Tank No", ladleNo: "Ladle No",
    rpm: "RPM", metalQty: "Metal Quantity", electricUnit: "Electric Unit",
    cpc: "CPC", mn2: "Mn", si2: "Si", al: "Al", perliteOre: "Perlite Ore",
    heavy: "Heavy", commercial: "Commercial", tina: "Tina", looseTina: "Loose Tina",
    loose: "Loose", tinaBundle: "Tina Bundle",
    spongePellets: "Sponge/Pellets", finesDust: "-1MM Fines Dust", remarks: "Remarks"
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-cyan-700 text-center">
        Test & Heat(Chemical Report)-Final Preview
      </h2>

      {/* Month Selector */}
      <div className="flex justify-end mb-2">
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="border rounded px-2 py-1 text-sm"
        >
          <option value="all">All Months</option>
          {Object.keys(groupByMonth).map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-auto max-h-[600px] border rounded-lg shadow-md bg-white">
        <table className="min-w-[2000px] w-full text-sm border-collapse">
          <thead className="bg-cyan-400 text-black sticky top-0 z-20">
            <tr>
              {previewFields.map(f => (
                <th key={f} className="px-4 py-2 border text-center font-semibold break-words whitespace-normal min-w-[100px]">
                  {fieldLabels[f]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredData.map((row, i) => (
              <tr key={i} className="odd:bg-white even:bg-gray-50 hover:bg-cyan-50 transition-colors">
                {previewFields.map(f => (
                  <td key={f} className={`border px-4 py-2 text-center ${!row[f] ? "bg-red-100" : ""}`}>
                    {row[f] ?? "-"}
                  </td>
                ))}
              </tr>
            ))}

            {/* Totals Row */}
            <tr className="bg-yellow-100 font-bold">
              {previewFields.map((f, i) => (
                <td key={i} className="border px-4 py-2 text-center">
                  {totals[f] ? totals[f].toFixed(2) : ""}
                </td>
              ))}
            </tr>

            {/* Averages Row */}
            <tr className="bg-green-100 font-bold">
              {previewFields.map((f, i) => (
                <td key={i} className="border px-4 py-2 text-center">
                  {averages[f] ? averages[f].toFixed(3) : ""}
                </td>
              ))}
            </tr>

            {/* Slag % & Per Ton Unit Row */}
            <tr className="bg-blue-100 font-bold">
              {previewFields.map((f, i) => {
                if (f === "finesDust") return <td key={i} className="border px-4 py-2 text-center">{slagPercent}%</td>;
                if (f === "electricUnit") return <td key={i} className="border px-4 py-2 text-center">{perTonUnit}</td>;
                return <td key={i} className="border px-4 py-2 text-center"></td>;
              })}
            </tr>
          </tbody>
        </table>
      </div>

      


      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4 text-xs">
        {/* Production Summary */}
        <div className="border rounded-lg p-3 bg-yellow-50 hover:shadow-md transition-all">
          <h3 className="flex items-center justify-center font-bold text-yellow-800 text-lg mb-2">
            <Layers size={20} className="mr-2"/> Production Summary
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <p className="bg-yellow-100 px-2 py-1 rounded text-sm"><span className="font-bold text-base">Total Heat:</span> {summary.totalHeats}</p>
            <p className="bg-yellow-100 px-2 py-1 rounded text-sm"><span className="font-bold text-base">Total Production:</span> {summary.totalProduction.toFixed(3)} MT</p>
            <p className="bg-yellow-100 px-2 py-1 rounded text-sm"><span className="font-bold text-base">Total Unit:</span> {summary.totalUnits.toFixed(3)}</p>
            <p className="bg-yellow-100 px-2 py-1 rounded text-sm"><span className="font-bold text-base">Total Slag:</span> {summary.totalSlag.toFixed(3)} MT</p>
            <p className="bg-yellow-100 px-2 py-1 rounded text-sm"><span className="font-bold text-base">Slag %:</span> {summary.slagPercent} %</p>
            <p className="bg-yellow-100 px-2 py-1 rounded text-sm"><span className="font-bold text-base">Per Ton Unit:</span> {summary.perTonUnit}</p>
            <p className="bg-yellow-100 px-2 py-1 rounded text-sm col-span-3"><span className="font-bold text-base">Date:</span> {summary.dateRange}</p>
          </div>
        </div>

        {/* Raw Material Total */}
        <div className="border rounded-lg p-3 bg-green-50 hover:shadow-md transition-all">
          <h3 className="flex items-center justify-center font-bold text-green-800 text-lg mb-2">
            <Box size={20} className="mr-2"/> Raw Material Total
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(summary.raw).map(([k, v]) => (
              <p key={k} className="bg-green-100 px-2 py-1 rounded text-sm"><span className="font-bold text-base capitalize">{k}:</span> {v.toFixed(3)} MT</p>
            ))}
            <p className="bg-green-100 px-2 py-1 rounded text-sm font-bold col-span-3">
              Total: {Object.values(summary.raw).reduce((a,b)=>a+b,0).toFixed(3)} MT
            </p>
          </div>
        </div>

        {/* Daily Sponge Analysis */}
        {/* Daily Sponge Analysis */}
<div className="border rounded-lg p-3 bg-orange-50 hover:shadow-md transition-all">
  <h3 className="flex items-center justify-center font-bold text-orange-800 text-lg mb-2">
    <Thermometer size={20} className="mr-2"/> Daily Sponge Analysis
  </h3>
  {/* Date Row */}
  <p className="bg-orange-200 px-2 py-1 rounded text-center font-bold mb-2">
    Date: {summary.dateRange}
  </p>
  <div className="grid grid-cols-3 gap-2">
    {Object.entries(summary.chemistry).map(([k, v]) => (
      <p key={k} className="bg-orange-100 px-2 py-1 rounded text-sm">
        <span className="font-bold text-base">{k}:</span> {v.toFixed(3)} %
      </p>
    ))}
  </div>
</div>

{/* Monthly Summaries */}
<div className="mt-6 space-y-4">
  <h3 className="text-xl font-bold text-cyan-700">Monthly Summaries</h3>
  <div className="grid md:grid-cols-2 gap-4">
    {monthlySummaries.map(ms => (
      <div key={ms.month} className="border rounded-lg p-3 bg-blue-50 hover:shadow-md">
        <h4 className="font-bold text-lg text-blue-800 mb-2">📅 {ms.month}</h4>
        <p><strong>Total Heats:</strong> {ms.totalHeats}</p>
        <p><strong>Total Production:</strong> {ms.totalProduction.toFixed(2)} MT</p>
        <p><strong>Total Units:</strong> {ms.totalUnits.toFixed(2)}</p>
        <p><strong>Slag %:</strong> {ms.slagPercent}%</p>
        <p><strong>Per Ton Unit:</strong> {ms.perTonUnit}</p>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {Object.entries(ms.chemistry).map(([k,v]) => (
            <p key={k} className="bg-blue-100 px-2 py-1 rounded text-sm">
              <span className="font-bold">{k}:</span> {v.toFixed(2)}
            </p>
          ))}
        </div>
      </div>
    ))}
  </div>
</div>


      </div>
    </div>
  );
}
