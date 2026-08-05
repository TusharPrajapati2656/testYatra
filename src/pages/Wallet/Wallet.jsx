import { useState } from "react";
import Header from "../../components/common/Header/Header";
import "./Wallet.css";

const FAQS = [
  "What is My-Cash?",
  "What is Promo Cash?",
  "What is the validity of Promo Cash?",
  "Can I transfer My-Cash to my bank account?",
  "How do I use Promo Cash?",
  "What is the validity of My Cash?",
];

const amounts = ["1,00,000", "2,00,000", "5,00,000", "10,00,000"];

export default function Wallet() {
  const [amount, setAmount] = useState("100000");
  const [activeFaq, setActiveFaq] = useState(null);
  const [activeTab, setActiveTab] = useState("Wallet");
  const [notice, setNotice] = useState("");

  const selectAmount = (value) => setAmount(value.replaceAll(",", ""));
  const addBalance = () => {
    setNotice("Wallet recharge is currently unavailable. Your wallet balance remains ₹0.");
    window.setTimeout(() => setNotice(""), 3500);
  };

  return <><Header /><main className="mmt-wallet"><div className="mmt-wallet__shell">
    <aside className="mmt-wallet__sidebar">
      <section className="mmt-balance-card">
        <div className="mmt-balance-card__head"><span><i className="bi bi-currency-rupee" /> My Cash</span><strong>₹ 0</strong></div>
        <div className="mmt-balance-card__cash"><span>Cashback Balance<small>Included in your My Cash Balance</small></span><b>₹ 0</b></div>
      </section>
      <section className="mmt-promo-card"><span><i className="bi bi-gem" /> Promo Cash</span><strong>₹ 0</strong></section>
      <section className="mmt-faq"><h2>FAQs</h2>{FAQS.map((faq, index) => <div className="mmt-faq__item" key={faq}><button onClick={() => setActiveFaq(activeFaq === index ? null : index)}>{faq}<i className={`bi bi-chevron-${activeFaq === index ? "up" : "down"}`} /></button>{activeFaq === index && <p>My Cash is wallet credit that can be used for eligible travel bookings.</p>}</div>)}</section>
    </aside>

    <section className="mmt-wallet__content">
      <section className="mmt-add-card"><div className="mmt-add-card__main"><h1><i className="bi bi-currency-rupee" /> Add My Cash</h1><div className="mmt-recharge-box"><p>Recharge Online</p><div className="mmt-recharge-options">{amounts.map((value, index) => <button className={Number(amount) === Number(value.replaceAll(",", "")) ? "is-selected" : ""} onClick={() => selectAmount(value)} key={value}>₹ {value}</button>)}</div><label htmlFor="wallet-amount">Enter Recharge Amount (₹)</label><div className="mmt-recharge-action"><input id="wallet-amount" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} /><button onClick={addBalance}>ADD BALANCE</button></div></div></div><div className="mmt-or">- OR -</div><aside className="mmt-neft"><span>RECOMMENDED</span><h3>Recharge via NEFT/RTGS</h3><em>(no Extra charges)</em><p>Transfer money to your Unique Virtual Account number to load money into your myPartner wallet.</p><small>(Wallet gets automatically recharged within 3 hrs of bank transfer)</small><a href="#wallet-details">View Account Details</a><p>Money deducted but wallet not recharged?</p><a href="#raise-ticket">Raise here</a></aside></section>
      {notice && <div className="mmt-wallet-notice">{notice}</div>}
      <section className="mmt-statement"><div className="mmt-statement__top"><h2>Wallet Statement</h2><div className="mmt-statement__tabs"><button className={activeTab === "Wallet" ? "active" : ""} onClick={() => setActiveTab("Wallet")}>Wallet</button><button className={activeTab === "Promo" ? "active" : ""} onClick={() => setActiveTab("Promo")}>Promo</button></div><div className="mmt-statement__dates"><span>FROM <b>29/06/2026</b></span><span>TO <b>29/07/2026</b></span></div><button className="mmt-download"><i className="bi bi-download" /> Download Wallet Statement</button></div><div className="mmt-table-wrap"><table><thead><tr><th>DATE</th><th>TIME</th><th>TRANSACTION ID</th><th>TYPE</th><th>WALLET TYPE</th><th>DESCRIPTION</th></tr></thead><tbody><tr><td colSpan="6">No {activeTab.toLowerCase()} transactions found.</td></tr></tbody></table></div></section>
    </section>
  </div></main></>;
}
