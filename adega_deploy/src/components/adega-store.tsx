"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

type StoreSettings = {
  storeName: string;
  tagline: string;
  aboutText: string;
  whatsapp: string;
  phone: string;
  instagramUrl: string;
  address: string;
  city: string;
  openingHours: string;
  deliveryMessage: string;
};

type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  imageUrl: string;
  badge: string | null;
  active: boolean;
  featured: boolean;
  isExample: boolean;
  sortOrder: number;
  createdAt?: string;
};

type ProductInput = {
  name: string;
  description: string;
  category: string;
  price: string;
  imageUrl: string;
  badge: string;
  active: boolean;
  featured: boolean;
  sortOrder: number;
};

type CartItem = { product: Product; quantity: number };
type ToastState = { message: string; action?: "admin" };
type CategoryFilter = "Todos" | string;

const INITIAL_SETTINGS: StoreSettings = {
  storeName: "Adega do Teu Pai",
  tagline: "Vinhos para brindar, frios para compartilhar. Escolha seus favoritos e fale direto com a gente.",
  aboutText: "Uma seleção especial de vinhos e sabores para transformar encontros simples em bons momentos.",
  whatsapp: "",
  phone: "",
  instagramUrl: "",
  address: "",
  city: "",
  openingHours: "Consulte nossos horários pelo WhatsApp.",
  deliveryMessage: "Consulte disponibilidade, entrega e formas de pagamento pelo WhatsApp.",
};

const EMPTY_PRODUCT: ProductInput = {
  name: "",
  description: "",
  category: "Vinhos",
  price: "",
  imageUrl: "",
  badge: "",
  active: true,
  featured: false,
  sortOrder: 0,
};

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatMoney = (value: string | number) => currency.format(Number(value) || 0);

const iconShapes: Record<string, ReactNode> = {
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  arrowUpRight: <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
  bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  chevron: <><path d="m6 9 6 6 6-6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  close: <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></>,
  edit: <><path d="m15 5 4 4" /><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z" /></>,
  heart: <><path d="M20.8 8.8c0 5.5-8.8 11-8.8 11s-8.8-5.5-8.8-11a4.8 4.8 0 0 1 8.8-2.4 4.8 4.8 0 0 1 8.8 2.4Z" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v3" /></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15" /><path d="M15 6v15" /></>,
  menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
  minus: <><path d="M5 12h14" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  store: <><path d="M3 10h18l-1.4-6H4.4L3 10Z" /><path d="M5 10v10h14V10" /><path d="M9 20v-6h6v6" /></>,
  trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 15H6L5 6" /><path d="M10 11v5M14 11v5" /></>,
  upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M4 20h16" /></>,
  wine: <><path d="M8 3h8l-1 8a3 3 0 0 1-6 0L8 3Z" /><path d="M12 14v7" /><path d="M8 21h8" /><path d="M9 8h6" /></>,
  whatsapp: <><path d="M20.3 11.8a8.3 8.3 0 0 1-12.3 7.3L4 20l1-3.8a8.3 8.3 0 1 1 15.3-4.4Z" /><path d="M9 8.5c.5 2.4 2.1 4.1 4.5 5l1.2-1.1 2 .9c.2.1.3.3.2.5-.4 1.4-1.5 2-2.8 1.7-3.6-.8-6.6-3.8-7.4-7.4-.3-1.3.3-2.4 1.7-2.8.2-.1.4 0 .5.2l.9 2L9 8.5Z" /></>,
  sparkle: <><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
  phone: <><path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-5-2-2 2c-3-1-5-3-6-6l2-2-3-5Z" /></>,
};

function Icon({ name, size = 18, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconShapes[name] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}

function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function normalizedWhatsapp(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return digits.length <= 11 ? `55${digits}` : digits;
}

function displayWhatsapp(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("55") && digits.length === 13) {
    return `+55 (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9)}`;
  }
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return value;
}

