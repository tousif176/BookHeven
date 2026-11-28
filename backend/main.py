import os, base64, hashlib, hmac, json, secrets
from datetime import datetime, timedelta
from typing import Optional

from fastapi import FastAPI, HTTPException, Depends, Header, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, EmailStr
from sqlalchemy import create_engine, String, Integer, Float, DateTime, ForeignKey, or_
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, sessionmaker, Session

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./bookstore.db")
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

class Base(DeclarativeBase): pass

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(160))
    email: Mapped[str] = mapped_column(String(200), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(300))
    role: Mapped[str] = mapped_column(String(20), default="customer")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class Book(Base):
    __tablename__ = "books"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), index=True)
    author: Mapped[str] = mapped_column(String(160))
    category: Mapped[str] = mapped_column(String(80), index=True)
    price: Mapped[float] = mapped_column(Float)
    rating: Mapped[float] = mapped_column(Float, default=4.5)
    description: Mapped[str] = mapped_column(String(1200))
    cover: Mapped[str] = mapped_column(String(500))
    stock: Mapped[int] = mapped_column(Integer, default=10)

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    customer_name: Mapped[str] = mapped_column(String(160))
    email: Mapped[str] = mapped_column(String(200))
    address: Mapped[str] = mapped_column(String(500))
    total: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(40), default="Received")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    items: Mapped[list["OrderItem"]] = relationship(back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"))
    book_id: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(200))
    quantity: Mapped[int] = mapped_column(Integer)
    unit_price: Mapped[float] = mapped_column(Float)
    order: Mapped[Order] = relationship(back_populates="items")

Base.metadata.create_all(bind=engine)

SEED = [
("Atomic Habits","James Clear","Self Development",18.99,4.8,"A practical guide to building good habits, breaking bad ones, and making small changes that deliver remarkable results.","https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",18),
("The Psychology of Money","Morgan Housel","Business",16.50,4.7,"Timeless lessons on wealth, greed, happiness, and the way people think about money.","https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg",12),
("Ikigai","Héctor García & Francesc Miralles","Lifestyle",14.25,4.5,"Discover the Japanese secret to a long and happy life through purpose, community, and balance.","https://covers.openlibrary.org/b/isbn/9780143130727-L.jpg",9),
("Clean Code","Robert C. Martin","Technology",32.00,4.6,"A handbook of agile software craftsmanship and writing readable, maintainable code.","https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",7),
("The Alchemist","Paulo Coelho","Fiction",13.99,4.7,"A magical story about following your dreams and listening to your heart.","https://covers.openlibrary.org/b/isbn/9780061122415-L.jpg",20),
("Deep Work","Cal Newport","Self Development",17.75,4.6,"Rules for focused success in a distracted world.","https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",11),
("The Pragmatic Programmer","David Thomas & Andrew Hunt","Technology",29.50,4.8,"A collection of practical techniques for becoming a better and more effective programmer.","https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg",6),
("Sapiens","Yuval Noah Harari","History",21.00,4.6,"A brief and thought-provoking history of humankind, from early humans to the modern age.","https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",14)
]
def seed_data():
    with SessionLocal() as db:
        if db.query(Book).count() == 0:
            for r in SEED:
                db.add(Book(title=r[0],author=r[1],category=r[2],price=r[3],rating=r[4],description=r[5],cover=r[6],stock=r[7]))
        admin_email=os.getenv("ADMIN_EMAIL","admin@bookhaven.com").lower()
        if not db.query(User).filter(User.email==admin_email).first():
            db.add(User(name="BookHaven Admin",email=admin_email,password_hash=hash_password(os.getenv("ADMIN_PASSWORD","Admin123!")),role="admin"))
        db.commit()

SECRET=os.getenv("SECRET_KEY","change-this-secret-key-before-production")
def hash_password(password:str)->str:
    salt=secrets.token_bytes(16)
    digest=hashlib.pbkdf2_hmac("sha256",password.encode(),salt,240000)
    return base64.b64encode(salt).decode()+"$"+base64.b64encode(digest).decode()
def verify_password(password:str,stored:str)->bool:
    try:
        salt_s,digest_s=stored.split("$")
        salt=base64.b64decode(salt_s)
        actual=hashlib.pbkdf2_hmac("sha256",password.encode(),salt,240000)
        return hmac.compare_digest(actual,base64.b64decode(digest_s))
    except Exception: return False
