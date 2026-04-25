import React, { useState, useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./App.css";

/* ============================================================
   REUSABLE UI COMPONENTS
   ============================================================ */

const Input = ({ label, ...props }) => (
  <div className="form-group">
    {label && <label className="form-label">{label}</label>}
    <input className="input-field" {...props} />
  </div>
);

const TextArea = ({ label, ...props }) => (
  <div className="form-group">
    {label && <label className="form-label">{label}</label>}
    <textarea className="input-field" {...props} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div className="form-group">
    {label && <label className="form-label">{label}</label>}
    <select className="input-field" {...props}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

const Card = ({ title, children, action }) => (
  <div className="card">
    {(title || action) && (
      <div className="card-header">
        {title && <h2 className="card-title">{title}</h2>}
        {action}
      </div>
    )}
    {children}
  </div>
);

/* ============================================================
   ICONS
   ============================================================ */

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
  </svg>
);

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const RefreshIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
  </svg>
);

const UploadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);


/* ============================================================
   APP
   ============================================================ */

export default function App() {
  const [items, setItems] = useState([{ desc: "", qty: 1, rate: 0 }]);
  const [client, setClient] = useState("");
  const [from, setFrom] = useState("");
  const [invoiceNo, setInvoiceNo] = useState(
    "INV-" + Math.floor(Math.random() * 10000)
  );
  const [currency, setCurrency] = useState("$");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");
  const [logo, setLogo] = useState(null);

  const fileInputRef = useRef(null);

  /* ---- Handlers ---- */

  const addItem = () => {
    setItems([...items, { desc: "", qty: 1, rate: 0 }]);
  };

  const updateItem = (i, field, value) => {
    const updated = [...items];
    updated[i][field] = field === "desc" ? value : Number(value);
    setItems(updated);
  };

  const removeItem = (i) => {
    if (items.length === 1) return;
    setItems(items.filter((_, index) => index !== i));
  };

  const clearInvoice = () => {
    setItems([{ desc: "", qty: 1, rate: 0 }]);
    setClient("");
    setFrom("");
    setInvoiceNo("INV-" + Math.floor(Math.random() * 10000));
    setDate(new Date().toISOString().split("T")[0]);
    setDueDate("");
    setPaymentTerms("");
    setPoNumber("");
    setNotes("");
    setTerms("");
    setLogo(null);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogo(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const total = items.reduce((sum, item) => sum + item.qty * item.rate, 0);

  const downloadPDF = () => {
    const input = document.getElementById("invoice-preview-element");
    html2canvas(input, { scale: 2, useCORS: true }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${invoiceNo}.pdf`);
    });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const fmt = (n) =>
    n.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });


  /* ---- Render ---- */

  return (
    <div className="app-wrapper">
      <header className="header">
        <h1>Invoice Generator</h1>
        <p>Create clean, professional invoices in seconds</p>
      </header>

      <div className="layout-grid">
        {/* ============================
            LEFT — FORM
            ============================ */}
        <div className="form-column">
          <Card
            title="Invoice Details"
            action={
              <button className="btn btn-secondary" onClick={clearInvoice}>
                <RefreshIcon /> Reset
              </button>
            }
          >
            {/* Logo Upload */}
            <div className="form-group">
              <label className="form-label">Logo</label>
              <div className="logo-upload-area">
                {logo ? (
                  <img src={logo} alt="Logo" className="logo-preview" />
                ) : (
                  <div className="logo-placeholder">No logo</div>
                )}
                <div className="logo-upload-controls">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="file-input-hidden"
                    onChange={handleLogoUpload}
                  />
                  <button
                    type="button"
                    className="logo-upload-btn"
                    onClick={() => fileInputRef.current.click()}
                  >
                    <UploadIcon /> {logo ? "Change" : "Upload"}
                  </button>
                  {logo && (
                    <button
                      type="button"
                      className="logo-upload-btn"
                      onClick={() => setLogo(null)}
                      style={{ color: '#ef4444' }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Business & Client */}
            <div className="form-grid">
              <Input
                label="From"
                placeholder="Your business name"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <Input
                label="Bill To"
                placeholder="Client name"
                value={client}
                onChange={(e) => setClient(e.target.value)}
              />
            </div>

            {/* Invoice meta */}
            <div className="form-grid-3">
              <Input
                label="Invoice No."
                placeholder="INV-0001"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
              />
              <Input
                label="Issue Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <Input
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="form-grid-3">
              <Select
                label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                options={[
                  { value: "$", label: "USD ($)" },
                  { value: "₹", label: "INR (₹)" },
                  { value: "€", label: "EUR (€)" },
                  { value: "£", label: "GBP (£)" },
                ]}
              />
              <Input
                label="Payment Terms"
                placeholder="e.g. Net 30"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
              />
              <Input
                label="PO Number"
                placeholder="Optional"
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
              />
            </div>

            {/* Line Items */}
            <div className="items-section">
              <h3 className="section-title">Line Items</h3>

              <div className="items-header">
                <span>Description</span>
                <span>Qty</span>
                <span>Rate</span>
                <span></span>
              </div>

              <div className="items-container">
                {items.map((item, i) => (
                  <div key={i} className="item-row">
                    <Input
                      placeholder="Service or product"
                      value={item.desc}
                      onChange={(e) => updateItem(i, "desc", e.target.value)}
                    />
                    <Input
                      type="number"
                      min="1"
                      placeholder="1"
                      value={item.qty}
                      onChange={(e) => updateItem(i, "qty", e.target.value)}
                    />
                    <Input
                      type="number"
                      min="0"
                      placeholder="0.00"
                      value={item.rate}
                      onChange={(e) => updateItem(i, "rate", e.target.value)}
                    />
                    <button
                      className="btn btn-ghost"
                      onClick={() => removeItem(i)}
                      title="Remove item"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                ))}
              </div>

              <button className="btn btn-secondary btn-block" onClick={addItem}>
                <PlusIcon /> Add Line Item
              </button>
            </div>

            {/* Notes & Terms */}
            <div className="form-grid">
              <TextArea
                label="Notes"
                placeholder="Payment instructions, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
              <TextArea
                label="Terms & Conditions"
                placeholder="Late fees, return policy, etc."
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                rows={3}
              />
            </div>

            {/* Footer */}
            <div className="form-footer">
              <div className="form-total">
                Total: <span className="currency-symbol">{currency}</span>
                {fmt(total)}
              </div>
              <button className="btn btn-primary" onClick={downloadPDF}>
                <DownloadIcon /> Download PDF
              </button>
            </div>
          </Card>
        </div>

        {/* ============================
            RIGHT — LIVE PREVIEW
            ============================ */}
        <div className="preview-column">
          <div className="invoice-preview-wrapper" id="invoice-preview-element">
            {/* Header */}
            <div className="preview-header">
              <div className="preview-brand">
                {logo && (
                  <img src={logo} alt="Business logo" className="preview-logo" />
                )}
                <h1 className="preview-title">Invoice</h1>
                <div className="preview-detail-group">
                  <div className="preview-detail-label">Invoice Number</div>
                  <div className="preview-detail-value">{invoiceNo}</div>
                </div>
                <div className="preview-detail-group">
                  <div className="preview-detail-label">Date Issued</div>
                  <div className="preview-detail-value">{formatDate(date)}</div>
                </div>
                {dueDate && (
                  <div className="preview-detail-group">
                    <div className="preview-detail-label">Due Date</div>
                    <div className="preview-detail-value">{formatDate(dueDate)}</div>
                  </div>
                )}
                {paymentTerms && (
                  <div className="preview-detail-group">
                    <div className="preview-detail-label">Payment Terms</div>
                    <div className="preview-detail-value">{paymentTerms}</div>
                  </div>
                )}
                {poNumber && (
                  <div className="preview-detail-group">
                    <div className="preview-detail-label">PO Number</div>
                    <div className="preview-detail-value">{poNumber}</div>
                  </div>
                )}
              </div>

              <div className="preview-info">
                <div className="preview-detail-group">
                  <div className="preview-detail-label">From</div>
                  <div className="preview-detail-value">
                    {from || "Your Business Name"}
                  </div>
                </div>
                <div className="preview-detail-group">
                  <div className="preview-detail-label">Billed To</div>
                  <div className="preview-detail-value">
                    {client || "Client Name"}
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <table className="invoice-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th className="col-right">Qty</th>
                  <th className="col-right">Rate</th>
                  <th className="col-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={i}>
                    <td className="desc-col">
                      {item.desc || (
                        <span className="empty-desc">No description</span>
                      )}
                    </td>
                    <td className="col-right">{item.qty}</td>
                    <td className="col-right">{currency}{fmt(item.rate)}</td>
                    <td className="col-right amount-col">
                      {currency}{fmt(item.qty * item.rate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="totals-section">
              <div className="totals-table">
                <div className="totals-row">
                  <span>Subtotal</span>
                  <span>{currency}{fmt(total)}</span>
                </div>
                <div className="totals-row">
                  <span>Tax (0%)</span>
                  <span>{currency}0.00</span>
                </div>
                <div className="totals-divider" />
                <div className="totals-grand">
                  <span className="label">Total Due</span>
                  <span className="amount">{currency}{fmt(total)}</span>
                </div>
              </div>
            </div>

            {/* Notes & Terms */}
            {(notes || terms) && (
              <div className="preview-notes-section">
                {notes && (
                  <div className="preview-notes-block">
                    <div className="preview-notes-title">Notes</div>
                    <div className="preview-notes-text">{notes}</div>
                  </div>
                )}
                {terms && (
                  <div className="preview-notes-block">
                    <div className="preview-notes-title">Terms & Conditions</div>
                    <div className="preview-notes-text">{terms}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}