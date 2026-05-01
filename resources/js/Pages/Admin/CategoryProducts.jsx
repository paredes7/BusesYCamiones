import { useState } from "react";
import { Head, router, Link } from "@inertiajs/react";
import ProductFormModal from "@/Components/admin/Categorias/ProductFormModal";
import ProductVariantsModal from "@/Components/admin/Categorias/ProductVariantsModal";
import { Pencil, Trash2, Layers, Star, Image, ArrowLeft, Plus, PackageOpen } from "lucide-react";

export default function CategoryProducts({ category, products }) {
  const [productList, setProductList] = useState(products.data);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [fullscreenMessage, setFullscreenMessage] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [variantModalOpen, setVariantModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);

  const handleOpenVariantsModal = (product) => {
    setCurrentProduct(product);
    setVariantModalOpen(true);
  };

  const handleSaveProduct = (savedProduct, isEdit) => {
    if (isEdit) {
      setProductList(prev => prev.map(p => p.id === savedProduct.id ? savedProduct : p));
      setFullscreenMessage("Producto actualizado correctamente.");
    } else {
      setProductList(prev => [savedProduct, ...prev]);
      setFullscreenMessage("Producto agregado correctamente.");
    }
    setModalOpen(false);
    setTimeout(() => setFullscreenMessage(null), 2000);
  };

  const handleDeleteProduct = async (productId) => {
    if (!confirm("¿Eliminar producto?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/admin/products/${productId}`, {
        method: "DELETE",
        headers: { "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content },
      });
      const json = await res.json();
      if (json.status === "success") {
        setProductList(prev => prev.filter(p => p.id !== productId));
        setFullscreenMessage("Producto eliminado correctamente.");
        setTimeout(() => setFullscreenMessage(null), 2000);
      } else {
        alert("Error al eliminar producto");
      }
    } catch (err) {
      console.error(err);
      alert("Error en la solicitud");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8 relative">
      <Head title={`Productos · ${category.name}`} />

      {/* Spinner eliminando */}
      {deleting && (
        <div className="fixed inset-0 bg-white/90 flex flex-col justify-center items-center z-50">
          <div className="w-14 h-14 border-4 border-t-[#02478f] border-gray-200 rounded-full animate-spin mb-4" />
          <p className="text-lg font-semibold text-gray-700">Eliminando producto...</p>
        </div>
      )}

      {/* Mensaje éxito */}
      {fullscreenMessage && !deleting && (
        <div className="fixed inset-0 bg-white/95 flex justify-center items-center z-50">
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-xl font-bold text-gray-800">{fullscreenMessage}</p>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => router.visit("/admin/dashboard")}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl shadow-sm hover:bg-gray-50 transition font-medium text-sm"
        >
          <ArrowLeft size={16} />
          Volver
        </button>

        <button
          onClick={() => { setEditingProduct(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl shadow-sm hover:opacity-90 transition font-semibold text-sm"
          style={{ background: "linear-gradient(135deg, #02478f 0%, #1a6bbf 100%)" }}
        >
          <Plus size={16} />
          Agregar producto
        </button>
      </div>

      {/* Header */}
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">
          {category.name}
        </h2>
        {category.description && (
          <p className="text-gray-500 mt-1 text-sm max-w-xl mx-auto">{category.description}</p>
        )}
        <div className="mt-3 flex justify-center">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#02478f] border border-blue-100">
            {productList.length} producto{productList.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Grid de productos */}
      {productList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400">
          <PackageOpen size={48} className="mb-4 opacity-40" />
          <p className="text-lg font-medium">No hay productos en esta categoría</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {productList.map(product => {
            const imgUrl = product.multimedia?.[0]?.url || null;
            const hasVariants = product.variants?.length > 0;

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200"
              >
                {/* Imagen */}
                <div className="relative w-full h-52 bg-gray-100 overflow-hidden">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                      <Image size={36} />
                      <span className="text-xs mt-2">Sin imagen</span>
                    </div>
                  )}


                  {/* Disponible indicator */}
                  <div className={`absolute top-3 left-3 w-2.5 h-2.5 rounded-full ${product.available ? "bg-green-400" : "bg-gray-400"}`} title={product.available ? "Disponible" : "No disponible"} />
                </div>

                {/* Info */}
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-gray-900 text-base leading-tight mb-1">
                    {product.name}
                  </h3>
                  <p className="text-gray-400 text-xs line-clamp-2 mb-3">
                    {product.description || "Sin descripción"}
                  </p>

                  {/* Precios */}
                  {product.precio_actual && (
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-lg font-black text-[#02478f]">
                        Bs {Number(product.precio_actual).toLocaleString()}
                      </span>
                      {product.precio_anterior && (
                        <span className="text-xs text-gray-400 line-through">
                          Bs {Number(product.precio_anterior).toLocaleString()}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Separador */}
                  <div className="border-t border-gray-100 mt-auto pt-3">
                    {/* Acciones principales */}
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <button
                        onClick={() => { setEditingProduct(product); setModalOpen(true); }}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition"
                      >
                        <Pencil size={13} />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition"
                      >
                        <Trash2 size={13} />
                        Eliminar
                      </button>
                    </div>

                    {/* Acciones secundarias */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleOpenVariantsModal(product)}
                        className="flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition"
                      >
                        <Layers size={12} />
                        Variantes
                      </button>
                      <Link
                        href={`/admin/productos/${product.id}/caracteristicas`}
                        className="flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
                      >
                        <Star size={12} />
                        Caract.
                      </Link>
                      <Link
                        href={`/admin/productos/${product.id}/multimedia`}
                        className="flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 transition"
                      >
                        <Image size={12} />
                        Media
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Paginación */}
      <div className="mt-10 flex flex-wrap gap-2 justify-center">
        {products.links.map((link, index) => (
          <button
            key={index}
            disabled={!link.url}
            onClick={() => {
              if (!link.url) return;
              const url = new URL(link.url);
              const page = url.searchParams.get("page");
              router.visit(route("admin.categories.products", { category: category.id, page }));
            }}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
              link.active
                ? "text-white shadow"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
            style={link.active ? { background: "linear-gradient(135deg, #02478f 0%, #1a6bbf 100%)" } : {}}
            dangerouslySetInnerHTML={{ __html: link.label }}
          />
        ))}
      </div>

      {modalOpen && (
        <ProductFormModal
          categoryId={category.id}
          product={editingProduct}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveProduct}
        />
      )}

      {variantModalOpen && currentProduct && (
        <ProductVariantsModal
          product={currentProduct}
          onClose={() => setVariantModalOpen(false)}
        />
      )}
    </section>
  );
}
