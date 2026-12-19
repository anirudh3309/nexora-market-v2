
const initialProducts = [
  {id:1,name:"Studio Wireless Headphones",category:"Technology",price:2499,icon:"🎧",description:"Immersive sound for everyday listening."},
  {id:2,name:"Minimal Smart Watch",category:"Technology",price:3299,icon:"⌚",description:"A modern companion for your everyday life."},
  {id:3,name:"Essential Streetwear",category:"Fashion",price:999,icon:"👕",description:"Minimal style, maximum comfort."},
  {id:4,name:"Everyday Carry Backpack",category:"Lifestyle",price:1499,icon:"🎒",description:"Designed for work, travel and discovery."},
  {id:5,name:"Precision Gaming Mouse",category:"Technology",price:1199,icon:"🖱️",description:"Control and precision in every movement."},
  {id:6,name:"Classic Sneakers",category:"Fashion",price:2199,icon:"👟",description:"Comfort meets timeless style."}
];

function readStorage(key,fallback){
  try {
    const result=JSON.parse(localStorage.getItem(key));
    return result ?? fallback;
  } catch {
    return fallback;
  }
}

let products=readStorage("nexora_products",initialProducts);
let cart=readStorage("nexora_cart",[]);

const el=id=>document.getElementById(id);
const money=n=>"₹"+n.toLocaleString("en-IN");

function save(){
  localStorage.setItem("nexora_products",JSON.stringify(products));
  localStorage.setItem("nexora_cart",JSON.stringify(cart));
}

function renderProducts(){
  const query=el("search").value.trim().toLowerCase();
  const category=el("category").value;
  const sorting=el("sorting").value;

  let filtered=products.filter(p=>
    p.name.toLowerCase().includes(query) &&
    (category==="All" || p.category===category)
  );

  if(sorting==="low")filtered.sort((a,b)=>a.price-b.price);
  if(sorting==="high")filtered.sort((a,b)=>b.price-a.price);

  el("result-count").textContent=filtered.length+" PRODUCTS";
  const grid=el("product-grid");
  grid.innerHTML="";

  if(!filtered.length){
    const empty=document.createElement("div");
    empty.className="empty-state";
    empty.textContent="No products found. Try another search.";
    grid.appendChild(empty);
    return;
  }

  filtered.forEach(p=>{
    const card=document.createElement("article");
    card.className="product-card";

    const art=document.createElement("div");
    art.className="product-art";
    art.textContent=p.icon;

    const details=document.createElement("div");
    details.className="product-details";

    const cat=document.createElement("div");
    cat.className="product-category";
    cat.textContent=p.category.toUpperCase();

    const name=document.createElement("h3");
    name.textContent=p.name;

    const description=document.createElement("p");
    description.className="product-description";
    description.textContent=p.description;

    const bottom=document.createElement("div");
    bottom.className="product-bottom";

    const price=document.createElement("span");
    price.className="product-price";
    price.textContent=money(p.price);

    const button=document.createElement("button");
    button.className="add-button";
    button.textContent="ADD TO BAG +";
    button.addEventListener("click",()=>addToCart(p.id));

    bottom.append(price,button);
    details.append(cat,name,description,bottom);
    card.append(art,details);
    grid.appendChild(card);
  });
}

function addToCart(id){
  const existing=cart.find(item=>item.id===id);
  if(existing)existing.quantity++;
  else cart.push({id,quantity:1});
  save();
  renderCart();
  openCart();
}

function changeQuantity(id,amount){
  const item=cart.find(i=>i.id===id);
  if(!item)return;
  item.quantity+=amount;
  cart=cart.filter(i=>i.quantity>0);
  save();
  renderCart();
}

