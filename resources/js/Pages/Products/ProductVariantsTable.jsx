import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function ProductVariantsTable({ variants }) {
  const [open, setOpen] = useState(true);

  if (!variants || variants.length === 0) return null;

  const grouped = variants.reduce((acc, variant) => {
    variant.values.forEach(({ attribute, value }) => {
      if (!acc[attribute]) acc[attribute] = [];
      acc[attribute].push({ id: variant.id, value, price: variant.price });
    });
    return acc;
  }, {});

  const groups = Object.entries(grouped);
  if (groups.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
      {/* Header — clickeable */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left bg-gradient-to-r from-[#02478f] via-[#1a6bbf] to-[#02478f] text-white py-6 px-8 relative overflow-hidden flex items-center justify-between cursor-pointer"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#9ab7ca]/10 via-transparent to-[#9ab7ca]/10" />
        <div className="relative z-10">
          <h3 className="text-2xl font-black uppercase tracking-wide">
            VARIANTES DISPONIBLES
          </h3>
          <div className="mt-2 w-20 h-1 bg-gradient-to-r from-[#9ab7ca] to-white rounded-full" />
        </div>
        <ChevronDown
          className="relative z-10 flex-shrink-0 transition-transform duration-300"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
          size={24}
        />
      </button>

      {/* Collapsible content */}
      <div
        className="transition-all duration-300 overflow-hidden"
        style={{ maxHeight: open ? "9999px" : "0px" }}
      >
        <div className="divide-y divide-gray-200">
          {groups.map(([attribute, items], gi) => (
            <div
              key={attribute}
              className={`py-5 px-8 transition-all duration-300 hover:bg-[#f0f6ff] group ${
                gi % 2 === 0 ? "bg-white" : "bg-gray-50/50"
              }`}
            >
              <p className="font-bold text-gray-900 text-sm uppercase tracking-wide group-hover:text-[#02478f] transition-colors duration-300 mb-3">
                {attribute}
              </p>

              <div className="grid grid-cols-3 gap-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col items-center gap-0.5 px-5 py-2.5 rounded-lg border border-gray-200 bg-white hover:border-[#02478f] hover:bg-[#eff6ff] transition-all duration-200 cursor-default"
                  >
                    <span className="text-base font-semibold text-gray-800 whitespace-nowrap">
                      {item.value}
                    </span>
                    {item.price != null && (
                      <span className="text-xs text-gray-400 font-medium">
                        Bs {Number(item.price).toLocaleString()}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom decoration */}
        <div className="h-2 bg-gradient-to-r from-[#02478f] via-[#9ab7ca] to-[#02478f]" />
      </div>
    </div>
  );
}
