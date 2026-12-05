import React, { useEffect, useState } from "react";
import API from "../../api/api";

const emptyForm = { title: "", description: "", price: "", featured: false };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null); // NEW
  const [currentImage, setCurrentImage] = useState(""); // NEW: preview of existing image

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await API.get("/products");
      setProducts(res.data.products || res.data);
    } catch (e) {
      console.error(e);
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
    setCurrentImage("");
  }

  // NEW: fill the form with the product being edited
  function startEdit(p) {
    setEditingId(p._id);
    setForm({
      title: p.title || "",
      description: p.description || "",
      price: p.price ?? "",
      featured: !!p.featured,
    });
    setImageFile(null);
    setCurrentImage(p.image || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // CHANGED: handles both create and update
  async function submit(e) {
    e.preventDefault();

    if (!form.title || !form.description || !form.price) {
      alert("Please fill all fields.");
      return;
    }
    // image is required only when creating
    if (!editingId && !imageFile) {
      alert("Please select an image.");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (imageFile) formData.append("image", imageFile);

    try {
      setLoading(true);

      if (editingId) {
        const res = await API.put(`/admin/product/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        // backend returns the updated product directly
        setProducts(products.map((p) => (p._id === editingId ? res.data : p)));
        alert("✅ Product updated successfully");
      } else {
        const res = await API.post("/admin/product", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setProducts([res.data.product, ...products]);
        alert("✅ Product created successfully");
      }

      resetForm();
    } catch (e) {
      console.error(e);
      alert(editingId ? "❌ Update failed" : "❌ Create failed");
    } finally {
      setLoading(false);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this product?")) return;
    try {
      await API.delete(`/admin/product/${id}`);
      setProducts(products.filter((p) => p._id !== id));
      if (editingId === id) resetForm();
    } catch (e) {
      console.error(e);
      alert("Delete failed");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 to-black text-white p-4 sm:p-6 lg:p-10">
      <h2 className="text-3xl sm:text-4xl font-extrabold text-center sm:text-left text-orange-500 mb-6">
        Manage Products
      </h2>

      {/* Create / Edit Form */}
      <form
        onSubmit={submit}
        className="bg-gray-900 border border-gray-800 p-5 sm:p-6 rounded-2xl shadow-md mb-10 max-w-3xl mx-auto"
      >
        <h3 className="text-xl font-semibold mb-4 text-center sm:text-left text-orange-400">
          {editingId ? "Edit Product" : "Add New Product"}
        </h3>

        <div className="grid gap-4">
          <input
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border border-gray-700 rounded-lg px-4 py-2 bg-gray-800 text-white focus:border-orange-500 outline-none"
          />

          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-gray-700 rounded-lg px-4 py-2 bg-gray-800 text-white focus:border-orange-500 outline-none min-h-[100px]"
          />

          <input
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full border border-gray-700 rounded-lg px-4 py-2 bg-gray-800 text-white focus:border-orange-500 outline-none"
          />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="w-full sm:w-auto">
              <label className="text-sm text-gray-400 block mb-1">
                {editingId ? "Replace Image (optional)" : "Upload Image"}
              </label>

              {/* NEW: show current image while editing */}
              {editingId && currentImage && !imageFile && (
                <img
                  src={currentImage}
                  alt="Current"
                  className="h-20 w-20 object-cover rounded-lg mb-2 border border-gray-700"
                />
              )}

              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="w-full text-gray-200"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
              />
              Mark as Featured
            </label>
          </div>

          <div className="flex gap-3 mt-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-600 hover:bg-orange-500 disabled:bg-gray-600 text-white font-semibold py-2 rounded-lg transition-all"
            >
              {loading
                ? "Saving..."
                : editingId
                ? "Update Product"
                : "Create Product"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-5 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg transition-all"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <div
            key={p._id}
            className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-lg hover:border-orange-500 transition-all duration-300 flex flex-col"
          >
            <img
              src={p.image}
              alt={p.title}
              className="h-52 w-full object-cover"
            />
            <div className="p-4 flex flex-col flex-grow">
              <h3 className="text-lg font-bold text-orange-400">{p.title}</h3>
              <p className="text-sm text-gray-400 mt-1 line-clamp-3">
                {p.description}
              </p>
              <p className="mt-2 text-lg font-semibold text-white">
                ₹{p.price}
              </p>

              <div className="flex justify-end gap-2 mt-auto pt-4">
                {/* NEW: Edit button */}
                <button
                  onClick={() => startEdit(p)}
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-lg text-sm font-semibold transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => remove(p._id)}
                  className="bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded-lg text-sm font-semibold transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <p className="text-gray-400 text-center mt-10">
          No products found. Add some to get started!
        </p>
      )}
    </div>
  );
}
