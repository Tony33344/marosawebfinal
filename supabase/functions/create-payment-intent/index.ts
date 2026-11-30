// create-payment-intent — creates a Stripe PaymentIntent for an EXISTING
// order. The amount is read from the order row server-side; the client
// can no longer set prices.
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import Stripe from 'https://esm.sh/stripe@12.4.0?dts';
import { getSecureCorsHeaders, handleCorsPreflightRequest } from '../secure-cors-headers.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

// Map localized country names (checkout UI language dependent) to ISO codes
// for Stripe Tax customer addresses.
const COUNTRY_ISO: Record<string, string> = {
  slovenija: 'SI', slovenia: 'SI', slowenien: 'SI',
  hrvaska: 'HR', croatia: 'HR', kroatien: 'HR',
  avstrija: 'AT', austrija: 'AT', austria: 'AT', osterreich: 'AT',
  italija: 'IT', italy: 'IT', italien: 'IT',
  madarska: 'HU', hungary: 'HU', ungarn: 'HU',
  nemcija: 'DE', germany: 'DE', deutschland: 'DE', njemacka: 'DE',
};

function countryToIso(name: string): string | null {
  const norm = (name ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/š/g, 's').replace(/č/g, 'c').replace(/ž/g, 'z').replace(/đ/g, 'd').replace(/ć/g, 'c')
    .replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ä/g, 'a')
    .trim();
  return COUNTRY_ISO[norm] ?? null;
}

serve(async (req) => {
  const preflight = handleCorsPreflightRequest(req);
  if (preflight) return preflight;
  const corsHeaders = getSecureCorsHeaders(req);

  const respond = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  try {
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeSecretKey) {
      console.error('Stripe secret key is missing in environment variables');
      return respond({ error: 'Server configuration error' }, 500);
    }

    const { orderId } = await req.json();
    if (!orderId || typeof orderId !== 'string') {
      return respond({ error: 'orderId is required' }, 400);
    }

    // Fetch the order — the amount comes from here, never from the client.
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, order_number, total_price, payment_status, payment_method, payment_intent_id, items, shipping_address, shipping_cost, discount_amount')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      return respond({ error: 'Order not found' }, 404);
    }
    if (order.payment_method !== 'credit_card') {
      return respond({ error: 'Order is not a card payment' }, 400);
    }
    if (order.payment_status === 'paid') {
      return respond({ error: 'Order is already paid' }, 400);
    }

    const amount = Math.round(Number(order.total_price) * 100);
    if (!amount || amount <= 0) {
      return respond({ error: 'Invalid order total' }, 400);
    }

    const stripe = new Stripe(stripeSecretKey, { apiVersion: '2023-10-16' });

    // Stripe Tax: prices are VAT-inclusive (SI consumer law), so the charge
    // amount never changes — the calculation backs out the VAT portion for
    // reporting. Fail-open: a tax hiccup must never block checkout.
    let taxCalculationId: string | null = null;
    try {
      const items = JSON.parse(order.items ?? '[]');
      const shippingAddress = JSON.parse(order.shipping_address ?? '{}');
      const iso = countryToIso(shippingAddress.country ?? '');

      if (iso && Array.isArray(items) && items.length > 0) {
        // Order-level discounts are spread proportionally across lines so the
        // calculation total matches the charge amount.
        const goodsCents = items.reduce((s: number, it: any) => s + Math.round(Number(it.line_total) * 100), 0);
        const discountCents = Math.round(Number(order.discount_amount ?? 0) * 100);
        const factor = goodsCents > 0 ? (goodsCents - discountCents) / goodsCents : 1;

        let accumulated = 0;
        const lineItems = items.map((it: any, idx: number) => {
          const isLast = idx === items.length - 1;
          const raw = Math.round(Number(it.line_total) * 100 * factor);
          const lineAmount = isLast ? (goodsCents - discountCents) - accumulated : raw;
          accumulated += lineAmount;
          return {
            amount: lineAmount,
            reference: `item-${it.product_id ?? idx}`,
            tax_behavior: 'inclusive' as const,
            tax_code: 'txcd_40040000', // Food for Non-Immediate Consumption — SI reduced rate
          };
        }).filter((li: any) => li.amount > 0);

        const shippingCents = Math.round(Number(order.shipping_cost ?? 0) * 100);

        const calc = await stripe.tax.calculations.create({
          currency: 'eur',
          line_items: lineItems,
          customer_details: {
            address: {
              line1: shippingAddress.address ?? '',
              city: shippingAddress.city ?? '',
              postal_code: shippingAddress.postalCode ?? '',
              country: iso,
            },
            address_source: 'shipping',
          },
          ...(shippingCents > 0
            ? { shipping_cost: { amount: shippingCents, tax_behavior: 'inclusive' as const } }
            : {}),
        });
        taxCalculationId = calc.id;
        console.log(`Tax calculation ${calc.id}: total ${calc.amount_total} vs charge ${amount}`);
      } else {
        console.log('Tax calculation skipped — unmappable country or no items:', shippingAddress.country);
      }
    } catch (taxErr: any) {
      console.error('Tax calculation failed (continuing without):', taxErr.message);
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'eur',
        automatic_payment_methods: { enabled: true },
        metadata: {
          order_id: order.id,
          order_number: String(order.order_number ?? ''),
          ...(taxCalculationId ? { tax_calculation: taxCalculationId } : {}),
        },
      });

      await supabase
        .from('orders')
        .update({
          payment_intent_id: paymentIntent.id,
          payment_status: 'awaiting_payment',
        })
        .eq('id', order.id);

      return respond({ clientSecret: paymentIntent.client_secret });
    } catch (stripeError: any) {
      console.error('Stripe API error:', stripeError);
      return respond({ error: `Stripe API error: ${stripeError.message}` }, 500);
    }
  } catch (error: any) {
    console.error('Error creating payment intent:', error);
    return respond({ error: error.message }, 500);
  }
});
