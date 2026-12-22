import { formatMoney } from '../data/catalog';
import type { PlacedOrder } from '../types';

/**
 * Automatic Order & Contact Email Notifications (Web3Forms)
 * ---------------------------------------------------------
 * Free setup (takes ~1 minute):
 * 1. Go to https://web3forms.com
 * 2. Enter the email address where you want to receive orders
 * 3. Click "Create Access Key" and check your inbox
 * 4. Either:
 *    - Paste the key directly inside WEB3FORMS_ACCESS_KEY below, OR
 *    - Add VITE_WEB3FORMS_ACCESS_KEY in Cloudflare Pages -> Settings -> Environment Variables
 */
const DEFAULT_ACCESS_KEY = '39a85ad2-4e19-4103-b161-f4a9f368dfd6';

export const WEB3FORMS_ACCESS_KEY: string =
  (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim() ||
  DEFAULT_ACCESS_KEY;

export function isEmailNotificationConfigured(): boolean {
  return WEB3FORMS_ACCESS_KEY.length > 0;
}

export function formatOrderItemsText(order: PlacedOrder): string {
  return order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.variantLabel} × ${item.quantity}) — ${formatMoney(
          item.unitPricePkr * item.quantity,
          order.currency
        )}`
    )
    .join('\n');
}

export async function sendOrderEmailNotification(
  order: PlacedOrder,
  paymentLabel: string
): Promise<boolean> {
  if (!isEmailNotificationConfigured()) return false;

  const itemsText = formatOrderItemsText(order);
  const subtotalText = formatMoney(order.subtotalPkr, order.currency);
  const shippingText =
    order.shippingPkr === 0 ? 'Free' : formatMoney(order.shippingPkr, order.currency);
  const totalText = formatMoney(order.totalPkr, order.currency);

  const summaryMessage = [
    `New Order Placed on Anshaal Naturals`,
    `-----------------------------------`,
    `Order ID: ${order.orderId}`,
    `Tracking Code: ${order.trackingCode} (${order.courier})`,
    `Date: ${new Date(order.createdAt).toLocaleString('en-US')}`,
    ``,
    `Customer Details`,
    `Name: ${order.customerName}`,
    `Phone / WhatsApp: ${order.phone}`,
    `Email: ${order.email}`,
    `Address: ${order.address}`,
    `City: ${order.city} (${order.postalCode})`,
    `Region: ${order.regionName}`,
    ``,
    `Payment Method: ${paymentLabel}`,
    ``,
    `Items Ordered`,
    itemsText,
    ``,
    `Subtotal: ${subtotalText}`,
    `Shipping: ${shippingText}`,
    `Total Due: ${totalText}`,
  ].join('\n');

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `New Order ${order.orderId} — ${totalText} (${order.customerName})`,
        from_name: 'Anshaal Naturals Store',
        replyto: order.email,
        order_id: order.orderId,
        customer_name: order.customerName,
        customer_phone: order.phone,
        customer_email: order.email,
        payment_method: paymentLabel,
        order_total: totalText,
        message: summaryMessage,
      }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(res.ok && data.success);
  } catch {
    return false;
  }
}

export async function sendContactEmailNotification(payload: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  if (!isEmailNotificationConfigured()) return false;

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `Customer Message from ${payload.name} — Anshaal Naturals`,
        from_name: payload.name,
        replyto: payload.email,
        message: payload.message,
      }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(res.ok && data.success);
  } catch {
    return false;
  }
}
