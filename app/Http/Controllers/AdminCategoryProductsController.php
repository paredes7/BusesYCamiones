<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use App\Models\ProductMultimedia;
use Inertia\Inertia;
use Cloudinary\Api\Upload\UploadApi;
use Illuminate\Http\Request;
 
class AdminCategoryProductsController extends Controller
{
    // Mostrar productos de una categoría
    public function index($categoryId)
    {
        $category = Category::select('id', 'name', 'description')->findOrFail($categoryId);

        $products = Product::where('category_id', $categoryId)
            ->with(['multimedia', 'variants.values.attribute'])
            ->select('id', 'name', 'description','longDescription','precio_anterior','precio_actual', 'available')
            ->paginate(6)
            ->onEachSide(1);

        return Inertia::render('Admin/CategoryProducts', [
            'category' => $category,
            'products' => $products
        ]);
    }

    // Crear producto con multimedia
    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'longDescription' => 'nullable|string',
            'precio_anterior' => 'nullable|numeric|min:0',
            'precio_actual' => 'nullable|numeric|min:0',
            'files' => 'nullable|array|max:10',
            'files.*' => 'file|max:51200|mimes:jpeg,jpg,png,gif,webp,mp4,mov,avi',
            'documento' => 'nullable|file|max:20480|mimes:pdf,doc,docx,xlsx',
        ]);

        $product = Product::create([
            'category_id' => $request->category_id,
            'name' => $request->name,
            'description' => $request->description,
            'longDescription' => $request->longDescription,
            'precio_anterior' => $request->precio_anterior ?: null,
            'precio_actual' => $request->precio_actual ?: null,
            'available' => 1,
        ]);

        $this->handleMultimediaUpload($request, $product);
        $this->handleDocumentoUpload($request, $product);

        return response()->json([
            'status' => 'success',
            'product' => $product->load('multimedia')
        ]);
    }

    // Actualizar producto y multimedia
    public function update(Request $request, Product $product)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'longDescription' => 'nullable|string',
            'precio_anterior' => 'nullable|numeric|min:0',
            'precio_actual' => 'nullable|numeric|min:0',
            'files' => 'nullable|array|max:10',
            'files.*' => 'file|max:51200|mimes:jpeg,jpg,png,gif,webp,mp4,mov,avi',
            'documento' => 'nullable|file|max:20480|mimes:pdf,doc,docx,xlsx',
            'remove_documento' => 'nullable|boolean',
            'removed_media_ids' => 'nullable|array',
            'removed_media_ids.*' => 'exists:product_multimedia,id',
        ]);

        // Actualizar datos del producto
        $product->update([
            'name' => $request->name,
            'description' => $request->description,
            'longDescription' => $request->longDescription,
            'precio_anterior' => $request->precio_anterior ?: null,
            'precio_actual' => $request->precio_actual ?: null,
        ]);

        // Eliminar multimedia removida
        if ($request->filled('removed_media_ids')) {
            ProductMultimedia::whereIn('id', $request->removed_media_ids)->delete();
        }

        // Subir archivos nuevos
        $this->handleMultimediaUpload($request, $product);

        // Eliminar documento si se pidió
        if ($request->boolean('remove_documento')) {
            $product->multimedia()->where('multimedia_type_id', 7)->delete();
        }

        $this->handleDocumentoUpload($request, $product);

        return response()->json([
            'status' => 'success',
            'product' => $product->load('multimedia')
        ]);
    }

    // Eliminar producto completo
    public function destroy(Product $product)
    {
        $product->multimedia()->delete();

        foreach ($product->variants as $variant) {
            $variant->values()->detach();
            $variant->delete();
        }

        $product->delete();

        return response()->json(['status' => 'success']);
    }

    // Eliminar multimedia individual
    public function destroyMultimedia($productId, $mediaId)
    {
        $media = ProductMultimedia::findOrFail($mediaId);
        $media->delete();

        return response()->json(['status' => 'success']);
    }

    private function handleDocumentoUpload(Request $request, Product $product)
    {
        if (!$request->hasFile('documento')) return;

        $uploadApi = new UploadApi();
        $file = $request->file('documento');

        $upload = $uploadApi->upload($file->getRealPath(), [
            'folder' => "products/{$product->id}",
            'resource_type' => 'raw',
            'use_filename' => true,
            'unique_filename' => false,
        ]);

        // Reemplazar documento anterior si existe
        $product->multimedia()->where('multimedia_type_id', 7)->delete();

        ProductMultimedia::create([
            'product_id' => $product->id,
            'url' => $upload['secure_url'],
            'type' => 'document',
            'multimedia_type_id' => 7,
            'sort_order' => 0,
            'title' => $file->getClientOriginalName(),
        ]);
    }

    private function handleMultimediaUpload(Request $request, Product $product)
{
    if ($request->hasFile('files')) {
        $uploadApi = new UploadApi();

        foreach ($request->file('files') as $file) {
            $resourceType = str_starts_with($file->getMimeType(), 'video') ? 'video' : 'image';

            $upload = $uploadApi->upload($file->getRealPath(), [
                'folder' => "products/{$product->id}",
                'resource_type' => $resourceType
            ]);

            // Las imágenes subidas desde el formulario de producto son tipo "General" (multimedia_type_id = 1)
            ProductMultimedia::create([
                'product_id' => $product->id,
                'url' => $upload['secure_url'],
                'type' => $resourceType,
                'multimedia_type_id' => 1, // General
                'sort_order' => 0,
            ]);
        }
    }
}
}
