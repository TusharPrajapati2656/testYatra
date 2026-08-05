import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/common/Header/Header";
import { getWishlistItems, subscribeWishlist, toggleWishlistItem } from "../../utils/wishlist";
import "./Wishlist.css";

export default function Wishlist() {
  const navigate = useNavigate();
  const [items, setItems] = useState(getWishlistItems);
  const [filter, setFilter] = useState("All");
  useEffect(() => subscribeWishlist(() => setItems(getWishlistItems())), []);
  const shownItems = filter === "All" ? items : items.filter((item) => item.type === filter);
  const types = ["All", ...new Set(items.map((item) => item.type))];
  return <><Header /><main className="wish-page"><div className="wish-container"><div className="wish-crumb">Home <i className="bi bi-chevron-right" /> My Account <i className="bi bi-chevron-right" /> Wishlist</div><section className="wish-head"><div><span>MY WISHLIST</span><h1>Your saved travel ideas</h1><p>Keep all your favourite stays, flights, cabs and visa destinations in one place.</p></div><div className="wish-head__heart"><i className="bi bi-heart-fill" /><b>{items.length}</b><small>Saved</small></div></section>{items.length ? <><div className="wish-filters">{types.map((type) => <button className={filter === type ? "active" : ""} onClick={() => setFilter(type)} key={type}>{type}{type === "All" ? ` (${items.length})` : ""}</button>)}</div><section className="wish-grid">{shownItems.map((item) => <article className="wish-item" key={item.id}><div className="wish-item__image"><img src={item.image} alt="" /><span>{item.type}</span><button onClick={() => toggleWishlistItem(item)} aria-label={`Remove ${item.title} from wishlist`}><i className="bi bi-heart-fill" /></button></div><div className="wish-item__body"><h2>{item.title}</h2><p>{item.subtitle}</p>{item.rating && <small><i className="bi bi-star-fill" /> {item.rating}</small>}<footer>{item.price && <b>From {item.price}</b>}<button onClick={() => navigate(item.type === "Cab" ? "/cabs" : item.type === "Visa" ? "/visa" : item.type === "Hotel" ? "/hotels" : "/")}>Explore <i className="bi bi-arrow-up-right" /></button></footer></div></article>)}</section>{!shownItems.length && <div className="wish-empty-filter">No saved {filter.toLowerCase()} items yet.</div>}</> : <section className="wish-empty"><div className="wish-empty__visual"><div>✈</div><div><i className="bi bi-heart-fill" /></div><div>☀</div></div><h2>Create Your <em>Dream Trip</em> Together!</h2><p>Tap the heart on any travel card to add it here.<br />Your favourites will stay saved on this device.</p><button onClick={() => navigate("/hotels")}>EXPLORE STAYS</button></section>}</div></main></>;
}
