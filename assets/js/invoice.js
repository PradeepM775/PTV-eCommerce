/**
 * Client invoice HTML builder + print/download
 */
const Invoice = {
    money(n) {
        const v = Number(n) || 0;
        return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },

    lines(o) {
        const names = String(o.product_names || o.products || "").split(",").map(s => s.trim()).filter(Boolean);
        const qtys = String(o.quantity || "").split(",").map(s => s.trim());
        const skus = String(o.products || "").split(",").map(s => s.trim());
        if (!names.length) names.push("Order items");
        const sub = Number(o.subtotal) || Number(o.total) || 0;
        const totalQty = qtys.reduce((a, q) => a + (Number(q) || 1), 0) || names.length;
        const unit = totalQty ? sub / totalQty : sub;
        return names.map((name, i) => {
            const q = Number(qtys[i]) || 1;
            return { name, sku: skus[i] || "—", qty: q, unit, total: unit * q };
        });
    },

    esc(s) {
        return String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    },

    dateStr(d) {
        if (!d) return "—";
        const dt = new Date(d);
        return isNaN(dt.getTime()) ? "—" : dt.toLocaleString("en-IN");
    },

    buildHTML(o) {
        const brand = (typeof CONFIG !== "undefined" && CONFIG.APP_NAME) ? CONFIG.APP_NAME : "PRADEX";
        const logo = "assets/images/pradex-logo.png";
        const invNo = "INV-" + (o.order_id || "");
        const payMethod = String(o.payment_method || "—").toUpperCase() === "COD"
            ? "Cash on Delivery" : (o.payment_method || "Online Payment");
        const payStatus = o.payment_status || "Pending";
        const payColor = /paid|success|completed/i.test(payStatus) ? "#169b68" : "#e6a400";
        const items = this.lines(o);
        const subtotal = Number(o.subtotal) || items.reduce((a, it) => a + it.total, 0);
        const shipping = Number(o.shipping) || 0;
        const discount = Number(o.discount) || 0;
        const total = Number(o.total) || (subtotal + shipping - discount);
        const addr = String(o.address || "").trim();
        const safeAddr = (!addr || /drive\.google|thumbnail\?id=|https?:\/\//i.test(addr)) ? "—" : addr;
        const rows = items.map((it, i) => `
            <tr>
              <td style="text-align:center;color:#64748b">${i + 1}</td>
              <td style="font-weight:600">${this.esc(it.name)}</td>
              <td style="color:#64748b;font-size:12px">${this.esc(it.sku)}</td>
              <td style="text-align:center">${it.qty}</td>
              <td style="text-align:right">${this.money(it.unit)}</td>
              <td style="text-align:right;font-weight:600">${this.money(it.total)}</td>
            </tr>`).join("");

        return `<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<title>Invoice ${this.esc(o.order_id)}</title>
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Inter, Arial, sans-serif; color: #0f172a; background: #fff; }
  .inv-wrap { max-width: 900px; margin: 0 auto; padding: 8px; }
  .inv-top { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 22px; flex-wrap: wrap; }
  .inv-logo-row { display: flex; align-items: center; gap: 12px; }
  .inv-logo { width: 64px; height: 64px; border-radius: 12px; object-fit: contain; }
  .inv-brand-name { font-size: 26px; font-weight: 800; letter-spacing: .04em; }
  .inv-tag { font-size: 10px; letter-spacing: .12em; color: #137fec; font-weight: 600; }
  .inv-pill { display: inline-block; margin-top: 10px; padding: 4px 12px; border: 1px solid #dbeafe; border-radius: 999px; font-size: 10px; font-weight: 700; color: #137fec; }
  .inv-meta h1 { margin: 0 0 10px; font-size: 26px; font-weight: 800; text-align: right; }
  .inv-meta table { font-size: 13px; color: #334155; }
  .inv-meta td { padding: 3px 0; }
  .inv-meta td:first-child { color: #64748b; padding-right: 8px; }
  .inv-mid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 18px; }
  .inv-bill { border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
  .inv-bill-h { background: #0b1b33; color: #fff; font-size: 12px; font-weight: 700; padding: 8px 12px; }
  .inv-bill-b { padding: 12px 14px; font-size: 13px; line-height: 1.55; color: #334155; }
  .inv-thanks { background: linear-gradient(135deg,#eff6ff,#f8fafc); border: 1px solid #dbeafe; border-radius: 12px; padding: 14px 16px; }
  .inv-thanks strong { font-size: 15px; }
  .inv-thanks-sub { color: #137fec; font-size: 12px; font-weight: 600; margin: 2px 0 8px; }
  .inv-thanks p { margin: 0; font-size: 13px; color: #64748b; }
  table.inv-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px; }
  .inv-table thead th { background: #0b1b33; color: #fff; padding: 10px 12px; text-align: left; }
  .inv-table tbody td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
  .inv-table tbody tr:nth-child(even) { background: #f8fafc; }
  .inv-bottom { display: grid; grid-template-columns: 1.1fr .9fr; gap: 16px; margin-bottom: 16px; }
  .inv-note { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
  .inv-note-h { font-weight: 700; font-size: 12px; margin-bottom: 8px; }
  .inv-note ul { margin: 0; padding-left: 18px; color: #64748b; font-size: 12px; line-height: 1.6; }
  .inv-sign { margin-top: 14px; font-family: Georgia, serif; font-style: italic; color: #137fec; font-size: 18px; }
  .inv-sign span { display: block; font-family: Inter, Arial, sans-serif; font-style: normal; font-size: 11px; font-weight: 700; color: #0b1b33; margin-top: 4px; }
  .inv-sign b { color: #ff7a1a; }
  .inv-totals { border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
  .inv-tot-row { display: flex; justify-content: space-between; padding: 10px 14px; font-size: 13px; border-bottom: 1px solid #e2e8f0; }
  .inv-tot-final { background: #0b1b33; color: #fff; font-weight: 800; font-size: 15px; border: none; }
  .inv-foot-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
  .inv-foot-cards > div { border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px; font-size: 11px; color: #64748b; line-height: 1.45; }
  .inv-foot-cards strong { display: block; color: #0b1b33; margin-bottom: 4px; font-size: 12px; }
  .inv-footer { display: flex; justify-content: space-between; align-items: center; background: #0b1b33; color: #fff; border-radius: 10px; padding: 12px 16px; font-size: 12px; }
  .inv-footer span, .inv-copy { color: #94a3b8; font-size: 11px; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
  @media (max-width: 700px) {
    .inv-mid, .inv-bottom, .inv-foot-cards { grid-template-columns: 1fr; }
    .inv-meta h1 { text-align: left; }
  }
</style>
</head><body>
<div class="inv-wrap">
  <div class="inv-top">
    <div>
      <div class="inv-logo-row">
        <img src="${logo}" alt="PRADEX" class="inv-logo" onerror="this.style.display='none'">
        <div>
          <div class="inv-brand-name">PRADEX</div>
          <div class="inv-tag">BUILD. EXPERIMENT. INNOVATE.</div>
        </div>
      </div>
      <div class="inv-pill">IOT COMPONENTS &amp; MAKER STORE</div>
    </div>
    <div class="inv-meta">
      <h1>INVOICE</h1>
      <table>
        <tr><td>Invoice No.</td><td>: ${this.esc(invNo)}</td></tr>
        <tr><td>Invoice Date</td><td>: ${this.esc(this.dateStr(o.created_at))}</td></tr>
        <tr><td>Order ID</td><td>: ${this.esc(o.order_id)}</td></tr>
        <tr><td>Payment Method</td><td>: ${this.esc(payMethod)}</td></tr>
        <tr><td>Payment Status</td><td>: <span style="color:${payColor};font-weight:700">${this.esc(payStatus)}</span></td></tr>
      </table>
    </div>
  </div>

  <div class="inv-mid">
    <div class="inv-bill">
      <div class="inv-bill-h">BILL TO</div>
      <div class="inv-bill-b">
        <strong>${this.esc(o.name || "Customer")}</strong><br>
        ${this.esc(o.email || "")}<br>
        ${this.esc(safeAddr)}<br>
        ${this.esc(o.phone || "")}
      </div>
    </div>
    <div class="inv-thanks">
      <strong>${this.esc(brand)}</strong>
      <div class="inv-thanks-sub">Learn. Build. Grow.</div>
      <p>Thank you for shopping with us!<br>We truly appreciate your trust.</p>
    </div>
  </div>

  <table class="inv-table">
    <thead>
      <tr><th>#</th><th>Product</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Total Price</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="inv-bottom">
    <div class="inv-note">
      <div class="inv-note-h">NOTE</div>
      <ul>
        <li>Use your Order ID and email to track your order.</li>
        <li>If you have any questions, feel free to contact us.</li>
        <li>Goods once sold will not be taken back or exchanged.</li>
      </ul>
      <div class="inv-sign">Thank You!<span>FOR CHOOSING <b>PRADEX</b></span></div>
    </div>
    <div class="inv-totals">
      <div class="inv-tot-row"><span>Subtotal</span><span>${this.money(subtotal)}</span></div>
      <div class="inv-tot-row"><span>Shipping Charge</span><span>${this.money(shipping)}</span></div>
      <div class="inv-tot-row"><span>Discount</span><span>${this.money(discount)}</span></div>
      <div class="inv-tot-row inv-tot-final"><span>Total Amount</span><span>${this.money(total)}</span></div>
    </div>
  </div>

  <div class="inv-foot-cards">
    <div><strong>Shipping Address</strong>${this.esc(safeAddr)}</div>
    <div><strong>Need Help?</strong>${this.esc((typeof CONFIG !== "undefined" && CONFIG.EMAIL) || "support@pradex.in")}<br>${this.esc((typeof CONFIG !== "undefined" && CONFIG.PHONE) || "")}</div>
    <div><strong>Quality Assured</strong>All products are tested &amp; verified before shipping.</div>
    <div><strong>Fast Delivery</strong>We ship your order quickly and securely.</div>
  </div>

  <div class="inv-footer">
    <div><strong>Pradeep Tech Verse</strong><br><span>Learn. Build. Grow.</span></div>
    <div class="inv-copy">&copy; ${new Date().getFullYear()} Pradeep Tech Verse. All rights reserved.</div>
  </div>
</div>
<script>
  window.onload = function () {
    setTimeout(function () { window.print(); }, 250);
  };
</script>
</body></html>`;
    },

    /** Open clean print window (no admin URL / page title chrome from current page) */
    print(order) {
        const html = this.buildHTML(order);
        const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=1000");
        if (!w) {
            if (typeof Utils !== "undefined") Utils.toast("Allow popups to download invoice", "error");
            return;
        }
        w.document.open();
        w.document.write(html);
        w.document.close();
    },

    /** Download as standalone HTML file */
    download(order) {
        const html = this.buildHTML(order);
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "Invoice-" + (order.order_id || "order") + ".html";
        document.body.appendChild(a);
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        a.remove();
    }
};
