'use client'

import { useMemo, useState } from 'react'
import { useCart } from '@/components/providers/cart-provider'
import { useAuth } from '@/components/providers/auth-provider'
import { getSupabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/api'
import { navigate } from '@/lib/router'
import { ArrowLeft, CreditCard, Check, MapPin, Copy, QrCode } from '@/components/bora/icons'

type PaymentMethod = 'card' | 'pix'

export function Checkout() {
  const cart = useCart()
  const { user } = useAuth()

  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card')
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [cardExp, setCardExp] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [pixCopied, setPixCopied] = useState(false)

  // Gera um código PIX "copia e cola" fake mas com formato realista
  // (mantém o mesmo durante toda a sessão de checkout)
  const pixCode = useMemo(() => {
    const rand = Math.random().toString(36).slice(2, 12).toUpperCase()
    const amount = cart.total.toFixed(2)
    return `00020126580014BR.GOV.BCB.PIX0136bora-delivery-${rand}5204000053039865406${amount}5802BR5913BORA DELIVERY6009SAO PAULO62290525bora-order-${rand}6304${rand.slice(0, 4)}`
  }, [cart.total])

  // URL do QR Code (API pública que gera QR a partir de texto)
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(pixCode)}`

  // Redireciona se não tiver user ou carrinho vazio
  if (!user) {
    navigate('#/login?next=/checkout')
    return null
  }
  if (cart.items.length === 0 && !done) {
    navigate('#/cart')
    return null
  }

  function maskCard(v: string) {
    return v
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(\d{4})(?=\d)/g, '$1 ')
  }
  function maskExp(v: string) {
    const d = v.replace(/\D/g, '').slice(0, 4)
    if (d.length >= 3) return `${d.slice(0, 2)}/${d.slice(2)}`
    return d
  }
  function maskCvv(v: string) {
    return v.replace(/\D/g, '').slice(0, 4)
  }

  function validateCard(): string | null {
    if (cardNumber.replace(/\s/g, '').length < 13) return 'Número do cartão inválido.'
    if (!cardName.trim()) return 'Nome no cartão é obrigatório.'
    if (cardExp.length < 5) return 'Validade inválida (MM/AA).'
    if (cardCvv.length < 3) return 'CVV inválido.'
    return null
  }

  async function copyPixCode() {
    try {
      await navigator.clipboard.writeText(pixCode)
      setPixCopied(true)
      setTimeout(() => setPixCopied(false), 2000)
    } catch {
      // Fallback: seleciona o texto
      setPixCopied(true)
      setTimeout(() => setPixCopied(false), 2000)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!address.trim()) {
      setError('Informe o endereço de entrega.')
      return
    }
    if (paymentMethod === 'card') {
      const cardErr = validateCard()
      if (cardErr) {
        setError(cardErr)
        return
      }
    }
    // PIX não precisa de validação extra

    setSaving(true)
    try {
      const supabase = getSupabase()
      // 1. Cria o pedido
      const { data: orderData, error: orderErr } = await supabase
        .from('orders')
        .insert({
          user_id: user!.id,
          total: cart.total,
          delivery_fee: cart.deliveryFee,
          status: 'confirmed',
          address_summary: address,
        })
        .select()
        .single()

      if (orderErr) throw new Error(orderErr.message)
      if (!orderData) throw new Error('Falha ao criar pedido.')

      // 2. Cria os itens do pedido
      const itemsPayload = cart.items.map((it) => ({
        order_id: orderData.id,
        food_id: it.food.id,
        food_name: it.food.name,
        food_image: it.food.image,
        restaurant_name: it.food.restaurantName,
        unit_price: it.food.price,
        qty: it.qty,
        addons: (it.food.addons || []).filter((a) => it.addonIds.includes(a.id)),
        line_total: cart.lineTotal(it),
      }))

      const { error: itemsErr } = await supabase.from('order_items').insert(itemsPayload)
      if (itemsErr) throw new Error(itemsErr.message)

      // 3. Limpa carrinho
      cart.clear()
      setDone(true)
      setTimeout(() => navigate('#/orders'), 1800)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao finalizar pedido.')
    } finally {
      setSaving(false)
    }
  }

  if (done) {
    return (
      <>
        <div className="detail-navbar">
          <div style={{ width: 36 }} />
          <div className="nav-title">Pedido confirmado</div>
          <div style={{ width: 36 }} />
        </div>
        <div className="state" style={{ paddingTop: 60 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'var(--green-soft)',
              color: 'var(--green)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <Check size={32} />
          </div>
          <h2 style={{ margin: '0 0 8px', fontFamily: 'var(--font-display)', fontSize: 24 }}>
            Pedido confirmado!
          </h2>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            Seu pedido foi salvo. Redirecionando para seus pedidos…
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="detail-navbar">
        <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
          <ArrowLeft size={18} />
        </button>
        <div className="nav-title">Checkout</div>
        <div style={{ width: 36 }} />
      </div>

      <p className="eyebrow">Quase lá</p>
      <h1 className="page-title">Finalizar pedido.</h1>
      <p className="page-subtitle">Pagamento simulado (não cobra cartão nem PIX real).</p>

      <form onSubmit={handleSubmit}>
        {/* Endereço */}
        <div className="form-card">
          <h3>
            <MapPin size={14} style={{ verticalAlign: -2, marginRight: 6 }} /> Endereço de entrega
          </h3>
          <div className="field" style={{ marginBottom: 0 }}>
            <input
              type="text"
              placeholder="Rua, número, complemento, bairro"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Método de pagamento */}
        <div className="form-card">
          <h3 style={{ marginBottom: 12 }}>
            <CreditCard size={14} style={{ verticalAlign: -2, marginRight: 6 }} /> Método de pagamento
          </h3>
          <div className="payment-tabs">
            <button
              type="button"
              className={`payment-tab ${paymentMethod === 'card' ? 'is-active' : ''}`}
              onClick={() => setPaymentMethod('card')}
            >
              <CreditCard size={16} />
              <span>Cartão</span>
            </button>
            <button
              type="button"
              className={`payment-tab ${paymentMethod === 'pix' ? 'is-active' : ''}`}
              onClick={() => setPaymentMethod('pix')}
            >
              <QrCode size={16} />
              <span>PIX</span>
            </button>
          </div>

          {paymentMethod === 'card' ? (
            <div style={{ marginTop: 16 }}>
              <div className="field">
                <label>Número do cartão</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0000 0000 0000 0000"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(maskCard(e.target.value))}
                />
              </div>
              <div className="field">
                <label>Nome no cartão</label>
                <input
                  type="text"
                  placeholder="Como impresso no cartão"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Validade</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="MM/AA"
                    value={cardExp}
                    onChange={(e) => setCardExp(maskExp(e.target.value))}
                  />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>CVV</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="123"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(maskCvv(e.target.value))}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="pix-container">
              <div className="pix-header">
                <QrCode size={20} style={{ color: 'var(--coral)' }} />
                <strong>Pague com PIX</strong>
              </div>
              <p className="pix-subtitle">
                Escaneie o QR Code ou copie o código abaixo no app do seu banco.
              </p>
              <div className="pix-qr-wrap">
                <img
                  src={qrCodeUrl}
                  alt="QR Code PIX"
                  width={200}
                  height={200}
                  className="pix-qr"
                />
                <div className="pix-amount">Total: {formatPrice(cart.total)}</div>
              </div>
              <div className="pix-code-box">
                <label>Código PIX (Copia e Cola)</label>
                <textarea
                  readOnly
                  value={pixCode}
                  rows={3}
                  className="pix-code-text"
                  onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                />
                <button
                  type="button"
                  className="btn-copy-pix"
                  onClick={copyPixCode}
                >
                  {pixCopied ? (
                    <>
                      <Check size={14} /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copiar código
                    </>
                  )}
                </button>
              </div>
              <div className="pix-info">
                <strong>Como pagar:</strong>
                <ol>
                  <li>Abra o app do seu banco</li>
                  <li>Vá em PIX → Pagar com QR Code ou Copia e Cola</li>
                  <li>Escaneie o QR ou cole o código acima</li>
                  <li>Confirme o pagamento</li>
                </ol>
                <p className="pix-disclaimer">
                  ⚠️ Protótipo — nenhum PIX real é cobrado. Clique em "Confirmar pedido" abaixo para simular o pagamento.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Resumo */}
        <div className="cart-summary">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Taxa de entrega</span>
            <span>{formatPrice(cart.deliveryFee)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatPrice(cart.total)}</span>
          </div>
        </div>

        {error && (
          <div className="fallback-banner" style={{ marginTop: 12, color: 'var(--coral)', background: 'var(--coral-tint)', borderColor: 'var(--coral)' }}>
            <strong>Erro:</strong> <span>{error}</span>
          </div>
        )}

        <button type="submit" className="btn-block" style={{ marginTop: 12 }} disabled={saving}>
          {saving
            ? 'Processando…'
            : paymentMethod === 'pix'
              ? `Confirmar pagamento PIX · ${formatPrice(cart.total)}`
              : `Confirmar pedido · ${formatPrice(cart.total)}`}
        </button>
      </form>

      <p className="disclaimer">
        {paymentMethod === 'pix'
          ? 'PIX simulado — nenhum pagamento real é processado.'
          : 'Pagamento simulado — nenhum cartão real é cobrado.'}
      </p>
    </>
  )
}
