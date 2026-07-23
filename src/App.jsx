import { useEffect, useMemo, useState } from "react"

/**
 * IMÁGENES:
 * Colocá las imágenes en: src/assets/products/
 * Nombralas igual que el id del producto (ej: shampoo-400.jpg)
 */
const productImages = import.meta.glob("./assets/products/*.{png,jpg,jpeg,webp}", {
  eager: true,
  as: "url",
})

/**
 * ✅ Ajuste fino de encuadre por producto (solo los que pediste)
 * object-position: "X% Y%"
 * - Y más bajo => sube el foco (muestra más arriba)
 * - Y más alto => baja el foco (muestra más abajo)
 */
const IMAGE_FOCUS = {
  "duo-400": "30% 65%",
  "shampoo-100": "50% 30%",
  "cowash-1000": "50% 45%",
  "primer-250": "50% 47%",
}

const BRAND = {
  name: "BalancePH6",
  tagline: "Línea Botánica • Libre de sal • Libre de parabenos • Sin siliconas",
  whatsapp: "593984028466", // sin +
  supportEmail: "balanceph6@antonellapereira.com",
  instagramUrl: "https://www.instagram.com/balanceph6/",
}

const BANK = {
  banco: "Produbanco",
  tipo: "Cuenta Corriente",
  cuenta: "02006180899",
  mail: "balanceph6@antonellapereira.com",
  empresa: "PHBALANCE S.A.S.",
  ruc: "0993380176001",
  telefono: "+593984028466",
}

const SHIPPING_OPTIONS = [
  { id: "pickup", label: "Retiro", price: 0 },
  { id: "gye", label: "Guayaquil", price: 3 },
  { id: "quito", label: "Quito y Provincia", price: 5 },
]

// 🎁 Regalo automático
const GIFT_ID = "exfoliante-travel"
const GIFT_THRESHOLD = 50 // USD, SIN envío

/**
 * ✅ LISTA FINAL (15 opciones):
 * - Kits/promos arriba
 * - Exfoliante Travel: aparece en el grid como BONIFICADO (sin precio, no vendible)
 */
const PRODUCTS_CONFIG = [
  // ====== KITS / PROMOS (fila superior) ======
  {
    id: "kit-basico",
    name: "KIT BÁSICO",
    subtitle: "Rutina esencial",
    price: 59,
    isKit: true,
    highlight: "Recomendado",
    bullets: ["Kit recomendado", "Ahorra en combo", "Ideal para comenzar"],
  },
  {
    id: "duo-1000",
    name: "DUO 1000 ml",
    subtitle: "Shampoo 1000 ml + Cowash 1000 ml",
    price: 47,
    isKit: true,
    highlight: "Mejor valor",
    bullets: ["Rinde más", "Rutina completa", "Mejor precio en tamaño grande"],
  },
  {
    id: "duo-400",
    name: "DUO 400 ml",
    subtitle: "Shampoo 400 ml + Cowash 400 ml",
    price: 27,
    isKit: true,
    highlight: "Popular",
    bullets: ["Rutina completa", "Tamaño estándar", "Ideal mantenimiento"],
  },

  // ====== PRODUCTOS ======
  {
    id: "shampoo-400",
    name: "SHAMPOO 400 ml",
    subtitle: "Neutro",
    price: 14,
    bullets: ["Uso frecuente", "Cuero cabelludo sensible", "Sin siliconas"],
  },
  {
    id: "shampoo-1000",
    name: "SHAMPOO 1000 ml",
    subtitle: "Neutro",
    price: 24,
    bullets: ["Rinde más", "Uso frecuente", "Sin siliconas"],
  },
  {
    id: "shampoo-100",
    name: "SHAMPOO 100 ml",
    subtitle: "Travel",
    price: 6,
    bullets: ["Tamaño viaje", "Práctico", "Ideal para llevar"],
  },
  {
    id: "cowash-400",
    name: "COWASH 400 ml",
    subtitle: "Acondicionador",
    price: 15,
    bullets: ["Hidratación", "Anti frizz", "Mejora peinabilidad"],
  },
  {
    id: "cowash-1000",
    name: "COWASH 1000 ml",
    subtitle: "Acondicionador",
    price: 25,
    bullets: ["Hidratación", "Rinde más", "Anti frizz"],
  },
  {
    id: "cowash-100",
    name: "COWASH 100 ml",
    subtitle: "Travel",
    price: 8,
    bullets: ["Tamaño viaje", "Hidratación", "Ideal para llevar"],
  },
  {
    id: "primer-250",
    name: "PRIMER 250 ml",
    subtitle: "Protector",
    price: 16,
    bullets: ["Protector térmico", "Anti frizz", "Anti-estático"],
  },
  {
    id: "primer-100",
    name: "PRIMER 100 ml",
    subtitle: "Travel",
    price: 10,
    bullets: ["Tamaño viaje", "Protector térmico", "Anti frizz"],
  },
  {
    id: "exfoliante",
    name: "EXFOLIANTE",
    subtitle: "Limpieza profunda",
    price: 30,
    bullets: ["Desintoxica", "Frescura", "Apoyo cuero cabelludo"],
  },

  // ✅ EXFOLIANTE TRAVEL: NO se vende, se bonifica automáticamente
  {
    id: "exfoliante-travel",
    name: "EXFOLIANTE TRAVEL",
    subtitle: `BONIFICADO en compras > ${GIFT_THRESHOLD} USD (sin envío)`,
    price: null,
    giftOnly: true,
    bullets: ["No se vende por separado", "Se agrega automático", "Aplican condiciones"],
  },

  {
    id: "elixir-reparador",
    name: "ELIXIR REPARADOR",
    subtitle: "Reparador de puntas",
    price: 15,
    bullets: ["Puntas", "Brillo", "Protección y suavidad"],
  },
  {
    id: "mascarilla-ultra-humectante",
    name: "MASCARILLA ULTRA HUMECTANTE",
    subtitle: "Tratamiento intensivo",
    price: 18,
    bullets: ["Humectación", "Nutrición", "Suavidad"],
  },
]