def make_token(user:User)->str:
    payload={"sub":user.id,"role":user.role,"exp":int((datetime.utcnow()+timedelta(days=2)).timestamp())}
    body=base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
    sig=hmac.new(SECRET.encode(),body.encode(),hashlib.sha256).hexdigest()
    return body+"."+sig
def get_current_user(authorization:Optional[str]=Header(None), db:Session=Depends(lambda: SessionLocal())):
    try:
        scheme,token=authorization.split(" ",1)
        if scheme.lower()!="bearer": raise ValueError()
        body,sig=token.rsplit(".",1)
        expected=hmac.new(SECRET.encode(),body.encode(),hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig,expected): raise ValueError()
        payload=json.loads(base64.urlsafe_b64decode(body+"="*(-len(body)%4)))
        if payload["exp"]<int(datetime.utcnow().timestamp()): raise ValueError()
        user=db.get(User,int(payload["sub"]))
        if not user: raise ValueError()
        return user
    except Exception: raise HTTPException(status_code=401,detail="Please sign in to continue")
def get_db():
    db=SessionLocal()
    try: yield db
    finally: db.close()
def current_user(authorization:Optional[str]=Header(None),db:Session=Depends(get_db)):
    try:
        scheme,token=authorization.split(" ",1)
        if scheme.lower()!="bearer": raise ValueError()
        body,sig=token.rsplit(".",1)
        expected=hmac.new(SECRET.encode(),body.encode(),hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig,expected): raise ValueError()
        payload=json.loads(base64.urlsafe_b64decode(body+"="*(-len(body)%4)))
        if payload["exp"]<int(datetime.utcnow().timestamp()): raise ValueError()
        user=db.get(User,int(payload["sub"]))
        if not user: raise ValueError()
        return user
    except Exception: raise HTTPException(status_code=401,detail="Please sign in to continue")
def admin_user(user:User=Depends(current_user)):
    if user.role!="admin": raise HTTPException(status_code=403,detail="Admin access required")
    return user
def user_dict(u:User): return {"id":u.id,"name":u.name,"email":u.email,"role":u.role}
def book_dict(b:Book):
    return {"id":b.id,"title":b.title,"author":b.author,"category":b.category,"price":b.price,"rating":b.rating,"description":b.description,"cover":b.cover,"stock":b.stock}

