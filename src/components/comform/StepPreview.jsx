import React from "react";

// Fields & labels from FinalPreview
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
  loose: "Loose", tinaBundle: "Tina Bundle", spongePellets: "Sponge/Pellets",
  finesDust: "-1MM Fines Dust", remarks: "Remarks"
};

export default function StepPreview({ formData }) {
  const maxRows = Math.max(
    formData.basicInfo?.length || 0,
    formData.bathChemistry?.length || 0,
    formData.pouringFinal?.length || 0,
    formData.metalElectric?.length || 0,
    formData.consumables?.length || 0
  );

  const combinedRows = Array.from({ length: maxRows }, (_, i) => ({
    ...(formData.basicInfo?.[i] || {}),
    ...(formData.bathChemistry?.[i] || {}),
    ...(formData.pouringFinal?.[i] || {}),
    ...(formData.metalElectric?.[i] || {}),
    ...(formData.consumables?.[i] || {}),
  }));

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4 text-gray-800">
        Step Preview
      </h1>

      {combinedRows.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border shadow">
          <table className="min-w-full bg-white border border-gray-200 text-sm">
            <thead className="bg-indigo-50">
              <tr>
                {previewFields.map((field) => (
                  <th
                    key={field}
                    className="px-4 py-2 border border-gray-200 text-left font-semibold text-gray-700"
                  >
                    {fieldLabels[field]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {combinedRows.map((row, i) => (
                <tr
                  key={i}
                  className="hover:bg-indigo-50 transition-colors duration-150"
                >
                  {previewFields.map((field, j) => (
                    <td
                      key={j}
                      className="px-4 py-2 border border-gray-200 text-gray-600"
                    >
                      {row[field] ?? "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-500">No data entered yet.</p>
      )}
    </div>
  );
}