function moneyUSD(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(n || 0))
}

function classNames(...xs) {
  return xs.filter(Boolean).join(" ")
}

function getImageForId(id) {
  const endings = [`/${id}.png`, `/${id}.jpg`, `/${id}.jpeg`, `/${id}.webp`]
  for (const path in productImages) {
    if (endings.some((e) => path.endsWith(e))) return productImages[path]
  }
  // fallback neutro
  return "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1600&q=80"
}

function getObjectPositionForId(id) {
  return IMAGE_FOCUS[id] || "50% 50%"
}

function buildWhatsAppMessage({ items, shippingLabel, shippingPrice, grandTotal, customer, subtotal }) {
  const lines = []
  lines.push("Hola! 👋 Quiero realizar un pedido en BalancePH6.")
  lines.push("")
  lines.push("🧾 *Pedido*:")
  items.forEach((it) => {
    const isGift = it.id === GIFT_ID && it.gift === true
    if (isGift) {
      lines.push(`- 1 x ${it.name} = BONIFICADO`)
    } else {
      lines.push(`- ${it.qty} x ${it.name} (${moneyUSD(it.price)}) = ${moneyUSD(it.qty * it.price)}`)
    }
  })
  lines.push("")
  lines.push(`Subtotal (sin envío): *${moneyUSD(subtotal)}*`)
  lines.push(`🚚 Envío: *${shippingLabel}* (${moneyUSD(shippingPrice)})`)
  lines.push(`💰 Total: *${moneyUSD(grandTotal)}*`)
  lines.push("")
  lines.push("📦 *Datos de envío*:")
  lines.push(`Nombre: ${customer.fullName}`)
  lines.push(`Cédula: ${customer.cedula}`)
  lines.push(`Email: ${customer.email}`)
  lines.push(`Dirección: ${customer.address}`)
  lines.push(`Ciudad: ${customer.city}`)
  lines.push(`Teléfono: ${customer.phone}`)
  if (customer.notes) lines.push(`Observaciones: ${customer.notes}`)
  return encodeURIComponent(lines.join("\n"))
}

