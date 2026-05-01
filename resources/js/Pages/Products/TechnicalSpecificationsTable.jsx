export default function TechnicalSpecificationsTable({ caracteristicas }) {
  if (!caracteristicas || caracteristicas.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-[#02478f] via-[#1a6bbf] to-[#02478f] text-white py-6 px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#9ab7ca]/10 via-transparent to-[#9ab7ca]/10"></div>
        <h3 className="text-2xl font-black uppercase tracking-wide relative z-10">
          CARACTERÍSTICAS TÉCNICAS
        </h3>
        <div className="mt-2 w-20 h-1 bg-gradient-to-r from-[#9ab7ca] to-white rounded-full relative z-10"></div>
      </div>

      {/* Table content */}
      <div className="divide-y divide-gray-200">
        {caracteristicas.map((item, idx) => (
          <div
            key={idx}
            className={`grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 px-8 transition-all duration-300 hover:bg-[#f0f6ff] group ${
              idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
            }`}
          >
            <div className="font-bold text-gray-900 text-sm sm:text-base uppercase tracking-wide group-hover:text-[#02478f] transition-colors duration-300">
              {item.nombre}
            </div>
            <div className="text-gray-700 text-sm sm:text-base sm:text-right font-medium">
              {item.valor}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom decoration */}
      <div className="h-2 bg-gradient-to-r from-[#02478f] via-[#9ab7ca] to-[#02478f]"></div>
    </div>
  );
}
