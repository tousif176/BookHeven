import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { BookOpen, Search, ShoppingBag, Menu, X, Star, ArrowRight, Plus, Minus, Trash2, CheckCircle2, Sparkles, LayoutDashboard, LogOut, Pencil, Package, Users, ClipboardList, BookPlus, ShieldCheck } from 'lucide-react'

type Book = { id:number; title:string; author:string; category:string; price:number; rating:number; description:string; cover:string; stock:number }
type CartItem = { book:Book; quantity:number }
type User = { id:number; name:string; email:string; role:'admin'|'customer' }
type BookForm = Omit<Book,'id'>
const blankBook:BookForm={title:'',author:'',category:'Fiction',price:0,rating:4.5,description:'',cover:'',stock:0}
const money=(n:number)=>`$${n.toFixed(2)}`
const authHeaders=()=>({Authorization:`Bearer ${localStorage.getItem('bookhaven_token')||''}`,'Content-Type':'application/json'})

export default function App(){
 const [books,setBooks]=useState<Book[]>([]),[categories,setCategories]=useState<string[]>(['All'])
 const [category,setCategory]=useState('All'),[search,setSearch]=useState(''),[sort,setSort]=useState('featured')
 const [cart,setCart]=useState<CartItem[]>([]),[cartOpen,setCartOpen]=useState(false)
 const [authOpen,setAuthOpen]=useState(false),[authMode,setAuthMode]=useState<'login'|'register'>('login')
 const [user,setUser]=useState<User|null>(null),[authData,setAuthData]=useState({name:'',email:'',password:''})
 const [adminView,setAdminView]=useState(false),[editBook,setEditBook]=useState<Book|null>(null)
 const [bookForm,setBookForm]=useState<BookForm>(blankBook),[bookModal,setBookModal]=useState(false)
 const [notice,setNotice]=useState(''),[loading,setLoading]=useState(true)
 const [checkoutOpen,setCheckoutOpen]=useState(false),[customer,setCustomer]=useState({name:'',email:'',address:''})
 const [orderResult,setOrderResult]=useState<{order_id:number,total:number}|null>(null)
 const [stats,setStats]=useState({books:0,customers:0,orders:0,low_stock:0})
 const [orders,setOrders]=useState<any[]>([])
 const count=cart.reduce((s,i)=>s+i.quantity,0),subtotal=cart.reduce((s,i)=>s+i.book.price*i.quantity,0)
 const visibleBooks=useMemo(()=>books,[books])
 function toast(s:string){setNotice(s);window.setTimeout(()=>setNotice(''),3200)}
 async function loadBooks(){
  setLoading(true)
  try{const p=new URLSearchParams();if(search.trim())p.set('search',search.trim());if(category!=='All')p.set('category',category);p.set('sort',sort)
   const [b,c]=await Promise.all([fetch(`/api/books?${p}`),fetch('/api/categories')]);if(!b.ok||!c.ok)throw Error()
   setBooks(await b.json());setCategories(await c.json())
  }catch{toast('Unable to connect to the bookstore API. Start the backend and refresh.')}finally{setLoading(false)}
 }
 async function loadAdmin(){
  try{const [s,o]=await Promise.all([fetch('/api/admin/stats',{headers:authHeaders()}),fetch('/api/admin/orders',{headers:authHeaders()})])
   if(!s.ok)throw Error('Admin access required');setStats(await s.json());setOrders(await o.json())
  }catch(e){toast(e instanceof Error?e.message:'Could not load dashboard')}
 }
 useEffect(()=>{const token=localStorage.getItem('bookhaven_token');if(token)fetch('/api/auth/me',{headers:authHeaders()}).then(r=>r.ok?r.json():null).then(u=>{if(u)setUser(u);else localStorage.removeItem('bookhaven_token')}).catch(()=>{})},[])
 useEffect(()=>{const t=window.setTimeout(loadBooks,180);return()=>window.clearTimeout(t)},[search,category,sort])
 useEffect(()=>{if(adminView&&user?.role==='admin')loadAdmin()},[adminView,user])
 async function submitAuth(e:FormEvent){
  e.preventDefault()
  try{const endpoint=authMode==='login'?'/api/auth/login':'/api/auth/register'
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(authMode==='login'?{email:authData.email,password:authData.password}:authData)})
   const d=await r.json();if(!r.ok)throw Error(d.detail||'Authentication failed')
   localStorage.setItem('bookhaven_token',d.token);setUser(d.user);setAuthOpen(false);setAuthData({name:'',email:'',password:''});toast(`Welcome ${d.user.name}!`)
  }catch(e){toast(e instanceof Error?e.message:'Authentication failed')}
 }
 function signOut(){localStorage.removeItem('bookhaven_token');setUser(null);setAdminView(false);toast('You have signed out')}
 function add(book:Book){setCart(old=>old.some(i=>i.book.id===book.id)?old.map(i=>i.book.id===book.id?{...i,quantity:Math.min(i.quantity+1,book.stock)}:i):[...old,{book,quantity:1}]);toast(`${book.title} added to your bag`)}
 function changeQty(id:number,delta:number){setCart(old=>old.map(i=>i.book.id===id?{...i,quantity:Math.min(i.quantity+delta,books.find(b=>b.id===id)?.stock||50)}:i).filter(i=>i.quantity>0))}
 function openNewBook(){setEditBook(null);setBookForm(blankBook);setBookModal(true)}
 function openEditBook(book:Book){setEditBook(book);setBookForm({title:book.title,author:book.author,category:book.category,price:book.price,rating:book.rating,description:book.description,cover:book.cover,stock:book.stock});setBookModal(true)}
 async function saveBook(e:FormEvent){e.preventDefault();try{
  const r=await fetch(editBook?`/api/admin/books/${editBook.id}`:'/api/admin/books',{method:editBook?'PUT':'POST',headers:authHeaders(),body:JSON.stringify(bookForm)})
  const d=await r.json();if(!r.ok)throw Error(d.detail||'Could not save book')
  setBookModal(false);await loadBooks();await loadAdmin();toast(editBook?'Book updated successfully':'New book added successfully')
 }catch(e){toast(e instanceof Error?e.message:'Save failed')}}
 async function deleteBook(book:Book){if(!window.confirm(`Delete "${book.title}" from the catalogue?`))return
  try{const r=await fetch(`/api/admin/books/${book.id}`,{method:'DELETE',headers:authHeaders()});const d=await r.json();if(!r.ok)throw Error(d.detail||'Delete failed');await loadBooks();await loadAdmin();toast('Book deleted')}
  catch(e){toast(e instanceof Error?e.message:'Delete failed')}}
 async function placeOrder(e:FormEvent){e.preventDefault();try{
  const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({customer_name:customer.name,email:customer.email,address:customer.address,items:cart.map(i=>({book_id:i.book.id,quantity:i.quantity}))})})
  const d=await r.json();if(!r.ok)throw Error(d.detail||'Unable to place order')
  setOrderResult({order_id:d.order_id,total:d.total});setCart([]);setCheckoutOpen(false);setCartOpen(false);loadBooks()
 }catch(e){toast(e instanceof Error?e.message:'Checkout failed')}}

 return <div className="site-shell">
  <div className="announcement">A little more reading, a lot more living. <span>Free shipping on orders over $50</span></div>
  <header className="header">
   <a className="brand" href="#" onClick={()=>setAdminView(false)}><span className="brand-icon"><BookOpen size={21}/></span><span>book<span className="brand-light">haven</span><small>YOUR NEXT CHAPTER STARTS HERE</small></span></a>
   <nav className="nav"><a href="#home" onClick={()=>setAdminView(false)}>Home</a><a href="#collection" onClick={()=>setAdminView(false)}>Books</a>{user?.role==='admin'&&<a href="#admin" onClick={()=>setAdminView(true)}>Dashboard</a>}</nav>
   <div className="header-actions">
    <label className="header-search"><Search size={17}/><input value={search} onChange={e=>{setSearch(e.target.value);setCategory('All');setAdminView(false)}} placeholder="Search books..."/></label>
    {user?<div className="user-menu"><span className="user-greeting">Hi, {user.name.split(' ')[0]}</span>{user.role==='admin'&&<button className="outline-button" onClick={()=>setAdminView(!adminView)}><LayoutDashboard size={15}/>{adminView?'Storefront':'Dashboard'}</button>}<button className="icon-button" title="Sign out" onClick={signOut}><LogOut size={18}/></button></div>:<button className="outline-button" onClick={()=>{setAuthMode('login');setAuthOpen(true)}}>Sign in</button>}
    <button className="bag-button" onClick={()=>setCartOpen(true)} aria-label="Open shopping bag"><ShoppingBag size={20}/><span>Bag</span><b>{count}</b></button>
   </div>
  </header>

  {adminView&&user?.role==='admin'?<main className="admin-page" id="admin">
   <div className="admin-title"><div><div className="eyebrow"><ShieldCheck size={14}/> STORE MANAGEMENT</div><h1>Admin <em>dashboard.</em></h1><p>Manage your catalogue and keep an eye on your bookstore.</p></div><button className="primary-button" onClick={openNewBook}><Plus size={17}/> Add new book</button></div>
   <div className="stats-grid"><div className="stat-card"><span><BookOpen/> Total books</span><strong>{stats.books}</strong><small>In your catalogue</small></div><div className="stat-card"><span><Users/> Customers</span><strong>{stats.customers}</strong><small>Registered accounts</small></div><div className="stat-card"><span><ClipboardList/> Orders</span><strong>{stats.orders}</strong><small>Orders received</small></div><div className="stat-card"><span><Package/> Low stock</span><strong>{stats.low_stock}</strong><small>Fewer than 5 copies</small></div></div>
   <section className="admin-panel"><div className="panel-heading"><div><h2>Book inventory</h2><p>Add, edit or remove books from your store.</p></div><span>{books.length} books shown</span></div>
    <div className="table-scroll"><table className="inventory-table"><thead><tr><th>Book</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead><tbody>{books.map(b=><tr key={b.id}><td><div className="inventory-book"><img src={b.cover||'https://placehold.co/60x80'} alt=""/><div><strong>{b.title}</strong><small>{b.author}</small></div></div></td><td>{b.category}</td><td>{money(b.price)}</td><td><span className={b.stock<5?'stock-low':'stock-ok'}>{b.stock}</span></td><td>★ {b.rating.toFixed(1)}</td><td><div className="row-actions"><button onClick={()=>openEditBook(b)} title="Edit"><Pencil size={16}/></button><button className="delete-action" onClick={()=>deleteBook(b)} title="Delete"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>
   </section>
   <section className="admin-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Latest customer orders.</p></div></div>{orders.length?<div className="table-scroll"><table className="inventory-table"><thead><tr><th>Order</th><th>Customer</th><th>Email</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>#{o.id}</td><td>{o.customer_name}</td><td>{o.email}</td><td>{money(o.total)}</td><td><span className="order-status">{o.status}</span></td></tr>)}</tbody></table></div>:<p className="empty-inline">No orders yet. Customer orders will appear here.</p>}</section>
  </main>:<main>
   <section className="hero" id="home"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> THE BOOK LOVER'S CORNER</div><h1>Find your next<br/><em>great read.</em></h1><p>Stories that stay with you. Ideas that move you. A thoughtfully curated collection for every kind of curious mind.</p><a className="primary-button" href="#collection">Explore the collection <ArrowRight size={17}/></a><div className="hero-note"><div className="avatar-stack"><i>J</i><i>M</i><i>A</i></div><span>Loved by readers in 30+ countries</span></div></div>
    <div className="hero-art"><div className="sun-shape"></div><div className="hero-book hero-book-one"><img src="https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg" alt="Atomic Habits"/></div><div className="hero-book hero-book-two"><img src="https://covers.openlibrary.org/b/isbn/9780061122415-L.jpg" alt="The Alchemist"/></div><div className="hero-book hero-book-three"><img src="https://covers.openlibrary.org/b/isbn/9780143130727-L.jpg" alt="Ikigai"/></div><div className="art-caption">A world between<br/>the pages <span>✳</span></div></div>
   </section>
   <section className="trust-strip"><div><strong>01</strong><span>Curated with care</span></div><div><strong>02</strong><span>Readers come first</span></div><div><strong>03</strong><span>Stories for everyone</span></div><div><strong>04</strong><span>Delivered to your door</span></div></section>
   <section className="collection section-wrap" id="collection"><div className="section-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Books worth <em>keeping.</em></h2><p>Handpicked reads for wherever life takes you.</p></div><div className="sort-wrap"><span>Sort by</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="rating">Top rated</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></div></div>
    <div className="category-row">{categories.map(c=><button key={c} className={category===c?'category active':'category'} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    {loading?<div className="loading">Finding your next favorite...</div>:visibleBooks.length===0?<div className="empty-state">No books found. Try another search.</div>:<div className="book-grid">{visibleBooks.map(book=><article className="book-card" key={book.id}><div className="cover-wrap"><img src={book.cover||'https://placehold.co/300x420/e9e4d9/514c40?text=Book+Cover'} alt={`${book.title} cover`} onError={e=>{e.currentTarget.src='https://placehold.co/300x420/e9e4d9/514c40?text=Book+Cover'}}/><span className="cover-tag">{book.category}</span><button className="quick-add" onClick={()=>add(book)} aria-label={`Add ${book.title}`} disabled={book.stock===0}><Plus size={18}/></button></div><div className="book-meta"><div className="rating"><Star size={13} fill="currentColor"/>{book.rating.toFixed(1)}</div><span>{book.stock>0?`${book.stock} in stock`:'Out of stock'}</span></div><h3>{book.title}</h3><p className="author">by {book.author}</p><div className="card-bottom"><strong>{money(book.price)}</strong><button onClick={()=>add(book)} disabled={book.stock===0}>Add to bag</button></div></article>)}</div>}
   </section>
   <section className="quote-band" id="about"><div className="quote-mark">“</div><blockquote>A book is a little pocket of possibility. Open one, and go somewhere new.</blockquote><span>THE BOOKHAVEN PROMISE</span></section>
   <section className="newsletter"><div><div className="eyebrow">A NOTE FROM US</div><h2>Good reads. <em>Good news.</em></h2><p>Join our little reading community for new arrivals and bookish recommendations.</p></div><form onSubmit={e=>{e.preventDefault();toast('Thanks for joining the BookHaven community!')}}><input type="email" required placeholder="Your email address"/><button className="primary-button">Count me in <ArrowRight size={16}/></button></form></section>
  </main>}
  <footer><a className="brand footer-brand" href="#"><span className="brand-icon"><BookOpen size={20}/></span><span>book<span className="brand-light">haven</span><small>YOUR NEXT CHAPTER STARTS HERE</small></span></a><span>© 2026 BookHaven. Made for the love of reading.</span><a href="#home">Back to top ↑</a></footer>

  {notice&&<div className="toast">{notice}</div>}
  {cartOpen&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}><aside className="drawer"><div className="drawer-head"><div><span className="eyebrow">YOUR LITTLE BOOK PILE</span><h2>Shopping bag <small>({count})</small></h2></div><button className="icon-button" onClick={()=>setCartOpen(false)}><X/></button></div>
   {cart.length===0?<div className="drawer-empty"><ShoppingBag size={35}/><h3>Your bag is waiting.</h3><p>Find a story that speaks to you.</p><button className="primary-button" onClick={()=>setCartOpen(false)}>Browse books</button></div>:<><div className="cart-list">{cart.map(i=><div className="cart-line" key={i.book.id}><img src={i.book.cover} alt=""/><div className="cart-info"><strong>{i.book.title}</strong><span>{money(i.book.price)}</span><div className="qty"><button onClick={()=>changeQty(i.book.id,-1)}><Minus size={13}/></button><span>{i.quantity}</span><button onClick={()=>changeQty(i.book.id,1)}><Plus size={13}/></button><button className="remove" onClick={()=>setCart(old=>old.filter(x=>x.book.id!==i.book.id))}><Trash2 size={14}/></button></div></div></div>)}</div><div className="drawer-foot"><div className="subtotal"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p>Shipping calculated at checkout.</p><button className="primary-button checkout-button" onClick={()=>{setCustomer({name:user?.name||'',email:user?.email||'',address:''});setCartOpen(false);setCheckoutOpen(true)}}>Continue to checkout <ArrowRight size={17}/></button></div></>}
  </aside></div>}
  {checkoutOpen&&<div className="overlay"><div className="modal"><div className="modal-head"><div><span className="eyebrow">ALMOST YOURS</span><h2>Checkout</h2></div><button className="icon-button" onClick={()=>setCheckoutOpen(false)}><X/></button></div><div className="checkout-total"><span>{count} book(s)</span><strong>{money(subtotal)}</strong></div><form onSubmit={placeOrder} className="checkout-form"><label>Full name<input required minLength={2} value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="Your name"/></label><label>Email address<input required type="email" value={customer.email} onChange={e=>setCustomer({...customer,email:e.target.value})} placeholder="you@example.com"/></label><label>Delivery address<textarea required minLength={5} value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})} placeholder="Street, city, postal code"/></label><button className="primary-button checkout-button">Place order · {money(subtotal)}</button><p className="demo-note">Demo checkout — no payment is collected.</p></form></div></div>}
  {orderResult&&<div className="overlay"><div className="success-modal"><CheckCircle2 size={48}/><span className="eyebrow">ORDER CONFIRMED</span><h2>Your next chapter is on its way.</h2><p>Order #{orderResult.order_id} has been received. Your total is {money(orderResult.total)}.</p><button className="primary-button" onClick={()=>setOrderResult(null)}>Back to browsing</button></div></div>}
  {authOpen&&<div className="overlay"><div className="modal auth-modal"><div className="modal-head"><div><span className="eyebrow">WELCOME TO BOOKHAVEN</span><h2>{authMode==='login'?'Good to see you.':'Create your account.'}</h2></div><button className="icon-button" onClick={()=>setAuthOpen(false)}><X/></button></div><div className="auth-tabs"><button className={authMode==='login'?'selected':''} onClick={()=>setAuthMode('login')}>Sign in</button><button className={authMode==='register'?'selected':''} onClick={()=>setAuthMode('register')}>Create account</button></div><form onSubmit={submitAuth} className="checkout-form">{authMode==='register'&&<label>Full name<input required minLength={2} value={authData.name} onChange={e=>setAuthData({...authData,name:e.target.value})} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={authData.email} onChange={e=>setAuthData({...authData,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input required minLength={8} type="password" value={authData.password} onChange={e=>setAuthData({...authData,password:e.target.value})} placeholder="At least 8 characters"/></label><button className="primary-button checkout-button">{authMode==='login'?'Sign in':'Create account'} <ArrowRight size={16}/></button><p className="demo-note">Admin? Sign in using the administrator account configured for this project.</p></form></div></div>}
  {bookModal&&<div className="overlay"><div className="modal book-modal"><div className="modal-head"><div><span className="eyebrow">CATALOGUE MANAGEMENT</span><h2>{editBook?'Edit book':'Add a new book'}</h2></div><button className="icon-button" onClick={()=>setBookModal(false)}><X/></button></div><form onSubmit={saveBook} className="book-form">
   <label>Book title<input required value={bookForm.title} onChange={e=>setBookForm({...bookForm,title:e.target.value})} placeholder="Book title"/></label>
   <label>Author<input required value={bookForm.author} onChange={e=>setBookForm({...bookForm,author:e.target.value})} placeholder="Author name"/></label>
   <div className="form-two"><label>Category<input required value={bookForm.category} onChange={e=>setBookForm({...bookForm,category:e.target.value})} placeholder="e.g. Fiction"/></label><label>Price ($)<input required min="0.01" step="0.01" type="number" value={bookForm.price||''} onChange={e=>setBookForm({...bookForm,price:Number(e.target.value)})}/></label></div>
   <div className="form-two"><label>Stock quantity<input required min="0" type="number" value={bookForm.stock} onChange={e=>setBookForm({...bookForm,stock:Number(e.target.value)})}/></label><label>Rating (0–5)<input min="0" max="5" step=".1" type="number" value={bookForm.rating} onChange={e=>setBookForm({...bookForm,rating:Number(e.target.value)})}/></label></div>
   <label>Cover image URL<input value={bookForm.cover} onChange={e=>setBookForm({...bookForm,cover:e.target.value})} placeholder="https://..."/></label>
   <label>Description<textarea value={bookForm.description} onChange={e=>setBookForm({...bookForm,description:e.target.value})} placeholder="A short description of the book"/></label>
   <div className="form-actions"><button type="button" className="cancel-button" onClick={()=>setBookModal(false)}>Cancel</button><button className="primary-button">{editBook?'Save changes':'Add book'}</button></div>
  </form></div></div>}
 </div>
}