function renderCart(){
  const container=el("cart-items");
  container.innerHTML="";
  let total=0;
  let count=0;

  cart=cart.filter(item=>products.some(p=>p.id===item.id));

  cart.forEach(item=>{
    const product=products.find(p=>p.id===item.id);
    if(!product)return;

    total+=product.price*item.quantity;
    count+=item.quantity;

    const row=document.createElement("div");
    row.className="cart-row";

    const details=document.createElement("div");
    const name=document.createElement("strong");
    name.textContent=product.name;
    const price=document.createElement("small");
    price.textContent=money(product.price);
    details.append(name,price);

    const controls=document.createElement("div");
    controls.className="quantity-controls";

    const minus=document.createElement("button");
    minus.textContent="−";
    minus.setAttribute("aria-label","Decrease quantity");
    minus.addEventListener("click",()=>changeQuantity(product.id,-1));

    const quantity=document.createElement("span");
    quantity.textContent=item.quantity;

    const plus=document.createElement("button");
    plus.textContent="+";
    plus.setAttribute("aria-label","Increase quantity");
    plus.addEventListener("click",()=>changeQuantity(product.id,1));

    controls.append(minus,quantity,plus);
    row.append(details,controls);
    container.appendChild(row);
  });

  if(!cart.length){
    container.textContent="Your bag is currently empty.";
  }

  el("cart-count").textContent=count;
  el("drawer-count").textContent="("+count+")";
  el("subtotal").textContent=money(total);
}

function openCart(){
  el("cart-backdrop").classList.add("open");
}

function closeCart(){
  el("cart-backdrop").classList.remove("open");
}

el("search").addEventListener("input",renderProducts);
el("category").addEventListener("change",renderProducts);
el("sorting").addEventListener("change",renderProducts);

el("category-pills").addEventListener("click",event=>{
  const button=event.target.closest("[data-category]");
  if(!button)return;

  el("category").value=button.dataset.category;

  document.querySelectorAll(".pill").forEach(p=>
    p.classList.toggle("active",p===button)
  );

  renderProducts();
});

el("category").addEventListener("change",()=>{
  document.querySelectorAll(".pill").forEach(p=>
    p.classList.toggle("active",p.dataset.category===el("category").value)
  );
});

el("cart-open").addEventListener("click",openCart);
el("cart-close").addEventListener("click",closeCart);

el("cart-backdrop").addEventListener("click",event=>{
  if(event.target===el("cart-backdrop"))closeCart();
});

document.addEventListener("keydown",event=>{
  if(event.key==="Escape")closeCart();
});

el("seller-form").addEventListener("submit",event=>{
  event.preventDefault();

  const name=el("seller-name").value.trim();
  const price=Number(el("seller-price").value);
  const category=el("seller-category").value;
  const description=el("seller-description").value.trim();

  if(!name || !description || !category || !Number.isSafeInteger(price) || price<1 || price>10000000){
    alert("Please enter valid product details.");
    return;
  }

  const icon={
    Technology:"💻",
    Fashion:"👕",
    Lifestyle:"🎒"
  }[category];

  products.unshift({
    id:Date.now(),
    name,
    price,
    category,
    description,
    icon
  });

  save();
  event.target.reset();

  el("search").value="";
  el("category").value="All";
  el("sorting").value="featured";

  document.querySelectorAll(".pill").forEach(p=>
    p.classList.toggle("active",p.dataset.category==="All")
  );

  renderProducts();
  alert("Your product was added to this browser's demo marketplace!");
  el("marketplace").scrollIntoView({behavior:"smooth"});
});

el("checkout").addEventListener("click",()=>{
  if(!cart.length){
    alert("Your shopping bag is empty.");
    return;
  }

  alert("Welcome to NEXORA! This is a demo checkout. No payment has been made.");
});

el("menu-toggle").addEventListener("click",()=>{
  document.querySelector("nav").classList.toggle("open");
});

document.querySelectorAll("nav a").forEach(link=>{
  link.addEventListener("click",()=>{
    document.querySelector("nav").classList.remove("open");
  });
});

renderProducts();
renderCart();
