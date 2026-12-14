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

const MarketplaceReceipt: React.FC<MarketplaceReceiptProps> = ({ order }) => {
  const handlePrint = () => {
    window.print();
  };

  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleString("en-KE")
    : "Not available";

  const items = order.items || [];

  return (
    <>
      <button
        type="button"
        onClick={handlePrint}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#174D35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103D29]"
      >
        <span aria-hidden="true">▤</span>
        Print Marketplace Receipt
      </button>

      <style>
        {`
          #marketplace-receipt-print {
            display: none;
          }

          @media print {
            @page {
              size: A4;
              margin: 15mm;
            }

            body * {
              visibility: hidden !important;
            }

            #marketplace-receipt-print,
            #marketplace-receipt-print * {
              visibility: visible !important;
            }

            #marketplace-receipt-print {
              display: block !important;
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              background: white !important;
              color: #263b30 !important;
              padding: 10px !important;
              font-family: Arial, sans-serif !important;
            }

            #marketplace-receipt-print table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 15px;
              font-size: 12px;
            }

            #marketplace-receipt-print th {
              background: #174D35 !important;
              color: white !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
              text-align: left;
            }

            #marketplace-receipt-print th,
            #marketplace-receipt-print td {
              padding: 12px 8px;
              border-bottom: 1px solid #ddd;
            }

            #marketplace-receipt-print .receipt-header {
              text-align: center;
              border-bottom: 3px solid #174D35;
              padding-bottom: 20px;
            }

            #marketplace-receipt-print .receipt-header h1 {
              color: #174D35 !important;
              margin-bottom: 5px;
            }

            #marketplace-receipt-print .receipt-details {
              display: flex;
              justify-content: space-between;
              gap: 20px;
              flex-wrap: wrap;
              margin-top: 25px;
            }

            #marketplace-receipt-print .receipt-details p {
              font-size: 13px;
              margin: 7px 0;
            }

            #marketplace-receipt-print .receipt-total {
              text-align: right;
              font-size: 20px;
              font-weight: bold;
              color: #174D35 !important;
              margin-top: 25px;
            }

            #marketplace-receipt-print .receipt-footer {
              margin-top: 45px;
              text-align: center;
              border-top: 1px solid #ddd;
              padding-top: 20px;
              font-size: 12px;
              color: #68766d;
            }
          }
        `}
      </style>

      <div id="marketplace-receipt-print">
        <div className="receipt-header">
          <h1>AgriSense Kenya</h1>
          <p>Agricultural Intelligence &amp; Produce Marketplace</p>
          <h2>MARKETPLACE PURCHASE RECEIPT</h2>
        </div>

        <div className="receipt-details">
          <div>
            <p>
              <strong>Receipt Number:</strong>{" "}
              {order.order_number || `AGM-${order.id}`}
            </p>
            <p>
              <strong>Order ID:</strong> {order.id}
            </p>
            <p>
              <strong>Date:</strong> {orderDate}
            </p>
          </div>

          <div>
            <p>
              <strong>Order Status:</strong> {order.status || "Pending"}
            </p>
            <p>
              <strong>Payment Status:</strong>{" "}
              {order.payment_status || "Pending"}
            </p>
            <p>
              <strong>Delivery Address:</strong>{" "}
              {order.shipping_address || "Not provided"}
            </p>
          </div>
        </div>

        <div style={{ marginTop: 25 }}>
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
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.listing_title || item.crop_name || "Produce"}</td>
                  <td>
                    {item.quantity} {item.unit || ""}
                  </td>
                  <td>KSh {formatMoney(item.unit_price)}</td>
                  <td>
                    KSh{" "}
                    {formatMoney(
                      item.subtotal ??
                        Number(item.quantity) * Number(item.unit_price),
                    )}
                  </td>
                </tr>
              ))}

              {items.length === 0 && (
                <tr>
                  <td colSpan={4}>No order items available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="receipt-total">
          Total: KSh {formatMoney(order.total_amount)}
        </div>

        <div className="receipt-footer">
          <p>Thank you for using AgriSense Kenya.</p>
          <p>This receipt confirms marketplace order creation.</p>
          <p>
            Payment is only confirmed when the payment status is marked as PAID.
          </p>
        </div>
      </div>
    </>
  );
};

export default MarketplaceReceipt;