export default function AdegaStore({ initialSettings, initialProducts }: { initialSettings: StoreSettings; initialProducts: Product[] }) {
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("Todos");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  const loadStore = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/store", { cache: "no-store" });
      const data = (await response.json()) as { settings?: StoreSettings; products?: Product[]; error?: string };
      if (!response.ok) throw new Error(data.error || "A loja não está disponível agora.");
      const nextProducts = Array.isArray(data.products) ? data.products : [];
      if (data.settings) setSettings({ ...INITIAL_SETTINGS, ...data.settings });
      setProducts(nextProducts);
      setCart((current) => {
        const currentProducts = new Map(nextProducts.map((product) => [product.id, product]));
        return current.flatMap((item) => {
          const currentProduct = currentProducts.get(item.product.id);
          return currentProduct ? [{ ...item, product: currentProduct }] : [];
        });
      });
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Não foi possível carregar o catálogo.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const timer = window.setTimeout(() => {
      if (!mounted) return;
      try {
        const saved = window.localStorage.getItem("adega-do-teu-pai-cart");
        if (saved) {
          const parsed = JSON.parse(saved) as CartItem[];
          if (Array.isArray(parsed)) {
            const currentProducts = new Map(initialProducts.map((product) => [product.id, product]));
            setCart(parsed.flatMap((item) => {
              if (!item?.product?.id || !Number.isInteger(item.quantity) || item.quantity < 1) return [];
              const product = currentProducts.get(item.product.id);
              return product ? [{ product, quantity: item.quantity }] : [];
            }));
          }
        }
      } catch {
        try { window.localStorage.removeItem("adega-do-teu-pai-cart"); } catch { /* Storage is optional. */ }
      } finally {
        setCartLoaded(true);
      }
    }, 0);
    return () => { mounted = false; window.clearTimeout(timer); };
  }, [initialProducts]);

  useEffect(() => {
    if (!cartLoaded) return;
    try { window.localStorage.setItem("adega-do-teu-pai-cart", JSON.stringify(cart)); } catch { /* Storage is optional. */ }
  }, [cart, cartLoaded]);

  useEffect(() => () => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
  }, []);

  const notify = useCallback((message: string, action?: "admin") => {
    setToast({ message, action });
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 5400);
  }, []);

  const categories = useMemo(() => {
    const found = Array.from(new Set(products.map((product) => product.category).filter(Boolean)));
    return ["Todos", ...(found.length ? found : ["Vinhos", "Queijos", "Frios", "Combos"])] as CategoryFilter[];
  }, [products]);

  const visibleProducts = useMemo(() => {
    const query = normalizeSearch(search.trim());
    return products.filter((product) => {
      const matchesCategory = selectedCategory === "Todos" || product.category === selectedCategory;
      const matchesQuery = !query || normalizeSearch(`${product.name} ${product.description} ${product.category}`).includes(query);
      return matchesCategory && matchesQuery;
    }).sort((first, second) => Number(second.featured) - Number(first.featured) || first.sortOrder - second.sortOrder);
  }, [products, search, selectedCategory]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + Number(item.product.price) * item.quantity, 0);
  const hasExampleProducts = products.some((product) => product.isExample);

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) => item.product.id === product.id ? { ...item, product, quantity: item.quantity + 1 } : item);
      }
      return [...current, { product, quantity: 1 }];
    });
    notify(`${product.name} foi adicionado à sua sacola.`);
  }

  function changeQuantity(productId: string, delta: number) {
    setCart((current) => current
      .map((item) => item.product.id === productId ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  }

  function openWhatsApp(message: string) {
    const phone = normalizedWhatsapp(settings.whatsapp);
    if (!phone) {
      notify("O WhatsApp ainda não foi cadastrado. Informe o número oficial no painel da loja.", "admin");
      return;
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  function checkout() {
    if (!cart.length) return;
    const lines = cart.map((item) => `• ${item.quantity}x ${item.product.name} — ${formatMoney(Number(item.product.price) * item.quantity)}`);
    const message = [
      `Olá, ${settings.storeName}! Gostaria de consultar a disponibilidade deste pedido:`,
      "",
      ...lines,
      "",
      `Subtotal: ${formatMoney(cartTotal)}`,
      "",
      "Pode me ajudar com a entrega ou retirada?",
    ].join("\n");
    openWhatsApp(message);
  }

  function onToastAction() {
    setToast(null);
    setAdminOpen(true);
  }

  return (
    <main className="storefront">
      <div className="announcement-bar">
        <div className="announcement-inner">
          <span className="announcement-dot" />
          <span>Um bom vinho, bons frios e o melhor motivo: estar junto.</span>
          <span className="announcement-divider">·</span>
          <span>Pedidos direto com a adega</span>
        </div>
      </div>

      <header className="site-header">
        <div className="site-header-inner page-container">
          <a className="brand-lockup" href="#inicio" aria-label={`${settings.storeName} — início`} onClick={() => setMobileMenuOpen(false)}>
            <span className="brand-monogram"><Icon name="wine" size={26} /></span>
            <span className="brand-wordmark">
              <strong>{settings.storeName}</strong>
              <small>VINHOS · FRIOS · MOMENTOS</small>
            </span>
          </a>

          <nav className={`main-nav ${mobileMenuOpen ? "main-nav-open" : ""}`} aria-label="Navegação principal">
            <a href="#catalogo" onClick={() => setMobileMenuOpen(false)}>Catálogo</a>
            <a href="#sobre" onClick={() => setMobileMenuOpen(false)}>Nossa adega</a>
            <a href="#como-pedir" onClick={() => setMobileMenuOpen(false)}>Como pedir</a>
            <a href="#contato" onClick={() => setMobileMenuOpen(false)}>Contato</a>
          </nav>

          <div className="header-actions">
            <button className="admin-access-button" type="button" onClick={() => setAdminOpen(true)}>
              <Icon name="lock" size={16} />
              <span>Área do responsável</span>
            </button>
            <button className="cart-header-button" type="button" onClick={() => setCartOpen(true)} aria-label={`Abrir sacola, ${cartCount} itens`}>
              <Icon name="bag" size={19} />
              <span className="cart-header-label">Sacola</span>
              <span className="cart-count">{cartCount}</span>
            </button>
            <button className="mobile-menu-toggle" type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileMenuOpen}>
              <Icon name={mobileMenuOpen ? "close" : "menu"} size={21} />
            </button>
          </div>
        </div>
      </header>

      <section className="hero-section" id="inicio">
        <div className="hero-photo" aria-hidden="true" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="page-container hero-content">
          <div className="hero-copy">
            <p className="eyebrow eyebrow-light"><span /> VINHOS, FRIOS & BONS ENCONTROS</p>
            <h1>O sabor de estar<br /><em>bem acompanhado.</em></h1>
            <p className="hero-description">{settings.tagline}</p>
            <div className="hero-actions">
              <a className="button button-cream" href="#catalogo">Explorar a seleção <Icon name="arrow" size={17} /></a>
              <button className="button button-outline-light" type="button" onClick={() => openWhatsApp(`Olá! Gostaria de conhecer os produtos da ${settings.storeName}.`)}>
                <Icon name="whatsapp" size={17} /> Fale com a adega
              </button>
            </div>
            <div className="hero-footnote"><span className="hero-footnote-icon"><Icon name="sparkle" size={16} /></span> Escolha seus favoritos. A gente conversa por aqui.</div>
          </div>
          <div className="hero-stamp" aria-label="Vinhos, frios e bons momentos">
            <span className="stamp-top">BOM GOSTO</span>
            <Icon name="wine" size={31} />
            <span className="stamp-bottom">SEM CERIMÔNIA</span>
            <span className="stamp-star">✳</span>
          </div>
        </div>
        <div className="hero-scroll-cue"><span /> Um brinde aos bons momentos</div>
      </section>

      <section className="promise-strip" aria-label="O jeito da Adega do Teu Pai">
        <div className="page-container promise-grid">
          <div className="promise-item"><span className="promise-icon"><Icon name="wine" /></span><span><strong>Vinhos para descobrir</strong><small>Do brinde casual à ocasião especial</small></span></div>
          <span className="promise-separator" />
          <div className="promise-item"><span className="promise-icon"><Icon name="heart" /></span><span><strong>Frios para compartilhar</strong><small>Uma boa mesa começa nos detalhes</small></span></div>
          <span className="promise-separator" />
          <div className="promise-item"><span className="promise-icon"><Icon name="whatsapp" /></span><span><strong>Pedido sem complicação</strong><small>Converse direto com a adega</small></span></div>
        </div>
      </section>

      <section className="catalog-section" id="catalogo">
        <div className="page-container">
          <div className="section-heading catalog-heading">
            <div>
              <p className="eyebrow"><span /> A SELEÇÃO DA ADEGA</p>
              <h2>Seu próximo favorito<br />está <em>por aqui.</em></h2>
            </div>
            <div className="catalog-intro">
              <p>Encontre aquele rótulo para a noite ou monte uma mesa cheia de coisas boas. A escolha é sua.</p>
              <a className="text-link" href="#como-pedir">Como funciona <Icon name="arrowUpRight" size={15} /></a>
            </div>
          </div>

          <div className="catalog-toolbar">
            <div className="category-filters" role="group" aria-label="Filtrar por categoria">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`category-chip ${selectedCategory === category ? "category-chip-active" : ""}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category === "Todos" ? "Tudo" : category}
                </button>
              ))}
            </div>
            <label className="catalog-search">
              <Icon name="search" size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar um produto" aria-label="Buscar produtos" />
              {search && <button type="button" onClick={() => setSearch("")} aria-label="Limpar busca"><Icon name="close" size={15} /></button>}
            </label>
          </div>

          {hasExampleProducts && (
            <div className="demo-notice" role="note">
              <span className="demo-notice-mark"><Icon name="sparkle" size={16} /></span>
              <p><strong>Vitrine demonstrativa.</strong> Nomes, imagens e valores são exemplos para você editar no painel antes de divulgar a loja.</p>
              <button type="button" onClick={() => setAdminOpen(true)}>Editar vitrine <Icon name="arrow" size={15} /></button>
            </div>
          )}

          {loadError && (
            <div className="catalog-error" role="alert">
              <p>{loadError}</p>
              <button type="button" onClick={() => { setIsLoading(true); void loadStore(); }}>Tentar novamente</button>
            </div>
          )}

          <div className="product-grid">
            {isLoading && Array.from({ length: 4 }, (_, index) => <div className="product-skeleton" key={`skeleton-${index}`} />)}
            {!isLoading && visibleProducts.map((product) => <ProductCard product={product} key={product.id} onAdd={addToCart} />)}
          </div>

          {!isLoading && !loadError && visibleProducts.length === 0 && (
            <div className="empty-products">
              <span className="empty-products-icon"><Icon name="wine" size={28} /></span>
              <h3>{products.length ? "Não encontramos esse produto." : "A vitrine está sendo preparada."}</h3>
              <p>{products.length ? "Tente outra busca ou escolha uma categoria diferente." : "Cadastre os primeiros produtos pelo painel da loja."}</p>
              {products.length ? (
                <button type="button" className="button button-dark" onClick={() => { setSearch(""); setSelectedCategory("Todos"); }}>Ver todos os produtos</button>
              ) : (
                <button type="button" className="button button-dark" onClick={() => setAdminOpen(true)}>Abrir painel <Icon name="arrow" size={16} /></button>
              )}
            </div>
          )}

          <div className="catalog-footnote"><span /> Disponibilidade, valores finais e opções de entrega são confirmados diretamente com a adega.</div>
        </div>
      </section>

      <section className="story-section" id="sobre">
        <div className="page-container story-grid">
          <div className="story-image-frame">
            <img
              src="https://images.pexels.com/photos/33105772/pexels-photo-33105772.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=900"
              alt="Mesa posta com vinho e acompanhamentos para compartilhar"
              loading="lazy"
            />
            <div className="story-image-note"><Icon name="sparkle" size={18} /><span>Uma mesa boa<br /><strong>sempre aproxima.</strong></span></div>
            <span className="story-image-caption">A mesa fica melhor quando é compartilhada.</span>
          </div>
          <div className="story-copy">
            <p className="eyebrow"><span /> UM POUCO SOBRE NÓS</p>
            <h2>Mais do que escolher<br />uma garrafa: <em>criar o momento.</em></h2>
            <p className="story-body">{settings.aboutText}</p>
            <p className="story-body story-body-secondary">Uma taça servida sem pressa, uma boa conversa e algo gostoso para dividir. A gente acredita que os melhores encontros começam assim.</p>
            <a className="button button-dark" href="#catalogo">Conhecer a seleção <Icon name="arrow" size={17} /></a>
            <div className="story-signature"><span className="signature-line" /><span>Com carinho, {settings.storeName}</span></div>
          </div>
        </div>
      </section>

      <section className="how-section" id="como-pedir">
        <div className="page-container">
          <div className="section-heading how-heading">
            <div><p className="eyebrow eyebrow-light"><span /> DA NOSSA ADEGA ATÉ VOCÊ</p><h2>Bom gosto. <em>Sem complicação.</em></h2></div>
            <p>Escolha, converse, combine. O próximo passo é bem simples.</p>
          </div>
          <div className="steps-grid">
            <div className="step-card"><span className="step-number">01</span><span className="step-icon"><Icon name="search" size={22} /></span><h3>Encontre seus favoritos</h3><p>Navegue pelo catálogo e escolha o que tem a ver com o seu momento.</p></div>
            <div className="step-card"><span className="step-number">02</span><span className="step-icon"><Icon name="bag" size={22} /></span><h3>Monte sua sacola</h3><p>Adicione os produtos que gostou e confira sua seleção com calma.</p></div>
            <div className="step-card"><span className="step-number">03</span><span className="step-icon"><Icon name="whatsapp" size={22} /></span><h3>Converse com a adega</h3><p>Envie seu pedido pelo WhatsApp e confirme disponibilidade e entrega.</p></div>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contato">
        <div className="page-container contact-card">
          <div className="contact-orbit" aria-hidden="true"><span /><span /><span /></div>
          <div className="contact-copy">
            <p className="eyebrow eyebrow-light"><span /> TEM UM BOM MOTIVO PARA BRINDAR?</p>
            <h2>Seu próximo brinde<br /><em>começa com um oi.</em></h2>
            <p>Fale com a gente para tirar dúvidas, consultar disponibilidade ou montar a combinação perfeita.</p>
          </div>
          <div className="contact-cta">
            <button className="button button-cream" type="button" onClick={() => openWhatsApp(`Olá! Quero falar com a ${settings.storeName}.`)}>
              <Icon name="whatsapp" size={18} /> Chamar no WhatsApp <Icon name="arrowUpRight" size={16} />
            </button>
            <span>{settings.whatsapp ? displayWhatsapp(settings.whatsapp) : "WhatsApp configurável pelo responsável da loja"}</span>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-container footer-main">
          <div className="footer-brand-column">
            <a className="brand-lockup brand-lockup-footer" href="#inicio">
              <span className="brand-monogram"><Icon name="wine" size={24} /></span>
              <span className="brand-wordmark"><strong>{settings.storeName}</strong><small>VINHOS · FRIOS · MOMENTOS</small></span>
            </a>
            <p>Uma boa mesa, um brinde sincero<br />e histórias para contar.</p>
          </div>
          <div className="footer-column">
            <h3>Encontre</h3>
            <a href="#catalogo">Catálogo</a><a href="#sobre">Nossa adega</a><a href="#como-pedir">Como pedir</a>
          </div>
          <div className="footer-column footer-contact-column">
            <h3>Fale com a gente</h3>
            {settings.whatsapp ? <button type="button" onClick={() => openWhatsApp(`Olá! Quero falar com a ${settings.storeName}.`)}><Icon name="whatsapp" size={15} /> WhatsApp</button> : <span><Icon name="whatsapp" size={15} /> Configure seu WhatsApp</span>}
            {settings.phone && <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}><Icon name="phone" size={15} /> {settings.phone}</a>}
            {settings.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noreferrer"><Icon name="instagram" size={15} /> Instagram <Icon name="arrowUpRight" size={13} /></a>}
            {(settings.address || settings.city) && <span><Icon name="map" size={15} /> {[settings.address, settings.city].filter(Boolean).join(" · ")}</span>}
          </div>
          <div className="footer-column footer-hours-column">
            <h3>Horários</h3>
            <p><Icon name="clock" size={15} /> {settings.openingHours}</p>
            <p className="footer-delivery-note">{settings.deliveryMessage}</p>
          </div>
        </div>
        <div className="page-container footer-bottom">
          <span>© {new Date().getFullYear()} {settings.storeName}. Todos os direitos reservados.</span>
          <span>Venda e consumo de bebidas alcoólicas proibidos para menores de 18 anos.</span>
          <button type="button" className="footer-admin-link" onClick={() => setAdminOpen(true)}><Icon name="lock" size={13} /> Acesso do responsável</button>
        </div>
      </footer>

      {cartOpen && (
        <div className="drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-header">
              <div><p className="eyebrow"><span /> SUA SELEÇÃO</p><h2 id="cart-title">Sua sacola <span>({cartCount})</span></h2></div>
              <button className="round-icon-button" type="button" onClick={() => setCartOpen(false)} aria-label="Fechar sacola"><Icon name="close" /></button>
            </div>
            {cart.length ? (
              <>
                <div className="cart-items">
                  {cart.map(({ product, quantity }) => (
                    <article className="cart-item" key={product.id}>
                      <div className="cart-item-image">{product.imageUrl ? <img src={product.imageUrl} alt="" /> : <Icon name="wine" size={22} />}</div>
                      <div className="cart-item-info">
                        <span>{product.category}</span>
                        <h3>{product.name}</h3>
                        <strong>{formatMoney(Number(product.price) * quantity)}</strong>
                        <div className="quantity-control">
                          <button type="button" onClick={() => changeQuantity(product.id, -1)} aria-label={`Diminuir ${product.name}`}><Icon name="minus" size={13} /></button>
                          <span>{quantity}</span>
                          <button type="button" onClick={() => changeQuantity(product.id, 1)} aria-label={`Aumentar ${product.name}`}><Icon name="plus" size={13} /></button>
                        </div>
                      </div>
                      <button className="cart-remove-button" type="button" onClick={() => setCart((current) => current.filter((item) => item.product.id !== product.id))} aria-label={`Remover ${product.name}`}><Icon name="trash" size={15} /></button>
                    </article>
                  ))}
                </div>
                <div className="cart-summary">
                  <div className="cart-subtotal"><span>Subtotal</span><strong>{formatMoney(cartTotal)}</strong></div>
                  <p>Entrega, disponibilidade e valor final serão confirmados pela adega.</p>
                  <button className="button button-dark cart-checkout-button" type="button" onClick={checkout}><Icon name="whatsapp" size={18} /> Continuar pelo WhatsApp <Icon name="arrow" size={16} /></button>
                  <button className="continue-shopping-button" type="button" onClick={() => setCartOpen(false)}>Continuar escolhendo</button>
                </div>
              </>
            ) : (
              <div className="empty-cart"><span><Icon name="bag" size={28} /></span><h3>Sua sacola está esperando.</h3><p>Adicione seus favoritos e monte uma seleção do seu jeito.</p><button type="button" className="button button-dark" onClick={() => setCartOpen(false)}>Explorar produtos <Icon name="arrow" size={16} /></button></div>
            )}
          </aside>
        </div>
      )}

      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} onStoreUpdated={loadStore} notify={notify} />}

      {toast && (
        <div className="toast-message" role="status">
          <span className="toast-icon"><Icon name={toast.action ? "info" : "check"} size={17} /></span>
          <p>{toast.message}</p>
          {toast.action === "admin" && <button type="button" onClick={onToastAction}>Abrir painel</button>}
          <button className="toast-close" type="button" onClick={() => setToast(null)} aria-label="Fechar aviso"><Icon name="close" size={15} /></button>
        </div>
      )}
    </main>
  );
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {product.imageUrl && !imageFailed ? (
          <img className="product-image" src={product.imageUrl} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <div className="product-image-placeholder"><Icon name={product.category.toLowerCase().includes("vinho") ? "wine" : "sparkle"} size={35} /></div>
        )}
        <div className="product-image-topline">
          <span className="product-category-label">{product.category}</span>
          {product.isExample && <span className="product-example-label">Exemplo</span>}
          {product.featured && <span className="product-featured-label">Destaque</span>}
          {product.badge && <span className="product-promo-label">{product.badge}</span>}
        </div>
        <button className="product-quick-add" type="button" onClick={() => onAdd(product)} aria-label={`Adicionar ${product.name} à sacola`}><Icon name="plus" size={19} /></button>
      </div>
      <div className="product-card-body">
        <div className="product-card-title-row"><h3>{product.name}</h3></div>
        <p className="product-description">{product.description || "Uma escolha gostosa para acompanhar seu próximo momento."}</p>
        <div className="product-card-footer">
          <div><span className="product-price-caption">Valor</span><strong className="product-price">{formatMoney(product.price)}</strong></div>
          <button className="product-add-button" type="button" onClick={() => onAdd(product)}><span>Adicionar</span><Icon name="arrow" size={15} /></button>
        </div>
      </div>
    </article>
  );
}

function AdminPanel({ onClose, onStoreUpdated, notify }: { onClose: () => void; onStoreUpdated: () => Promise<void>; notify: (message: string, action?: "admin") => void }) {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<"products" | "settings" | "security">("products");
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [storeForm, setStoreForm] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [panelError, setPanelError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadPanelData = useCallback(async () => {
    setLoading(true);
    setPanelError("");
    try {
      const [productResponse, storeResponse] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/store", { cache: "no-store" }),
      ]);
      const [productData, storeData] = await Promise.all([productResponse.json(), storeResponse.json()]);
      if (!productResponse.ok) throw new Error(productData.error || "Não foi possível carregar os produtos.");
      if (!storeResponse.ok) throw new Error(storeData.error || "Não foi possível carregar as informações da loja.");
      setAdminProducts(Array.isArray(productData.products) ? productData.products : []);
      setStoreForm({ ...INITIAL_SETTINGS, ...(storeData.settings || {}) });
    } catch (error) {
      setPanelError(error instanceof Error ? error.message : "Não foi possível carregar o painel.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let stillMounted = true;
    const checkSession = async () => {
      try {
        const response = await fetch("/api/admin/session", { cache: "no-store" });
        const data = (await response.json()) as { authenticated?: boolean };
        if (!stillMounted) return;
        if (data.authenticated) {
          setAuthenticated(true);
          await loadPanelData();
        }
      } catch {
        if (stillMounted) setLoginError("Não foi possível verificar a sessão. Tente novamente.");
      } finally {
        if (stillMounted) setCheckingSession(false);
      }
    };
    void checkSession();
    return () => { stillMounted = false; };
  }, [loadPanelData]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Não foi possível entrar.");
      setAuthenticated(true);
      setLoginPassword("");
      await loadPanelData();
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Não foi possível entrar.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false);
    setAdminProducts([]);
    setLoginError("");
    notify("Você saiu da área administrativa.");
  }

  async function saveProduct(values: ProductInput, productId?: string) {
    const response = await fetch(productId ? `/api/admin/products/${productId}` : "/api/admin/products", {
      method: productId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) throw new Error(data.error || "Não foi possível salvar o produto.");
    await loadPanelData();
    await onStoreUpdated();
    setEditorOpen(false);
    setEditingProduct(null);
    notify(productId ? "Produto atualizado com sucesso." : "Produto adicionado à vitrine.");
  }

  async function toggleProduct(product: Product) {
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...product, active: !product.active }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Não foi possível atualizar o produto.");
      await loadPanelData();
      await onStoreUpdated();
      notify(product.active ? "Produto ocultado da vitrine." : "Produto publicado na vitrine.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível atualizar o produto.");
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Excluir “${product.name}” da vitrine?`)) return;
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Não foi possível excluir o produto.");
      setAdminProducts((current) => current.filter((item) => item.id !== product.id));
      await onStoreUpdated();
      notify("Produto excluído.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível excluir o produto.");
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingSettings(true);
    setPanelError("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(storeForm),
      });
      const data = (await response.json()) as { settings?: StoreSettings; error?: string };
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar as informações.");
      if (data.settings) setStoreForm({ ...INITIAL_SETTINGS, ...data.settings });
      await onStoreUpdated();
      notify("Informações da loja salvas.");
    } catch (error) {
      setPanelError(error instanceof Error ? error.message : "Não foi possível salvar as informações.");
    } finally {
      setSavingSettings(false);
    }
  }

  function updateStoreField(key: keyof StoreSettings, value: string) {
    setStoreForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="admin-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-panel" role="dialog" aria-modal="true" aria-labelledby="admin-panel-title">
        {!authenticated ? (
          <div className="admin-login-view">
            <button className="round-icon-button admin-login-close" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button>
            <div className="admin-login-brand"><span className="brand-monogram"><Icon name="wine" size={27} /></span><span className="brand-wordmark"><strong>{INITIAL_SETTINGS.storeName}</strong><small>ACESSO DO RESPONSÁVEL</small></span></div>
            <span className="login-lock-mark"><Icon name="lock" size={24} /></span>
            <p className="eyebrow"><span /> ÁREA RESTRITA</p>
            <h2 id="admin-panel-title">Entre no seu<br /><em>painel da adega.</em></h2>
            <p className="login-description">Acesse para atualizar produtos, fotos, preços, telefone, horários e demais informações da loja.</p>
            {checkingSession ? <div className="admin-loading"><span className="loading-spinner" /> Verificando acesso…</div> : (
              <form className="admin-login-form" onSubmit={handleLogin}>
                <label>Senha administrativa<input type="password" autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="Digite sua senha" required autoFocus /></label>
                {loginError && <p className="form-error" role="alert">{loginError}</p>}
                <button className="button button-dark login-submit" type="submit"><Icon name="lock" size={17} /> Entrar no painel <Icon name="arrow" size={16} /></button>
              </form>
            )}
            <p className="login-security-note"><Icon name="shield" size={15} /> Acesso protegido por senha e sessão privada.</p>
          </div>
        ) : (
          <>
            <div className="admin-panel-header">
              <div className="admin-panel-heading">
                <span className="admin-header-mark"><Icon name="store" size={19} /></span>
                <span><p className="eyebrow"><span /> CENTRAL DA ADEGA</p><h2 id="admin-panel-title">Painel do responsável</h2></span>
              </div>
              <div className="admin-panel-header-actions"><span className="admin-session-status"><i /> Sessão segura</span><button className="admin-logout-button" type="button" onClick={handleLogout}><Icon name="lock" size={15} /> Sair</button><button className="round-icon-button" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button></div>
            </div>
            <div className="admin-panel-body">
              <div className="admin-welcome-row"><div><p className="eyebrow">BEM-VINDO À SUA LOJA</p><h3>Olá, {storeForm.storeName}.</h3><p>Gerencie os detalhes que seus clientes veem na vitrine.</p></div><span className="admin-welcome-icon"><Icon name="sparkle" size={25} /></span></div>
              <div className="admin-tabs" role="tablist" aria-label="Seções do painel">
                <button type="button" role="tab" aria-selected={activeTab === "products"} className={activeTab === "products" ? "admin-tab-active" : ""} onClick={() => { setActiveTab("products"); setPanelError(""); }}><Icon name="bag" size={16} /> Produtos <span>{adminProducts.length}</span></button>
                <button type="button" role="tab" aria-selected={activeTab === "settings"} className={activeTab === "settings" ? "admin-tab-active" : ""} onClick={() => { setActiveTab("settings"); setPanelError(""); }}><Icon name="store" size={16} /> Informações da loja</button>
                <button type="button" role="tab" aria-selected={activeTab === "security"} className={activeTab === "security" ? "admin-tab-active" : ""} onClick={() => { setActiveTab("security"); setPanelError(""); }}><Icon name="shield" size={16} /> Segurança</button>
              </div>

              {panelError && <div className="admin-error" role="alert">{panelError}<button type="button" onClick={() => setPanelError("")} aria-label="Fechar"><Icon name="close" size={14} /></button></div>}
              {loading ? <div className="admin-loading admin-data-loading"><span className="loading-spinner" /> Carregando informações…</div> : (
                <>
                  {activeTab === "products" && (
                    <div className="admin-products-view">
                      <div className="admin-products-toolbar"><div><h3>Produtos da vitrine</h3><p>Atualize descrições, valores, fotos e disponibilidade.</p></div><button className="button button-dark admin-add-product" type="button" onClick={() => { setEditingProduct(null); setEditorOpen(true); }}><Icon name="plus" size={17} /> Adicionar produto</button></div>
                      {!adminProducts.length ? <div className="admin-empty"><Icon name="bag" size={25} /><h4>Ainda não há produtos cadastrados.</h4><p>Adicione seu primeiro produto para começar a montar a vitrine.</p><button type="button" className="button button-dark" onClick={() => setEditorOpen(true)}><Icon name="plus" size={16} /> Cadastrar produto</button></div> : (
                        <div className="admin-product-list">
                          {adminProducts.map((product) => (
                            <article className={`admin-product-row ${!product.active ? "admin-product-inactive" : ""}`} key={product.id}>
                              <div className="admin-product-thumb">{product.imageUrl ? <img src={product.imageUrl} alt="" /> : <Icon name="wine" size={19} />}</div>
                              <div className="admin-product-info"><div className="admin-product-name-line"><span className="admin-product-category">{product.category}</span>{product.isExample && <span className="admin-example-status">Demonstração</span>}{!product.active && <span className="admin-hidden-status">Oculto</span>}</div><h4>{product.name}</h4><p>{formatMoney(product.price)} <span>·</span> {product.description || "Sem descrição"}</p></div>
                              <div className="admin-product-actions"><button className="admin-row-action" type="button" onClick={() => { setEditingProduct(product); setEditorOpen(true); }} aria-label={`Editar ${product.name}`}><Icon name="edit" size={15} /><span>Editar</span></button><button className="admin-row-action" type="button" onClick={() => void toggleProduct(product)} aria-label={product.active ? `Ocultar ${product.name}` : `Publicar ${product.name}`}><Icon name={product.active ? "close" : "check"} size={15} /><span>{product.active ? "Ocultar" : "Publicar"}</span></button><button className="admin-row-delete" type="button" onClick={() => void deleteProduct(product)} aria-label={`Excluir ${product.name}`}><Icon name="trash" size={15} /></button></div>
                            </article>
                          ))}
                        </div>
                      )}
                      <div className="admin-note"><Icon name="sparkle" size={16} /><p><strong>Dica:</strong> os produtos de demonstração aparecem sinalizados. Edite-os com os nomes, fotos e preços reais antes de compartilhar a loja.</p></div>
                    </div>
                  )}

                  {activeTab === "settings" && (
                    <form className="admin-settings-form" onSubmit={saveSettings}>
                      <div className="admin-form-section-heading"><div><h3>Informações da loja</h3><p>Esses dados aparecem para os clientes na vitrine e no contato.</p></div><span className="admin-section-icon"><Icon name="store" size={18} /></span></div>
                      <div className="admin-form-grid">
                        <label className="admin-field">Nome da loja<input value={storeForm.storeName} onChange={(event) => updateStoreField("storeName", event.target.value)} maxLength={80} required /></label>
                        <label className="admin-field">WhatsApp para pedidos<input type="tel" value={displayWhatsapp(storeForm.whatsapp)} onChange={(event) => updateStoreField("whatsapp", event.target.value)} placeholder="+55 (11) 99999-9999" autoComplete="tel" /></label>
                        <p className="field-hint field-hint-full">Informe o DDD e, de preferência, o código do Brasil (+55). Esse número será usado pelo botão de pedidos e pelo carrinho.</p>
                        <label className="admin-field">Telefone para contato<input type="tel" value={storeForm.phone} onChange={(event) => updateStoreField("phone", event.target.value)} placeholder="(11) 0000-0000" /></label>
                        <label className="admin-field">Instagram<input value={storeForm.instagramUrl} onChange={(event) => updateStoreField("instagramUrl", event.target.value)} placeholder="@suaadega ou link do perfil" /></label>
                        <label className="admin-field admin-field-full">Frase de destaque<input value={storeForm.tagline} onChange={(event) => updateStoreField("tagline", event.target.value)} maxLength={240} placeholder="Uma frase para apresentar sua adega" /></label>
                        <label className="admin-field admin-field-full">Sobre a adega<textarea value={storeForm.aboutText} onChange={(event) => updateStoreField("aboutText", event.target.value)} maxLength={500} rows={3} /></label>
                        <label className="admin-field">Endereço<input value={storeForm.address} onChange={(event) => updateStoreField("address", event.target.value)} placeholder="Rua, número e bairro" /></label>
                        <label className="admin-field">Cidade / região<input value={storeForm.city} onChange={(event) => updateStoreField("city", event.target.value)} placeholder="Sua cidade" /></label>
                        <label className="admin-field">Horário de atendimento<textarea value={storeForm.openingHours} onChange={(event) => updateStoreField("openingHours", event.target.value)} rows={2} maxLength={160} /></label>
                        <label className="admin-field">Entrega e informações<textarea value={storeForm.deliveryMessage} onChange={(event) => updateStoreField("deliveryMessage", event.target.value)} rows={2} maxLength={220} /></label>
                      </div>
                      <div className="admin-save-row"><span><Icon name="shield" size={15} /> Suas alterações são salvas no banco da loja.</span><button className="button button-dark" type="submit" disabled={savingSettings}>{savingSettings ? "Salvando…" : "Salvar informações"} <Icon name="check" size={16} /></button></div>
                    </form>
                  )}

                  {activeTab === "security" && (
                    <PasswordChangeForm notify={notify} />
                  )}
                </>
              )}
            </div>
            <div className="admin-panel-footer"><span><Icon name="shield" size={14} /> As alterações ficam disponíveis imediatamente na vitrine.</span><button type="button" onClick={onClose}>Voltar à loja</button></div>
          </>
        )}
        {editorOpen && <ProductEditor initialProduct={editingProduct} onClose={() => { setEditorOpen(false); setEditingProduct(null); }} onSave={saveProduct} notify={notify} />}
      </section>
    </div>
  );
}

