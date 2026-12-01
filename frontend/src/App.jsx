import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { api } from "./api";
import { AuthProvider, useAuth } from "./AuthContext";
import "./style.css";

const categories = ["Hambúrguer", "Acompanhamento", "Bebida", "Sobremesa", "Combo"];
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
}

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <header className="navbar">
        <Link className="brand" to="/">🍔 Burger Hub</Link>
        {user && (
          <nav>
            <Link to="/">Cardápio</Link>
            <Link to="/novo">Novo produto</Link>
            <span className="welcome">Olá, {user.name.split(" ")[0]}</span>
            <button className="button button-outline" onClick={signOut}>Sair</button>
          </nav>
        )}
      </header>
      <Routes>
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/cadastro" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
        <Route path="/novo" element={<ProtectedRoute><NewProduct /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      if (isRegister) {
        await register(
          String(form.get("name")).trim(),
          String(form.get("email")).trim(),
          String(form.get("password")),
        );
      } else {
        await login(String(form.get("email")).trim(), String(form.get("password")));
      }
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="panel" onSubmit={submit}>
        <p className="eyebrow">BURGER HUB · PAINEL</p>
        <h1>{isRegister ? "Criar conta" : "Bem-vindo de volta"}</h1>
        <p className="muted">{isRegister ? "Cadastre-se para gerenciar seu cardápio." : "Entre para gerenciar seu cardápio."}</p>
        {error && <p className="alert" role="alert">{error}</p>}
        {isRegister && (
          <label>Nome
            <input name="name" autoComplete="name" minLength="2" maxLength="80" required />
          </label>
        )}
        <label>E-mail
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>Senha
          <input
            type="password"
            name="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? 8 : undefined}
            required
          />
        </label>
        <button className="button" disabled={busy}>
          {busy ? "Aguarde..." : isRegister ? "Criar conta" : "Entrar"}
        </button>
        <p className="muted center">
          {isRegister ? "Já tem conta? " : "Ainda não tem conta? "}
          <Link to={isRegister ? "/login" : "/cadastro"}>{isRegister ? "Entrar" : "Cadastre-se"}</Link>
        </p>
      </form>
    </main>
  );
}

function Login() {
  return <AuthForm mode="login" />;
}

function Register() {
  return <AuthForm mode="register" />;
}

function ProductList() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (category) params.set("category", category);
        const result = await api(`/api/products?${params.toString()}`);
        if (active) setProducts(result);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, category]);

  async function removeProduct(id) {
    if (!window.confirm("Deseja excluir este produto?")) return;
    try {
      await api(`/api/products/${id}`, { method: "DELETE" });
      setProducts((current) => current.filter((product) => product._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <div className="toolbar">
        <div>
          <p className="eyebrow">SEU MENU, DO SEU JEITO</p>
          <h1>Cardápio</h1>
        </div>
        <Link className="button" to="/novo">+ Novo produto</Link>
      </div>
      <div className="filters">
        <input aria-label="Buscar produto" placeholder="Buscar por nome..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <select aria-label="Filtrar por categoria" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Todas as categorias</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      {loading ? <p className="muted">Carregando produtos...</p> : (
        products.length ? (
          <section className="grid">
            {products.map((product) => (
              <article className="card" key={product._id}>
                <div className="card-img">
                  {product.image
                    ? <img src={product.image} alt={product.name} loading="lazy" />
                    : <span aria-hidden="true">🍔</span>}
                </div>
                <div className="card-body">
                  <span className="tag">{product.category}</span>
                  <h2>{product.name}</h2>
                  <p className="muted description">{product.description}</p>
                  <div className="card-footer">
                    <strong>{money.format(product.price)}</strong>
                    <button className="button button-danger" onClick={() => removeProduct(product._id)}>Excluir</button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="empty">
            <span aria-hidden="true">🍟</span>
            <h2>Nenhum produto encontrado</h2>
            <p className="muted">Cadastre o primeiro item do seu cardápio.</p>
            <Link className="button" to="/novo">Cadastrar produto</Link>
          </section>
        )
      )}
    </main>
  );
}

function NewProduct() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      await api("/api/products", {
        method: "POST",
        body: JSON.stringify({
          name: String(form.get("name")).trim(),
          description: String(form.get("description")).trim(),
          price: Number(form.get("price")),
          category: String(form.get("category")),
          image: String(form.get("image") || "").trim(),
        }),
      });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container narrow">
      <form className="panel product-form" onSubmit={submit}>
        <p className="eyebrow">NOVO ITEM</p>
        <h1>Adicionar ao cardápio</h1>
        {error && <p className="alert" role="alert">{error}</p>}
        <label>Nome do produto
          <input name="name" maxLength="80" required />
        </label>
        <label>Descrição
          <textarea name="description" rows="4" maxLength="500" required />
        </label>
        <div className="row">
          <label>Preço (R$)
            <input type="number" name="price" min="0" max="1000000" step="0.01" required />
          </label>
          <label>Categoria
            <select name="category" required defaultValue="">
              <option value="" disabled>Selecione...</option>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <label>Imagem (URL, opcional)
          <input type="url" name="image" maxLength="2048" placeholder="https://..." />
        </label>
        <div className="form-actions">
          <Link className="button button-light" to="/">Cancelar</Link>
          <button className="button" disabled={busy}>{busy ? "Salvando..." : "Salvar produto"}</button>
        </div>
      </form>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  );
}