app=FastAPI(title="BookHaven API",version="2.0.0")
app.add_middleware(CORSMiddleware,allow_origins=["*"],allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
seed_data()

class RegisterIn(BaseModel):
    name:str=Field(min_length=2,max_length=160)
    email:EmailStr
    password:str=Field(min_length=8,max_length=128)
class LoginIn(BaseModel):
    email:EmailStr
    password:str
class BookIn(BaseModel):
    title:str=Field(min_length=1,max_length=200)
    author:str=Field(min_length=1,max_length=160)
    category:str=Field(min_length=1,max_length=80)
    price:float=Field(gt=0)
    rating:float=Field(default=4.5,ge=0,le=5)
    description:str=Field(default="",max_length=1200)
    cover:str=Field(default="",max_length=500)
    stock:int=Field(default=0,ge=0)
class CheckoutItem(BaseModel):
    book_id:int
    quantity:int=Field(ge=1,le=50)
class CheckoutRequest(BaseModel):
    customer_name:str=Field(min_length=2,max_length=160)
    email:EmailStr
    address:str=Field(min_length=5,max_length=500)
    items:list[CheckoutItem]=Field(min_length=1)

@app.get("/api/health")
def health(): return {"status":"ok","service":"BookHaven API"}
@app.post("/api/auth/register",status_code=201)
def register(payload:RegisterIn,db:Session=Depends(get_db)):
    email=str(payload.email).lower()
    if db.query(User).filter(User.email==email).first(): raise HTTPException(status_code=409,detail="An account with this email already exists")
    user=User(name=payload.name.strip(),email=email,password_hash=hash_password(payload.password),role="customer")
    db.add(user); db.commit(); db.refresh(user)
    return {"token":make_token(user),"user":user_dict(user)}
@app.post("/api/auth/login")
def login(payload:LoginIn,db:Session=Depends(get_db)):
    user=db.query(User).filter(User.email==str(payload.email).lower()).first()
    if not user or not verify_password(payload.password,user.password_hash): raise HTTPException(status_code=401,detail="Incorrect email or password")
    return {"token":make_token(user),"user":user_dict(user)}
@app.get("/api/auth/me")
def me(user:User=Depends(current_user)): return user_dict(user)

@app.get("/api/books")
def get_books(search:Optional[str]=None,category:Optional[str]=None,sort:str=Query("featured",pattern="^(featured|price_asc|price_desc|rating)$"),db:Session=Depends(get_db)):
    q=db.query(Book)
    if search:
        term=f"%{search.strip()}%"
        q=q.filter(or_(Book.title.ilike(term),Book.author.ilike(term),Book.category.ilike(term)))
    if category and category!="All": q=q.filter(Book.category==category)
    if sort=="price_asc": q=q.order_by(Book.price.asc())
    elif sort=="price_desc": q=q.order_by(Book.price.desc())
    elif sort=="rating": q=q.order_by(Book.rating.desc())
    else: q=q.order_by(Book.id.asc())
    return [book_dict(b) for b in q.all()]
@app.get("/api/categories")
def categories(db:Session=Depends(get_db)):
    return ["All"]+[r[0] for r in db.query(Book.category).distinct().order_by(Book.category).all()]

@app.post("/api/admin/books",status_code=201)
def add_book(payload:BookIn,db:Session=Depends(get_db),_:User=Depends(admin_user)):
    book=Book(**payload.model_dump()); db.add(book); db.commit(); db.refresh(book); return book_dict(book)
@app.put("/api/admin/books/{book_id}")
def update_book(book_id:int,payload:BookIn,db:Session=Depends(get_db),_:User=Depends(admin_user)):
    book=db.get(Book,book_id)
    if not book: raise HTTPException(status_code=404,detail="Book not found")
    for key,value in payload.model_dump().items(): setattr(book,key,value)
    db.commit(); db.refresh(book); return book_dict(book)
@app.delete("/api/admin/books/{book_id}")
def delete_book(book_id:int,db:Session=Depends(get_db),_:User=Depends(admin_user)):
    book=db.get(Book,book_id)
    if not book: raise HTTPException(status_code=404,detail="Book not found")
    db.delete(book); db.commit(); return {"message":"Book deleted"}

@app.get("/api/admin/stats")
def admin_stats(db:Session=Depends(get_db),_:User=Depends(admin_user)):
    return {"books":db.query(Book).count(),"customers":db.query(User).filter(User.role=="customer").count(),"orders":db.query(Order).count(),"low_stock":db.query(Book).filter(Book.stock<5).count()}
@app.get("/api/admin/orders")
def admin_orders(db:Session=Depends(get_db),_:User=Depends(admin_user)):
    return [{"id":o.id,"customer_name":o.customer_name,"email":o.email,"total":o.total,"status":o.status,"created_at":o.created_at.isoformat()} for o in db.query(Order).order_by(Order.created_at.desc()).limit(50).all()]

@app.post("/api/orders",status_code=201)
def create_order(payload:CheckoutRequest,db:Session=Depends(get_db)):
    order_items=[]; total=0.0
    for item in payload.items:
        book=db.get(Book,item.book_id)
        if not book: raise HTTPException(status_code=404,detail=f"Book {item.book_id} was not found")
        if book.stock<item.quantity: raise HTTPException(status_code=400,detail=f"Not enough stock for {book.title}")
        total+=book.price*item.quantity; order_items.append((book,item.quantity))
    order=Order(customer_name=payload.customer_name,email=str(payload.email),address=payload.address,total=round(total,2))
    db.add(order); db.flush()
    for book,qty in order_items:
        book.stock-=qty
        db.add(OrderItem(order_id=order.id,book_id=book.id,title=book.title,quantity=qty,unit_price=book.price))
    db.commit()
    return {"order_id":order.id,"total":round(total,2),"status":order.status,"message":"Your order has been placed successfully."}
@app.get("/api/orders/{order_id}")
def get_order(order_id:int,db:Session=Depends(get_db)):
    order=db.get(Order,order_id)
    if not order: raise HTTPException(status_code=404,detail="Order not found")
    return {"id":order.id,"customer_name":order.customer_name,"email":order.email,"address":order.address,"total":order.total,"status":order.status,"created_at":order.created_at.isoformat(),"items":[{"book_id":i.book_id,"title":i.title,"quantity":i.quantity,"unit_price":i.unit_price} for i in order.items]}
