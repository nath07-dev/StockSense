import { useEffect, useState } from "react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  recordSale,
} from "../services/api";

const CATEGORIES = ["Furniture", "Office Supplies", "Technology", "Other"];

const EMPTY_FORM = {
  name: "",
  category: "Office Supplies",
  sub_category: "",
  stock_quantity: "",
  reorder_level: 10,
  price: "",
  avg_discount: 0,
};

function stockBadge(qty, reorder) {
  qty = Number(qty); reorder = Number(reorder) || 10;
  if (qty === 0) return <span className="badge badge--red">Out of Stock</span>;
  if (qty <= reorder) return <span className="badge badge--orange">Low Stock</span>;
  if (qty > reorder * 3) return <span className="badge badge--yellow">Overstock</span>;
  return <span className="badge badge--green">Normal</span>;
}

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saleModal, setSaleModal] = useState(null);
  const [saleQty, setSaleQty] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    getProducts().then(setProducts).catch(console.error).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); };
  const openEdit = (p) => {
    setForm({ ...p });
    setEditId(p.id);
    setShowForm(true);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!form.name || !form.stock_quantity) {
      setError("Name and stock quantity are required.");
      return;
    }
    setSaving(true); setError("");
    try {
      if (editId) {
        await updateProduct(editId, { ...form, stock_quantity: Number(form.stock_quantity), price: Number(form.price), avg_discount: Number(form.avg_discount), reorder_level: Number(form.reorder_level) });
      } else {
        await createProduct({ ...form, stock_quantity: Number(form.stock_quantity), price: Number(form.price), avg_discount: Number(form.avg_discount), reorder_level: Number(form.reorder_level) });
      }
      setShowForm(false);
      load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    await deleteProduct(id);
    load();
  };

  const handleRecordSale = async () => {
    if (!saleQty || saleQty < 1) return;
    await recordSale({
      product_id: saleModal.id,
      product_name: saleModal.name,
      category: saleModal.category,
      quantity_sold: Number(saleQty),
    });
    setSaleModal(null);
    load();
  };

  if (loading) return <div className="page-loading">Loading inventory...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p>Manage your products and stock levels</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
      </div>

      {products.length === 0 ? (
        <div className="card empty-card">
          <p>No products yet. Add your first product to get started.</p>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
        </div>
      ) : (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="product-name">{p.name}</div>
                    <div className="product-sub">{p.sub_category}</div>
                  </td>
                  <td><span className="badge">{p.category}</span></td>
                  <td>{p.stock_quantity}</td>
                  <td>₱{Number(p.price).toFixed(2)}</td>
                  <td>{stockBadge(p.stock_quantity, p.reorder_level)}</td>
                  <td className="action-cell">
                    <button className="btn btn-sm btn-outline" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn btn-sm btn-success" onClick={() => { setSaleModal(p); setSaleQty(1); }}>+ Sale</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editId ? "Edit Product" : "Add Product"}</h2>
            <div className="form-group">
              <label>Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Ballpen Black" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Sub-Category</label>
                <input name="sub_category" value={form.sub_category} onChange={handleChange} placeholder="e.g. Writing Tools" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Stock Quantity *</label>
                <input name="stock_quantity" type="number" value={form.stock_quantity} onChange={handleChange} min="0" />
              </div>
              <div className="form-group">
                <label>Reorder Level</label>
                <input name="reorder_level" type="number" value={form.reorder_level} onChange={handleChange} min="0" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price (₱)</label>
                <input name="price" type="number" value={form.price} onChange={handleChange} min="0" step="0.01" />
              </div>
              <div className="form-group">
                <label>Avg Discount (0–1)</label>
                <input name="avg_discount" type="number" value={form.avg_discount} onChange={handleChange} min="0" max="1" step="0.01" />
              </div>
            </div>
            {error && <p className="form-error">{error}</p>}
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sale Modal */}
      {saleModal && (
        <div className="modal-overlay" onClick={() => setSaleModal(null)}>
          <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
            <h2>Record Sale</h2>
            <p className="modal-sub">Product: <strong>{saleModal.name}</strong></p>
            <p className="modal-sub">Current Stock: <strong>{saleModal.stock_quantity}</strong></p>
            <div className="form-group">
              <label>Quantity Sold</label>
              <input type="number" value={saleQty} onChange={(e) => setSaleQty(e.target.value)} min="1" max={saleModal.stock_quantity} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setSaleModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleRecordSale}>Confirm Sale</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