function ProductEditor({ initialProduct, onClose, onSave, notify }: { initialProduct: Product | null; onClose: () => void; onSave: (values: ProductInput, productId?: string) => Promise<void>; notify: (message: string, action?: "admin") => void }) {
  const [form, setForm] = useState<ProductInput>(() => initialProduct ? {
    name: initialProduct.name,
    description: initialProduct.description,
    category: initialProduct.category,
    price: String(Number(initialProduct.price)),
    imageUrl: initialProduct.imageUrl,
    badge: initialProduct.badge || "",
    active: initialProduct.active,
    featured: initialProduct.featured,
    sortOrder: initialProduct.sortOrder || 0,
  } : EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  function setField<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      notify("Escolha uma foto JPG, PNG, WebP ou GIF.");
      event.currentTarget.value = "";
      return;
    }
    if (file.size > 1_300_000) {
      notify("A foto deve ter até 1,3 MB. Reduza o tamanho e tente novamente.");
      event.currentTarget.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setField("imageUrl", reader.result);
    };
    reader.onerror = () => notify("Não foi possível ler essa imagem. Tente outro arquivo.");
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await onSave({ ...form, price: form.price.replace(",", ".") }, initialProduct?.id);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Não foi possível salvar o produto.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="product-editor-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="product-editor" role="dialog" aria-modal="true" aria-labelledby="product-editor-title">
        <div className="product-editor-header"><div><p className="eyebrow"><span /> CATÁLOGO DA ADEGA</p><h3 id="product-editor-title">{initialProduct ? "Editar produto" : "Adicionar produto"}</h3><p>Preencha os detalhes que seus clientes vão encontrar na loja.</p></div><button type="button" className="round-icon-button" onClick={onClose} aria-label="Fechar formulário"><Icon name="close" /></button></div>
        <form className="product-editor-form" onSubmit={handleSubmit}>
          <div className="product-editor-grid">
            <label className="admin-field">Nome do produto<input value={form.name} onChange={(event) => setField("name", event.target.value)} maxLength={100} placeholder="Ex.: Vinho tinto 750 ml" required /></label>
            <div className="product-editor-inline-fields">
              <label className="admin-field">Preço (R$)<input type="number" min="0.01" step="0.01" value={form.price} onChange={(event) => setField("price", event.target.value)} placeholder="0,00" required /></label>
              <label className="admin-field">Categoria<input value={form.category} onChange={(event) => setField("category", event.target.value)} maxLength={40} placeholder="Vinhos, frios…" required /></label>
            </div>
            <label className="admin-field admin-field-full">Descrição<textarea value={form.description} onChange={(event) => setField("description", event.target.value)} maxLength={500} rows={3} placeholder="Conte um pouco sobre o produto" /></label>
            <label className="admin-field">Selo opcional<input value={form.badge} onChange={(event) => setField("badge", event.target.value)} maxLength={28} placeholder="Ex.: Novidade" /></label>
            <label className="admin-field">Posição na vitrine<input type="number" min="0" step="1" value={form.sortOrder} onChange={(event) => setField("sortOrder", Number(event.target.value))} /></label>
            <div className="admin-field admin-field-full photo-field">
              <span className="field-label">Foto do produto</span>
              <div className="photo-upload-row">
                <div className="photo-preview">{form.imageUrl ? <img src={form.imageUrl} alt="Prévia do produto" /> : <span><Icon name="wine" size={24} /> Prévia da foto</span>}</div>
                <div className="photo-upload-options"><label className="button button-soft photo-file-button"><Icon name="upload" size={16} /> Enviar foto<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handlePhoto} /></label><span>JPG, PNG, WebP ou GIF · até 1,3 MB</span><span>Ou informe o endereço da imagem:</span><input value={form.imageUrl.startsWith("data:image/") ? "Imagem enviada do dispositivo" : form.imageUrl} onChange={(event) => setField("imageUrl", event.target.value)} placeholder="https://…" disabled={form.imageUrl.startsWith("data:image/")} /></div>
              </div>
              {form.imageUrl.startsWith("data:image/") && <button type="button" className="remove-upload-button" onClick={() => setField("imageUrl", "")}>Remover foto enviada</button>}
            </div>
            <div className="product-editor-options admin-field-full">
              <label className="admin-checkbox"><input type="checkbox" checked={form.active} onChange={(event) => setField("active", event.target.checked)} /><span><Icon name="check" size={13} /></span><span><strong>Visível na vitrine</strong><small>Clientes podem encontrar esse produto.</small></span></label>
              <label className="admin-checkbox"><input type="checkbox" checked={form.featured} onChange={(event) => setField("featured", event.target.checked)} /><span><Icon name="check" size={13} /></span><span><strong>Destacar na seleção</strong><small>Marque para dar mais destaque no catálogo.</small></span></label>
            </div>
          </div>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="product-editor-actions"><button className="button button-light-outline" type="button" onClick={onClose}>Cancelar</button><button className="button button-dark" type="submit" disabled={saving}>{saving ? "Salvando…" : initialProduct ? "Salvar alterações" : "Adicionar à vitrine"}<Icon name="check" size={16} /></button></div>
        </form>
      </section>
    </div>
  );
}