/** Mini ícono (sin libs) */
function SparkleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="opacity-90">
      <path
        d="M12 2l1.2 6.2L20 9.5l-6.2 1.2L12 17l-1.8-6.3L4 9.5l6.2-1.3L12 2z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [bankModalOpen, setBankModalOpen] = useState(false)

  const [shippingId, setShippingId] = useState("pickup")
  const [cart, setCart] = useState([]) // {id,name,price,qty,gift?}
  const [toast, setToast] = useState(null)

  const [customer, setCustomer] = useState({
    fullName: "",
    cedula: "",
    email: "",
    address: "",
    city: "",
    phone: "",
    notes: "",
  })
  const [errors, setErrors] = useState({})

  const products = useMemo(() => PRODUCTS_CONFIG, [])
  const kits = useMemo(() => products.filter((p) => p.isKit), [products])
  const regulars = useMemo(() => products.filter((p) => !p.isKit), [products])

  const shipping = useMemo(
    () => SHIPPING_OPTIONS.find((s) => s.id === shippingId) || SHIPPING_OPTIONS[0],
    [shippingId]
  )

  // Subtotal SOLO de ítems vendibles (excluye gift)
  const sellableSubtotal = useMemo(() => {
    return cart.reduce((a, it) => {
      if (it.id === GIFT_ID && it.gift) return a
      return a + it.qty * (it.price || 0)
    }, 0)
  }, [cart])

  const cartCount = useMemo(() => cart.reduce((a, it) => a + it.qty, 0), [cart])
  const grandTotal = useMemo(() => sellableSubtotal + (shipping?.price || 0), [sellableSubtotal, shipping])
  const canCheckout = cartCount > 0

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  // 🎁 Regalo automático si subtotal (sin envío) > 50
  useEffect(() => {
    const qualifies = sellableSubtotal > GIFT_THRESHOLD
    const hasGift = cart.some((x) => x.id === GIFT_ID && x.gift)

    if (qualifies && !hasGift) {
      setCart((prev) => [
        ...prev,
        { id: GIFT_ID, name: "EXFOLIANTE TRAVEL (BONIFICADO)", price: 0, qty: 1, gift: true },
      ])
      setToast({ type: "ok", msg: "🎁 Se agregó Exfoliante Travel bonificado (subtotal > $50)" })
    }

    if (!qualifies && hasGift) {
      setCart((prev) => prev.filter((x) => !(x.id === GIFT_ID && x.gift)))
      setToast({ type: "ok", msg: "🎁 Se quitó el bonificado (subtotal ≤ $50)" })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellableSubtotal])

  const addToCart = (productId) => {
    const p = products.find((x) => x.id === productId)
    if (!p) return
    if (p.giftOnly) {
      setToast({ type: "err", msg: `Este item es bonificado en compras > ${moneyUSD(GIFT_THRESHOLD)} (sin envío).` })
      return
    }

    setCart((prev) => {
      const found = prev.find((it) => it.id === p.id && !it.gift)
      if (found) return prev.map((it) => (it.id === p.id && !it.gift ? { ...it, qty: it.qty + 1 } : it))
      return [...prev, { id: p.id, name: p.name, price: p.price, qty: 1 }]
    })
    setToast({ type: "ok", msg: "Agregado al carrito" })
  }

  const decFromCart = (productId) => {
    if (productId === GIFT_ID) return
    setCart((prev) => {
      const it = prev.find((x) => x.id === productId && !x.gift)
      if (!it) return prev
      if (it.qty <= 1) return prev.filter((x) => !(x.id === productId && !x.gift))
      return prev.map((x) => (x.id === productId && !x.gift ? { ...x, qty: x.qty - 1 } : x))
    })
  }

  const incFromCart = (productId) => {
    if (productId === GIFT_ID) return
    setCart((prev) => prev.map((x) => (x.id === productId && !x.gift ? { ...x, qty: x.qty + 1 } : x)))
  }

  const removeFromCart = (productId) => {
    if (productId === GIFT_ID) return
    setCart((prev) => prev.filter((x) => !(x.id === productId && !x.gift)))
  }

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const validateCustomer = () => {
    const e = {}
    const required = ["fullName", "cedula", "email", "address", "city", "phone"]
    required.forEach((k) => {
      if (!String(customer[k] || "").trim()) e[k] = "Campo obligatorio"
    })
    if (customer.email && !/^\S+@\S+\.\S+$/.test(customer.email)) e.email = "Email inválido"
    if (customer.phone && String(customer.phone).replace(/\D/g, "").length < 8) e.phone = "Teléfono inválido"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // PayPhone: Próximamente (deshabilitado)
  const PAYPHONE_ENABLED = false

  const handlePayphone = () => {
    const ok = validateCustomer()
    if (!ok) return
    alert(`PayPhone (demo): cobrar ${moneyUSD(grandTotal)}\n\nLuego lo conectamos PRO.`)
  }

  const copyBank = async () => {
    const text = [
      `Banco: ${BANK.banco}`,
      `${BANK.tipo}: ${BANK.cuenta}`,
      `Empresa: ${BANK.empresa}`,
      `RUC: ${BANK.ruc}`,
      `Mail: ${BANK.mail}`,
      `Tel: ${BANK.telefono}`,
    ].join("\n")
    try {
      await navigator.clipboard.writeText(text)
      setToast({ type: "ok", msg: "Cuenta copiada" })
    } catch {
      setToast({ type: "err", msg: "No pude copiar. Copiá manualmente." })
    }
  }

  const sendWhatsApp = () => {
    const ok = validateCustomer()
    if (!ok) return
    const msg = buildWhatsAppMessage({
      items: cart,
      shippingLabel: shipping.label,
      shippingPrice: shipping.price,
      grandTotal,
      subtotal: sellableSubtotal,
      customer,
    })
    window.open(`https://wa.me/${BRAND.whatsapp}?text=${msg}`, "_blank", "noopener,noreferrer")
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,241,248,1)_0%,_rgba(255,255,255,1)_42%,_rgba(248,250,252,1)_100%)] text-slate-900">
      {/* glow superior suave */}
      <div className="pointer-events-none fixed inset-x-0 top-[-170px] h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(244,114,182,0.25),_rgba(245,158,11,0.12),_transparent_70%)] blur-2xl" />

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-amber-100/60 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <button className="group flex items-center gap-3" onClick={() => scrollTo("inicio")} aria-label="Ir a inicio">
            <div className="relative h-10 w-10 rounded-2xl bg-[linear-gradient(135deg,_#fce7f3,_#fff7ed,_#e2e8f0)] border border-amber-200/70 shadow-sm grid place-items-center overflow-hidden">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-[radial-gradient(circle_at_30%_30%,_rgba(244,114,182,0.25),_transparent_60%)]" />
              <span className="relative text-sm font-extrabold text-slate-700">BP</span>
            </div>
            <div className="text-left leading-tight">
              <div className="text-lg font-extrabold tracking-tight">
                <span className="bg-[linear-gradient(90deg,_#be185d,_#b45309,_#64748b)] bg-clip-text text-transparent">
                  {BRAND.name}
                </span>
              </div>
              <div className="hidden sm:block text-[11px] text-slate-500">{BRAND.tagline}</div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
            <button className="hover:text-rose-700 transition" onClick={() => scrollTo("productos")}>
              Productos
            </button>
            <button className="hover:text-rose-700 transition" onClick={() => scrollTo("contacto")}>
              Contacto
            </button>

            {/* ✅ Instagram (desktop) */}
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white px-4 py-2 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
              aria-label="Abrir Instagram"
              title="Instagram"
            >
              Instagram <span className="text-slate-400">↗</span>
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* ✅ Instagram (mobile) */}
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="md:hidden rounded-2xl border border-amber-200/70 bg-white px-3 py-2 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
              aria-label="Instagram"
              title="Instagram"
            >
              IG
            </a>

            <button
              onClick={() => setCartOpen(true)}
              className="relative rounded-2xl border border-amber-200/70 bg-white px-4 py-2 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
            >
              Carrito
              <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-600 px-2 text-xs font-extrabold text-white">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="inicio" className="mx-auto max-w-6xl px-4 pt-10 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/70 px-3 py-1 text-xs font-bold text-slate-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Envíos Ecuador • Transferencia disponible • PayPhone pronto
            </div>

            {/* TITULO MEJORADO */}
            <h1 className="mt-5 text-4xl sm:text-6xl font-black tracking-tight text-slate-900 leading-[1.02]">
              Rutinas capilares{" "}
              <span className="bg-[linear-gradient(90deg,_#be185d,_#f59e0b,_#94a3b8)] bg-clip-text text-transparent">
                premium
              </span>{" "}
              que se sienten suaves, seguras y elegantes
            </h1>

            <p className="mt-4 text-lg text-slate-600 leading-relaxed">
              Kits/promos destacados arriba. 🎁{" "}
              <span className="font-extrabold text-slate-800">Regalo:</span> Exfoliante Travel bonificado en compras{" "}
              <span className="font-extrabold text-slate-800">mayores a {moneyUSD(GIFT_THRESHOLD)}</span> (sin envío).
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => scrollTo("productos")}
                className="rounded-2xl bg-[linear-gradient(135deg,_#be185d,_#f59e0b)] px-6 py-3 text-sm font-extrabold text-white shadow-md hover:shadow-lg transition"
              >
                Ver productos
              </button>
              <button
                onClick={() => setCartOpen(true)}
                className="rounded-2xl border border-amber-200/70 bg-white px-6 py-3 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
              >
                Abrir carrito
              </button>
            </div>

            {/* mini trust row */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <TrustPill title="Sin siliconas" subtitle="sensación liviana" />
              <TrustPill title="Línea Botánica" subtitle="rutina consciente" />
              <TrustPill title="Envíos Ecuador" subtitle="opciones simples" />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[30px] border border-amber-200/60 bg-white shadow-md">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,_rgba(244,114,182,0.18),_transparent_55%),radial-gradient(circle_at_70%_40%,_rgba(245,158,11,0.14),_transparent_55%)]" />

              {/* ✅ HERO con objectPosition configurable */}
              <img
                src={getImageForId(kits[0]?.id || regulars[0]?.id || "fallback")}
                alt="BalancePH6"
                className="relative w-full h-[440px] object-cover"
                style={{ objectPosition: getObjectPositionForId(kits[0]?.id || regulars[0]?.id || "") }}
              />

              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white/90 via-white/35 to-transparent">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">Kits & Promos primero</div>
                    <div className="text-xs text-slate-600">Elegí la rutina ideal y completá tus datos de envío.</div>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-3 py-1 text-xs font-extrabold text-rose-700 shadow-sm">
                    <SparkleIcon />
                    Premium
                  </div>
                </div>
              </div>
            </div>

            {/* micro note */}
            <div className="mt-3 text-xs text-slate-500">
              Tip: si una foto queda “cortada”, ajustamos su foco en <span className="font-bold">IMAGE_FOCUS</span>.
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="productos" className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Catálogo</h2>
            <p className="mt-2 text-sm text-slate-600">
              🎁 Exfoliante Travel se bonifica si subtotal (sin envío) &gt; {moneyUSD(GIFT_THRESHOLD)}.
            </p>
          </div>
        </div>

        {/* KITS ROW (estética premium) */}
        {kits.length > 0 && (
          <>
            <div className="mt-7 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Kits & Promociones</h3>
              <div className="text-xs text-slate-500">Destacados</div>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {kits.map((p, idx) => (
                <ProductCard key={p.id} p={p} onAdd={() => addToCart(p.id)} variant="kit" kitRank={idx} />
              ))}
            </div>
          </>
        )}

        {/* REGULAR PRODUCTS */}
        <div className="mt-10 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900">Productos</h3>
          <div className="text-xs text-slate-500">{regulars.length} opciones</div>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {regulars.map((p) => (
            <ProductCard key={p.id} p={p} onAdd={() => addToCart(p.id)} variant={p.giftOnly ? "gift" : "default"} />
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contacto" className="mx-auto max-w-6xl px-4 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-[30px] border border-amber-100/80 bg-white/70 p-6 sm:p-8 shadow-sm">
            <h3 className="text-2xl font-extrabold text-slate-900">Contacto</h3>
            <p className="mt-2 text-sm text-slate-600">
              Para pedidos y asesoría: WhatsApp o email. También podés pagar por transferencia.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <InfoCard label="Email" value={BANK.mail} />
              <InfoCard label="Teléfono" value={BANK.telefono} />

              <div className="rounded-2xl border border-amber-100/70 bg-white p-4 sm:col-span-2">
                <div className="text-xs font-bold text-slate-500">Cuenta para Transferencias</div>
                <div className="mt-2 text-sm text-slate-700 leading-relaxed">
                  <div>
                    <span className="font-bold">Banco:</span> {BANK.banco}
                  </div>
                  <div>
                    <span className="font-bold">Cuenta Corriente:</span> {BANK.cuenta}
                  </div>
                  <div>
                    <span className="font-bold">Empresa:</span> {BANK.empresa}
                  </div>
                  <div>
                    <span className="font-bold">RUC:</span> {BANK.ruc}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      onClick={async () => {
                        const text = [
                          `Banco: ${BANK.banco}`,
                          `Cuenta Corriente: ${BANK.cuenta}`,
                          `Empresa: ${BANK.empresa}`,
                          `RUC: ${BANK.ruc}`,
                          `Mail: ${BANK.mail}`,
                          `Tel: ${BANK.telefono}`,
                        ].join("\n")
                        try {
                          await navigator.clipboard.writeText(text)
                          setToast({ type: "ok", msg: "Cuenta copiada" })
                        } catch {
                          setToast({ type: "err", msg: "No pude copiar. Copiá manualmente." })
                        }
                      }}
                      className="rounded-full border border-amber-200/70 bg-white px-4 py-2 text-xs font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
                    >
                      Copiar datos
                    </button>

                    {/* ✅ Instagram */}
                    <a
                      href={BRAND.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-800 shadow-sm hover:shadow-md transition"
                    >
                      Ver Instagram ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[30px] border border-amber-100/80 bg-white/70 p-6 sm:p-8 shadow-sm">
            <h3 className="text-xl font-extrabold text-slate-900">¿Listo para comprar?</h3>
            <p className="mt-2 text-sm text-slate-600">Armá tu carrito y completá tus datos de envío para pagar.</p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={() => setCartOpen(true)}
                className="rounded-2xl bg-[linear-gradient(135deg,_#be185d,_#f59e0b)] px-6 py-3 text-sm font-extrabold text-white shadow-md hover:shadow-lg transition"
              >
                Abrir carrito
              </button>
              <a
                href={`https://wa.me/${BRAND.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="text-center rounded-2xl border border-amber-200/70 bg-white px-6 py-3 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
              >
                Hablar por WhatsApp
              </a>

              {/* ✅ Instagram */}
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-3 text-sm font-extrabold text-rose-800 shadow-sm hover:shadow-md transition"
              >
                Ver Instagram ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2">
          <div
            className={classNames(
              "rounded-2xl border px-4 py-2 text-sm font-extrabold shadow-md backdrop-blur-xl",
              toast.type === "ok"
                ? "border-amber-200/80 bg-white/90 text-slate-800"
                : "border-rose-200/80 bg-white/90 text-rose-700"
            )}
          >
            {toast.msg}
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      <div
        className={classNames("fixed inset-0 z-50 transition", cartOpen ? "pointer-events-auto" : "pointer-events-none")}
        aria-hidden={!cartOpen}
      >
        <div
          className={classNames("absolute inset-0 bg-black/30 transition-opacity", cartOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setCartOpen(false)}
        />
        <aside
          className={classNames(
            "absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl transition-transform",
            cartOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="flex items-center justify-between border-b border-amber-100/70 p-4">
            <div>
              <div className="text-lg font-extrabold">Tu carrito</div>
              <div className="text-xs text-slate-500">{cartCount} ítem(s)</div>
            </div>
            <button
              onClick={() => setCartOpen(false)}
              className="rounded-xl border border-amber-200/80 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 shadow-sm hover:shadow-md transition"
            >
              Cerrar
            </button>
          </div>

          <div className="p-4 space-y-4 overflow-auto h-[calc(100%-250px)]">
            {cart.length === 0 ? (
              <div className="rounded-2xl border border-amber-100/70 bg-white p-4 text-sm text-slate-600">
                Tu carrito está vacío. Agregá productos desde el catálogo.
              </div>
            ) : (
              <>
                {cart.map((it) => {
                  const isGift = it.id === GIFT_ID && it.gift === true
                  return (
                    <div
                      key={`${it.id}-${isGift ? "gift" : "sell"}`}
                      className={classNames(
                        "rounded-2xl border bg-white p-4",
                        isGift ? "border-rose-200/70 bg-rose-50/40" : "border-amber-100/70"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-extrabold text-slate-900">
                            {it.name} {isGift ? <span className="ml-2 text-xs text-rose-700">BONIFICADO</span> : null}
                          </div>
                          {!isGift ? (
                            <div className="text-sm text-slate-600">{moneyUSD(it.price)} c/u</div>
                          ) : (
                            <div className="text-sm text-slate-600">
                              Se agrega automáticamente por compras &gt; {moneyUSD(GIFT_THRESHOLD)} (sin envío).
                            </div>
                          )}
                        </div>

                        {!isGift ? (
                          <button
                            onClick={() => removeFromCart(it.id)}
                            className="text-sm font-extrabold text-rose-700 hover:text-rose-800"
                          >
                            Quitar
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        {!isGift ? (
                          <div className="inline-flex items-center rounded-xl border border-amber-100/70 bg-white">
                            <button
                              onClick={() => decFromCart(it.id)}
                              className="px-3 py-2 text-lg font-extrabold text-slate-700 hover:text-slate-900"
                            >
                              –
                            </button>
                            <div className="px-3 py-2 text-sm font-extrabold text-slate-900">{it.qty}</div>
                            <button
                              onClick={() => incFromCart(it.id)}
                              className="px-3 py-2 text-lg font-extrabold text-slate-700 hover:text-slate-900"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs font-extrabold text-slate-600">Cantidad fija: 1</div>
                        )}

                        <div className="text-sm font-extrabold text-slate-900">
                          {isGift ? "BONIFICADO" : moneyUSD(it.qty * it.price)}
                        </div>
                      </div>
                    </div>
                  )
                })}

                <div className="rounded-2xl border border-amber-100/70 bg-white p-4">
                  <div className="text-sm font-extrabold text-slate-900">Envío</div>
                  <div className="mt-3 space-y-2">
                    {SHIPPING_OPTIONS.map((s) => {
                      const active = s.id === shippingId
                      return (
                        <button
                          key={s.id}
                          onClick={() => setShippingId(s.id)}
                          className={classNames(
                            "w-full flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-extrabold transition",
                            active
                              ? "border-rose-200 bg-rose-50 text-rose-800"
                              : "border-amber-100/70 bg-white text-slate-800 hover:bg-slate-50"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className={classNames(
                                "h-5 w-5 rounded-full border grid place-items-center",
                                active ? "border-rose-300 bg-white" : "border-slate-200 bg-white"
                              )}
                            >
                              {active ? <span className="text-rose-600 text-xs">✓</span> : null}
                            </span>
                            {s.label}
                          </span>
                          <span>{moneyUSD(s.price)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="p-4 border-t border-amber-100/70 bg-white">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 font-semibold">Subtotal (sin envío)</span>
              <span className="font-extrabold text-slate-900">{moneyUSD(sellableSubtotal)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-sm">
              <span className="text-slate-600 font-semibold">Envío ({shipping.label})</span>
              <span className="font-extrabold text-slate-900">{moneyUSD(shipping.price)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-slate-700 font-extrabold">Total</span>
              <span className="text-lg font-extrabold text-slate-900">{moneyUSD(grandTotal)}</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2">
              <button
                onClick={() => {
                  if (!canCheckout) return
                  setCheckoutOpen(true)
                  setCartOpen(false)
                }}
                disabled={!canCheckout}
                className={classNames(
                  "rounded-2xl px-5 py-3 text-sm font-extrabold shadow-md transition",
                  canCheckout
                    ? "bg-[linear-gradient(135deg,_#be185d,_#f59e0b)] text-white hover:shadow-lg"
                    : "bg-slate-200 text-slate-500 cursor-not-allowed"
                )}
              >
                Checkout
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* CHECKOUT MODAL */}
      <div
        className={classNames("fixed inset-0 z-50 transition", checkoutOpen ? "pointer-events-auto" : "pointer-events-none")}
        aria-hidden={!checkoutOpen}
      >
        <div
          className={classNames("absolute inset-0 bg-black/30 transition-opacity", checkoutOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setCheckoutOpen(false)}
        />
        <div
          className={classNames(
            "absolute left-1/2 top-1/2 w-[min(920px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-[30px] border border-amber-200/70 bg-white shadow-2xl transition",
            checkoutOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"
          )}
        >
          <div className="flex items-center justify-between border-b border-amber-100/70 p-5">
            <div>
              <div className="text-xl font-extrabold text-slate-900">Checkout</div>
              <div className="text-xs text-slate-500">Datos de envío (obligatorios) + método de pago</div>
            </div>
            <button
              onClick={() => setCheckoutOpen(false)}
              className="rounded-xl border border-amber-200/80 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 shadow-sm hover:shadow-md transition"
            >
              Cerrar
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            <div className="lg:col-span-7 p-5">
              <div className="text-sm font-extrabold text-slate-900">Datos para envío</div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Nombre y apellido" value={customer.fullName} onChange={(v) => setCustomer((p) => ({ ...p, fullName: v }))} error={errors.fullName} />
                <Field label="Cédula" value={customer.cedula} onChange={(v) => setCustomer((p) => ({ ...p, cedula: v }))} error={errors.cedula} />
                <Field label="Email" type="email" value={customer.email} onChange={(v) => setCustomer((p) => ({ ...p, email: v }))} error={errors.email} />
                <Field label="Teléfono" value={customer.phone} onChange={(v) => setCustomer((p) => ({ ...p, phone: v }))} error={errors.phone} />
                <Field className="sm:col-span-2" label="Domicilio" value={customer.address} onChange={(v) => setCustomer((p) => ({ ...p, address: v }))} error={errors.address} />
                <Field className="sm:col-span-2" label="Ciudad" value={customer.city} onChange={(v) => setCustomer((p) => ({ ...p, city: v }))} error={errors.city} />
                <Field className="sm:col-span-2" label="Observaciones (opcional)" optional value={customer.notes} onChange={(v) => setCustomer((p) => ({ ...p, notes: v }))} error={errors.notes} />
              </div>

              <div className="mt-5 rounded-2xl border border-amber-100/70 bg-white p-4">
                <div className="text-sm font-extrabold text-slate-900">Resumen</div>
                <div className="mt-2 text-sm text-slate-700">
                  Subtotal (sin envío): <span className="font-extrabold">{moneyUSD(sellableSubtotal)}</span>
                </div>
                <div className="mt-1 text-sm text-slate-700">
                  Envío ({shipping.label}): <span className="font-extrabold">{moneyUSD(shipping.price)}</span>
                </div>
                <div className="mt-2 text-base text-slate-900">
                  Total: <span className="font-extrabold">{moneyUSD(grandTotal)}</span>
                </div>
                {sellableSubtotal > GIFT_THRESHOLD ? (
                  <div className="mt-2 text-sm font-extrabold text-rose-700">🎁 Incluye Exfoliante Travel bonificado</div>
                ) : (
                  <div className="mt-2 text-xs text-slate-500">
                    🎁 Bonificado si subtotal (sin envío) supera {moneyUSD(GIFT_THRESHOLD)}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-amber-100/70 p-5">
              <div className="rounded-2xl border border-amber-100/70 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-extrabold text-slate-900">Método de pago</div>
                  <div className="rounded-full border border-amber-200/70 bg-white px-3 py-1 text-[11px] font-extrabold text-slate-700">
                    Pago en USD
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2">
                  {/* PAYPHONE - PRÓXIMAMENTE */}
                  <button
                    onClick={PAYPHONE_ENABLED ? handlePayphone : undefined}
                    disabled={!PAYPHONE_ENABLED}
                    className={classNames(
                      "relative rounded-2xl px-5 py-3 text-sm font-extrabold shadow-md transition text-left",
                      PAYPHONE_ENABLED
                        ? "bg-[linear-gradient(135deg,_#64748b,_#be185d)] text-white hover:shadow-lg"
                        : "bg-slate-200 text-slate-500 cursor-not-allowed"
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div>Pagar con PayPhone</div>
                        <div className="mt-1 text-xs font-bold opacity-90">Próximamente</div>
                      </div>
                      <span className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-extrabold text-slate-700">
                        Próximamente
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      const ok = validateCustomer()
                      if (!ok) return
                      setBankModalOpen(true)
                    }}
                    className="rounded-2xl border border-amber-200/70 bg-white px-5 py-3 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
                  >
                    Transferencia bancaria
                  </button>

                  <button
                    onClick={() => {
                      const ok = validateCustomer()
                      if (!ok) return
                      const msg = buildWhatsAppMessage({
                        items: cart,
                        shippingLabel: shipping.label,
                        shippingPrice: shipping.price,
                        grandTotal,
                        subtotal: sellableSubtotal,
                        customer,
                      })
                      window.open(`https://wa.me/${BRAND.whatsapp}?text=${msg}`, "_blank", "noopener,noreferrer")
                    }}
                    className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-extrabold text-rose-800 shadow-sm hover:shadow-md transition"
                  >
                    Enviar pedido por WhatsApp
                  </button>
                </div>
              </div>

              <div className="mt-4 text-xs text-slate-500">
                * Para avanzar con cualquier método, los datos de envío deben estar completos.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BANK TRANSFER MODAL */}
      <div
        className={classNames("fixed inset-0 z-[60] transition", bankModalOpen ? "pointer-events-auto" : "pointer-events-none")}
        aria-hidden={!bankModalOpen}
      >
        <div
          className={classNames("absolute inset-0 bg-black/30 transition-opacity", bankModalOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setBankModalOpen(false)}
        />
        <div
          className={classNames(
            "absolute left-1/2 top-1/2 w-[min(640px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-[30px] border border-amber-200/70 bg-white shadow-2xl transition",
            bankModalOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"
          )}
        >
          <div className="flex items-center justify-between border-b border-amber-100/70 p-5">
            <div>
              <div className="text-xl font-extrabold text-slate-900">Transferencia bancaria</div>
              <div className="text-xs text-slate-500">Copiá los datos y enviá el pedido por WhatsApp</div>
            </div>
            <button
              onClick={() => setBankModalOpen(false)}
              className="rounded-xl border border-amber-200/80 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 shadow-sm hover:shadow-md transition"
            >
              Cerrar
            </button>
          </div>

          <div className="p-5">
            <div className="rounded-2xl border border-amber-100/70 bg-white p-4 text-sm text-slate-700 leading-relaxed">
              <div><span className="font-extrabold">Banco:</span> {BANK.banco}</div>
              <div><span className="font-extrabold">Cuenta Corriente:</span> {BANK.cuenta}</div>
              <div><span className="font-extrabold">Mail:</span> {BANK.mail}</div>
              <div><span className="font-extrabold">Empresa:</span> {BANK.empresa}</div>
              <div><span className="font-extrabold">RUC:</span> {BANK.ruc}</div>
              <div><span className="font-extrabold">Tel:</span> {BANK.telefono}</div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={copyBank}
                className="rounded-2xl border border-amber-200/70 bg-white px-5 py-3 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow-md transition"
              >
                Copiar cuenta
              </button>
              <button
                onClick={() => {
                  setBankModalOpen(false)
                  setCheckoutOpen(true)
                }}
                className="rounded-2xl bg-[linear-gradient(135deg,_#be185d,_#f59e0b)] px-5 py-3 text-sm font-extrabold text-white shadow-md hover:shadow-lg transition"
              >
                Volver al checkout
              </button>
            </div>

            <div className="mt-4 text-xs text-slate-500">
              Sugerencia: luego del pago, enviá el comprobante por WhatsApp junto con tu pedido.
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-amber-100/70 bg-white/60">
        <div className="mx-auto max-w-6xl px-4 py-8 text-xs text-slate-500 flex flex-col sm:flex-row gap-2 items-center justify-between">
          <div>© {new Date().getFullYear()} {BRAND.name} • Ecuador</div>
          <div className="flex items-center gap-3">
            <a className="hover:text-rose-700 font-semibold" href={`mailto:${BANK.mail}`}>{BANK.mail}</a>
            <span className="text-slate-300">•</span>
            <a className="hover:text-rose-700 font-semibold" href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
            <span className="text-slate-300">•</span>
            <a className="hover:text-rose-700 font-semibold" href={BRAND.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ======= UI COMPONENTS ======= */

function TrustPill({ title, subtitle }) {
  return (
    <div className="rounded-2xl border border-amber-100/80 bg-white/70 p-4 shadow-sm">
      <div className="text-sm font-extrabold text-slate-900">{title}</div>
      <div className="text-xs text-slate-600">{subtitle}</div>
    </div>
  )
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-amber-100/70 bg-white p-4">
      <div className="text-xs font-bold text-slate-500">{label}</div>
      <div className="mt-1 font-extrabold text-slate-900">{value}</div>
    </div>
  )
}

/**
 * ProductCard:
 * - Fotos: más consistentes (ratio fijo + recorte suave + marco)
 * - Kits: marco champagne + badge + borde glow
 * - Gift: estética "regalo" + botón deshabilitado
 */
function ProductCard({ p, onAdd, variant = "default", kitRank = 0 }) {
  const isGiftOnly = p.giftOnly
  const hasPrice = typeof p.price === "number"
  const img = getImageForId(p.id)

  const isKit = variant === "kit"
  const isGift = variant === "gift"

  const kitAccent =
    kitRank === 0 ? "from-rose-600 to-amber-500" : kitRank === 1 ? "from-amber-600 to-slate-500" : "from-rose-600 to-slate-500"

  const objectPosition = getObjectPositionForId(p.id)

  return (
    <div
      className={classNames(
        "group rounded-[28px] border bg-white/75 shadow-sm transition overflow-hidden",
        isKit ? "border-amber-200/80 shadow-md hover:shadow-lg" : "border-amber-100/80 hover:shadow-md",
        isGift ? "border-rose-200/80 bg-rose-50/30" : ""
      )}
    >
      {/* TOP ACCENT (kits) */}
      {isKit ? (
        <div className={classNames("h-1.5 w-full bg-[linear-gradient(90deg,var(--tw-gradient-stops))]", kitAccent)} />
      ) : null}

      {/* IMAGE (mejor encuadre) */}
      <div className="relative p-3">
        <div
          className={classNames(
            "relative overflow-hidden rounded-[22px] border bg-white",
            isKit ? "border-amber-200/80" : isGift ? "border-rose-200/70" : "border-slate-100"
          )}
        >
          <img
            src={img}
            alt={p.name}
            className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            style={{ objectPosition }}
          />
          <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-[radial-gradient(circle_at_30%_20%,_rgba(244,114,182,0.14),_transparent_55%),radial-gradient(circle_at_70%_40%,_rgba(245,158,11,0.10),_transparent_55%)]" />
        </div>

        {/* BADGES */}
        <div className="absolute left-5 top-5 flex gap-2">
          {isKit ? (
            <div className="rounded-full border border-amber-200/80 bg-white/90 px-3 py-1 text-[11px] font-extrabold text-rose-700 shadow-sm">
              KIT / PROMO
            </div>
          ) : null}

          {isGiftOnly ? (
            <div className="rounded-full border border-rose-200/80 bg-white/90 px-3 py-1 text-[11px] font-extrabold text-rose-700 shadow-sm">
              REGALO
            </div>
          ) : null}
        </div>

        {isKit && p.highlight ? (
          <div className="absolute right-5 top-5 rounded-full bg-white/90 border border-amber-200/80 px-3 py-1 text-[11px] font-extrabold text-slate-700 shadow-sm">
            {p.highlight}
          </div>
        ) : null}
      </div>

      {/* CONTENT */}
      <div className="px-5 pb-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-lg font-black text-slate-900 tracking-tight">{p.name}</div>
            <div className="text-sm font-semibold text-slate-600">{p.subtitle}</div>
          </div>

          <div className="text-right">
            {isGiftOnly ? (
              <>
                <div className="text-lg font-black text-rose-700">BONO</div>
                <div className="text-[11px] text-slate-500">sin precio</div>
              </>
            ) : (
              <>
                <div className="text-lg font-black text-slate-900">{moneyUSD(p.price)}</div>
                <div className="text-[11px] text-slate-500">USD</div>
              </>
            )}
          </div>
        </div>

        {!!p.bullets?.length && (
          <ul className="mt-3 space-y-1 text-sm text-slate-600">
            {p.bullets.slice(0, 3).map((b, i) => (
              <li key={i} className="flex gap-2">
                <span className={classNames("mt-[6px] h-1.5 w-1.5 rounded-full", isKit ? "bg-amber-500" : "bg-rose-500")} />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={onAdd}
            disabled={isGiftOnly || !hasPrice}
            className={classNames(
              "flex-1 rounded-2xl px-4 py-2.5 text-sm font-extrabold shadow-md transition",
              isGiftOnly
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-[linear-gradient(135deg,_#be185d,_#f59e0b)] text-white hover:shadow-lg"
            )}
          >
            {isGiftOnly ? `Se bonifica > ${moneyUSD(GIFT_THRESHOLD)}` : "Agregar al carrito"}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, error, type = "text", className = "", optional = false }) {
  return (
    <label className={classNames("block", className)}>
      <div className="flex items-center justify-between">
        <div className="text-xs font-extrabold text-slate-700">
          {label} {!optional ? <span className="text-rose-600">*</span> : null}
        </div>
        {error ? <div className="text-[11px] font-extrabold text-rose-600">{error}</div> : null}
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={classNames(
          "mt-1 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition",
          error ? "border-rose-300 focus:border-rose-400" : "border-amber-100/80 focus:border-amber-200"
        )}
        placeholder={optional ? "Opcional" : ""}
      />
    </label>
  )
}
