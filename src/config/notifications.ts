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
 *    - Paste the key directly inside DEFAULT_ACCESS_KEY below, OR
 *    - Add VITE_WEB3FORMS_ACCESS_KEY in Cloudflare Pages -> Settings -> Environment Variables
 */
const DEFAULT_ACCESS_KEY = '39a85ad2-4e19-4103-b161-f4a9f368dfd6';

export const WEB3FORMS_ACCESS_KEY: string =
  (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim() ||
  DEFAULT_ACCESS_KEY;

export interface NotificationResult {
  ok: boolean;
  error?: string;
}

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
): Promise<NotificationResult> {
  if (!isEmailNotificationConfigured()) {
    return { ok: false, error: 'Missing Web3Forms access key.' };
  }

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

  // Use FormData (Web3Forms' recommended React format) to avoid CORS preflight issues
  const formData = new FormData();
  formData.append('access_key', WEB3FORMS_ACCESS_KEY);
  formData.append(
    'subject',
    `New Order ${order.orderId} — ${totalText} (${order.customerName})`
  );
  formData.append('from_name', 'Anshaal Naturals Store');
  formData.append('name', order.customerName);
  formData.append('email', order.email);
  formData.append('replyto', order.email);
  formData.append('phone', order.phone);
  formData.append('order_id', order.orderId);
  formData.append('payment_method', paymentLabel);
  formData.append('order_total', totalText);
  formData.append('city', `${order.city}, ${order.regionName}`);
  formData.append('address', `${order.address} (${order.postalCode})`);
  formData.append('message', summaryMessage);

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });
    const data = (await res.json()) as { success?: boolean; message?: string };
    if (res.ok && data.success) {
      return { ok: true };
    }
    return {
      ok: false,
      error: data.message || `Email service returned status ${res.status}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error sending email.',
    };
  }
}

export async function sendContactEmailNotification(payload: {
  name: string;
  email: string;
  message: string;
}): Promise<NotificationResult> {
  if (!isEmailNotificationConfigured()) {
    return { ok: false, error: 'Missing Web3Forms access key.' };
  }

  const formData = new FormData();
  formData.append('access_key', WEB3FORMS_ACCESS_KEY);
  formData.append(
    'subject',
    `Customer Message from ${payload.name} — Anshaal Naturals`
  );
  formData.append('from_name', 'Anshaal Naturals Store');
  formData.append('name', payload.name);
  formData.append('email', payload.email);
  formData.append('replyto', payload.email);
  formData.append('message', payload.message);

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });
    const data = (await res.json()) as { success?: boolean; message?: string };
    if (res.ok && data.success) {
      return { ok: true };
    }
    return {
      ok: false,
      error: data.message || `Email service returned status ${res.status}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error sending message.',
    };
  }
}