function PasswordChangeForm({ notify }: { notify: (message: string, action?: "admin") => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("A nova senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("A confirmação não corresponde à nova senha.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Não foi possível alterar a senha.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify("Senha administrativa alterada com sucesso.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível alterar a senha.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="security-settings-view">
      <div className="admin-form-section-heading"><div><h3>Segurança do painel</h3><p>Use uma senha forte e exclusiva para proteger o acesso à sua loja.</p></div><span className="admin-section-icon"><Icon name="shield" size={18} /></span></div>
      <form className="password-change-form" onSubmit={changePassword}>
        <label className="admin-field">Senha atual<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" required /></label>
        <label className="admin-field">Nova senha<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" minLength={8} required /><span className="field-hint">Use pelo menos 8 caracteres.</span></label>
        <label className="admin-field">Confirmar nova senha<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={8} required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="admin-save-row"><span><Icon name="lock" size={15} /> Sua senha é armazenada com hash seguro.</span><button className="button button-dark" type="submit" disabled={saving}>{saving ? "Atualizando…" : "Alterar senha"} <Icon name="arrow" size={16} /></button></div>
      </form>
      <div className="security-tip"><Icon name="sparkle" size={17} /><p><strong>Primeiro acesso?</strong> Altere a senha temporária assim que entrar. A sessão permanece protegida e expira automaticamente.</p></div>
    </div>
  );
}
