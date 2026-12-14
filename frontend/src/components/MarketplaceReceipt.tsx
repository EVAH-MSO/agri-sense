import React from "react";

interface ReceiptItem {
  id: number;
  listing_title?: string;
  crop_name?: string;
  quantity: number | string;
  unit?: string;
  unit_price: number | string;
  subtotal?: number | string;
}

interface MarketplaceOrder {
  id: number;
  order_number?: string;
  status?: string;
  payment_status?: string;
  total_amount?: number | string;
  shipping_address?: string;
  created_at?: string;
  items?: ReceiptItem[];
}

interface MarketplaceReceiptProps {
  order: MarketplaceOrder;
}

const formatMoney = (amount: number | string | undefined) => {
  const value = Number(amount ?? 0);

  return new Intl.NumberFormat("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
};

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });

const MarketplaceReceipt: React.FC<MarketplaceReceiptProps> = ({ order }) => {
  const handlePrint = () => {
    const printWindow = window.open("", "_blank", "width=850,height=900");

    if (!printWindow) {
      alert("Please allow pop-ups to print your receipt.");
      return;
    }

    const items = (order.items || [])
      .map((item) => {
        const name = escapeHtml(
          item.listing_title || item.crop_name || "Produce",
        );

        const quantity = escapeHtml(`${item.quantity} ${item.unit || ""}`);

        return `
          <tr>
            <td>${name}</td>
            <td>${quantity}</td>
            <td>KSh ${formatMoney(item.unit_price)}</td>
            <td>KSh ${formatMoney(
              item.subtotal ?? Number(item.quantity) * Number(item.unit_price),
            )}</td>
          </tr>
        `;
      })
      .join("");

    const receiptNumber = escapeHtml(order.order_number || `AGM-${order.id}`);

    const orderDate = order.created_at
      ? new Date(order.created_at).toLocaleString("en-KE")
      : "Not available";

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>AgriSense Marketplace Receipt</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            color: #263b30;
            padding: 35px;
            max-width: 800px;
            margin: auto;
          }

          .header {
            text-align: center;
            border-bottom: 3px solid #174D35;
            padding-bottom: 20px;
          }

          .header h1 {
            color: #174D35;
            margin-bottom: 5px;
          }

          .header p {
            color: #68766d;
            font-size: 13px;
          }

          .section {
            margin-top: 25px;
          }

          .details {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            flex-wrap: wrap;
          }

          .details p {
            font-size: 13px;
            margin: 7px 0;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            font-size: 12px;
          }

          th {
            background: #174D35;
            color: white;
            text-align: left;
          }

          th, td {
            padding: 12px 8px;
            border-bottom: 1px solid #ddd;
          }

          .total {
            text-align: right;
            font-size: 20px;
            font-weight: bold;
            color: #174D35;
            margin-top: 25px;
          }

          .footer {
            margin-top: 45px;
            text-align: center;
            border-top: 1px solid #ddd;
            padding-top: 20px;
            font-size: 12px;
            color: #68766d;
          }

          @media print {
            body {
              padding: 10px;
            }

            @page {
              margin: 15mm;
            }
          }
        </style>
      </head>

      <body>
        <div class="header">
          <h1>AgriSense Kenya</h1>
          <p>Agricultural Intelligence & Produce Marketplace</p>
          <h2>MARKETPLACE PURCHASE RECEIPT</h2>
        </div>

        <div class="section details">
          <div>
            <p><strong>Receipt Number:</strong> ${receiptNumber}</p>
            <p><strong>Order ID:</strong> ${order.id}</p>
            <p><strong>Date:</strong> ${escapeHtml(orderDate)}</p>
          </div>

          <div>
            <p><strong>Order Status:</strong> ${escapeHtml(order.status || "Pending")}</p>
            <p><strong>Payment Status:</strong> ${escapeHtml(order.payment_status || "Pending")}</p>
            <p><strong>Delivery Address:</strong> ${escapeHtml(order.shipping_address || "Not provided")}</p>
          </div>
        </div>

        <div class="section">
          <h3>Purchased Produce</h3>

          <table>
            <thead>
              <tr>
                <th>Produce</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>

            <tbody>
              ${items}
            </tbody>
          </table>
        </div>

        <div class="total">
          Total: KSh ${formatMoney(order.total_amount)}
        </div>

        <div class="footer">
          <p>Thank you for using AgriSense Kenya.</p>
          <p>This receipt confirms marketplace order creation.</p>
          <p>Payment is only confirmed when the payment status is marked as PAID.</p>
        </div>

        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#174D35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103D29]"
    >
      <span aria-hidden="true">▤</span>
      Print Marketplace Receipt
    </button>
  );
};

export default MarketplaceReceipt;
