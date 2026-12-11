interface ReceiptItem {
  id: number;
  listing_title?: string;
  crop_name?: string;
  quantity: number | string;
  unit?: string;
  unit_price: number | string;
  subtotal?: number | string;
}

interface ReceiptOrder {
  id: number;
  status?: string;
  payment_status?: string;
  total_amount?: number | string;
  created_at?: string;
  items?: ReceiptItem[];
}

export default function MarketplaceReceipt({ order }: { order: ReceiptOrder }) {
  const printReceipt = () => {
    const receipt = document.getElementById(`receipt-${order.id}`);
    if (!receipt) return;

    const content = receipt.innerHTML;
    const printWindow = window.open("", "_blank", "width=800,height=700");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>AgriSense Receipt - ${order.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 35px; color: #222; }
            h1 { color: #166534; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 10px; border-bottom: 1px solid #ddd; text-align: left; }
            .total { text-align: right; font-size: 20px; font-weight: bold; margin-top: 25px; }
          </style>
        </head>
        <body>
          ${content}
          <script>window.onload = () => window.print();<\/script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  return (
    <div className="mt-4">
      <div id={`receipt-${order.id}`} className="hidden">
        <h1>AgriSense Kenya</h1>
        <h2>Marketplace Purchase Receipt</h2>
        <p>Order number: #{order.id}</p>
        <p>Date: {order.created_at ? new Date(order.created_at).toLocaleString() : "Not available"}</p>
        <p>Order status: {order.status || "Pending"}</p>
        <p>Payment status: {order.payment_status || "Pending"}</p>

        <table>
          <thead>
            <tr>
              <th>Produce</th>
              <th>Quantity</th>
              <th>Unit price</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {(order.items || []).map(item => (
              <tr key={item.id}>
                <td>{item.listing_title || item.crop_name || "Produce"}</td>
                <td>{item.quantity} {item.unit || ""}</td>
                <td>KES {item.unit_price}</td>
                <td>KES {item.subtotal ?? Number(item.quantity) * Number(item.unit_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="total">Total: KES {order.total_amount ?? "—"}</p>
        <p>Thank you for using AgriSense Kenya.</p>
      </div>

      <button
        type="button"
        onClick={printReceipt}
        className="rounded-lg border border-green-700 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50"
      >
        Print receipt
      </button>
    </div>
  );
}
