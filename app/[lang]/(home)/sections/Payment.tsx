'use client';
// Home page: #payment section.
import { useState } from 'react';
import { useI18n } from '../../../_site/i18n';
import { reduceMotion } from '../../../_site/dom';
import Image from 'next/image';
import imgKbankLogo from '../../../../assets/img/bank/KBank_logo.png';
import imgKrunkthaiLogo from '../../../../assets/img/bank/Krunkthai_logo.jpg';
import imgAlipayKitten from '../../../../assets/img/bank/alipay-kitten.jpg';
import imgPaypalKitten from '../../../../assets/img/bank/paypal-kitten.jpg';

// Account number: hidden until "Show" (it decodes digit by digit), then it can be copied.
function Acno({ mask, full }: { mask: string; full: string }) {
  const { tx } = useI18n();
  const [shown, setShown] = useState(false);
  const [text, setText] = useState(full);
  const [real, setReal] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState(false);
  const timers = useState<{ decode?: ReturnType<typeof setInterval>; copy?: ReturnType<typeof setTimeout>; msg?: ReturnType<typeof setTimeout> }>(() => ({}))[0];

  const decode = () => {
    setReal(full);
    if (reduceMotion()) { setText(full); return; }
    clearInterval(timers.decode);
    let frame = 0;
    const total = 14;
    timers.decode = setInterval(() => {
      frame++;
      const settled = Math.floor(full.length * frame / total);
      setText(full.split('').map((ch, i) => (i < settled || ch === '-' ? ch : String(Math.floor(Math.random() * 10)))).join(''));
      if (frame >= total) { clearInterval(timers.decode); setText(full); }
    }, 40);
  };
  const toggle = () => { const show = !shown; setShown(show); if (show) decode(); };
  const copy = () => {
    navigator.clipboard.writeText(full).then(() => {
      setCopied(true);
      clearTimeout(timers.copy);
      timers.copy = setTimeout(() => setCopied(false), 2500);
      setMsg(true);
      clearTimeout(timers.msg);
      timers.msg = setTimeout(() => setMsg(false), 2500);
    });
  };
  const lab = shown ? 'payment.hide' : 'payment.show';
  return (
    <>
      <div className="panel-acno-row">
        <div className="panel-acno" data-acno-mask="" hidden={shown}>{mask}</div>
        <div className="panel-acno" data-acno-full="" hidden={!shown} data-real={real || undefined}>{text}</div>
        <div className="panel-btn-group">
          <button type="button" className="btn-show-acno brand-text" data-acno-toggle="" aria-pressed={shown ? 'true' : 'false'} onClick={toggle}>
            <i className={shown ? 'bi bi-eye-slash' : 'bi bi-eye'}></i>
            {" "}
            <span data-i18n={lab}>{tx(lab, shown ? 'Hide' : 'Show')}</span>
          </button>
          {" "}
          <button type="button" className={'btn-copy-acno' + (copied ? ' copied' : '')} data-acno-copy="" disabled={!shown} onClick={copy}>
            <i className={copied ? 'bi bi-check2' : 'bi bi-clipboard'}></i>
            {" "}
            <span data-i18n="payment.copy">{tx("payment.copy", "Copy")}</span>
          </button>
        </div>
      </div>
      <div className={'copy-msg brand-text' + (msg ? ' show' : '')} data-acno-msg="" role="status">
        {"✓ "}
        <span data-i18n="payment.copied">{tx("payment.copied", "Copied to clipboard!")}</span>
      </div>
    </>
  );
}

export default function Payment() {
  const { tx, s } = useI18n();
  const [method, setMethod] = useState('kbank');
  return (
    <section id="payment" className="features payment section light-background">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="payment.heading">{tx("payment.heading", "Payment")}</h2>
        <p data-i18n="payment.subheading">{tx("payment.subheading", "Secure Payment Methods")}</p>
      </div>
      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="row justify-content-center g-3 mb-5" id="paymentMethodSelector">
          <div className="col-6 col-md-3">
            <button type="button" className={"payment-method-card brand-kbank" + (method === "kbank" ? " active" : "")} data-pay-method="kbank" aria-pressed={method === "kbank" ? "true" : "false"} onClick={() => setMethod("kbank")}>
              <span className="method-bar"></span>
              {" "}
              <Image src={imgKbankLogo} alt={s("images.bank_kbank", "KBank")} data-i18n-alt="images.bank_kbank" className="pm-logo" sizes="64px" />
              {" "}
              <span className="pm-label brand-text">KASIKORNBANK</span>
              {" "}
              <span className="pm-sublabel" data-i18n="payment.method_thai_bank">{tx("payment.method_thai_bank", "Thai Bank Transfer")}</span>
            </button>
          </div>
          <div className="col-6 col-md-3">
            <button type="button" className={"payment-method-card brand-ktb" + (method === "ktb" ? " active" : "")} data-pay-method="ktb" aria-pressed={method === "ktb" ? "true" : "false"} onClick={() => setMethod("ktb")}>
              <span className="method-bar"></span>
              {" "}
              <Image src={imgKrunkthaiLogo} alt={s("images.bank_ktb", "Krungthai")} data-i18n-alt="images.bank_ktb" className="pm-logo" sizes="64px" />
              {" "}
              <span className="pm-label brand-text">KRUNGTHAI BANK</span>
              {" "}
              <span className="pm-sublabel" data-i18n="payment.method_thai_bank">{tx("payment.method_thai_bank", "Thai Bank Transfer")}</span>
            </button>
          </div>
          <div className="col-6 col-md-3">
            <button type="button" className={"payment-method-card brand-alipay" + (method === "alipay" ? " active" : "")} data-pay-method="alipay" aria-pressed={method === "alipay" ? "true" : "false"} onClick={() => setMethod("alipay")}>
              <span className="method-bar"></span>
              {" "}
              <span className="pm-icon-wrap brand-text"><i className="bi bi-alipay"></i></span>
              {" "}
              <span className="pm-label brand-text">ALIPAY</span>
              {" "}
              <span className="pm-sublabel" data-i18n="payment.method_scan_qr">{tx("payment.method_scan_qr", "Scan QR to Pay")}</span>
            </button>
          </div>
          <div className="col-6 col-md-3">
            <button type="button" className={"payment-method-card brand-paypal" + (method === "paypal" ? " active" : "")} data-pay-method="paypal" aria-pressed={method === "paypal" ? "true" : "false"} onClick={() => setMethod("paypal")}>
              <span className="method-bar"></span>
              {" "}
              <span className="pm-icon-wrap brand-text"><i className="bi bi-paypal"></i></span>
              {" "}
              <span className="pm-label brand-text">PAYPAL</span>
              {" "}
              <span className="pm-sublabel" data-i18n="payment.method_international">{tx("payment.method_international", "International Transfer")}</span>
            </button>
          </div>
        </div>
        <div className="row justify-content-center">
          <div className="col-lg-7 col-md-10">
            <div id="panel-kbank" className="payment-panel brand-kbank" hidden={method !== "kbank"}>
              <div className="payment-panel-card">
                <div className="panel-header">
                  <Image src={imgKbankLogo} alt={s("images.bank_kbank", "KBank")} data-i18n-alt="images.bank_kbank" className="bank-logo" sizes="64px" />
                  <div>
                    <div className="panel-bank-name">KASIKORN BANK</div>
                    <div className="panel-secure-label brand-text">
                      <i className="bi bi-shield-check me-1"></i>
                      <span data-i18n="payment.secure_transfer">{tx("payment.secure_transfer", "Secure Bank Transfer")}</span>
                    </div>
                  </div>
                  <div className="panel-account-badge">
                    <div className="panel-badge-label" data-i18n="payment.account_type_label">{tx("payment.account_type_label", "ACCOUNT TYPE")}</div>
                    <div className="panel-badge-value brand-text" data-i18n="payment.account_type_savings">{tx("payment.account_type_savings", "Savings")}</div>
                  </div>
                </div>
                <div className="panel-field">
                  <div className="panel-field-label" data-i18n="payment.account_holder">{tx("payment.account_holder", "Account Holder")}</div>
                  <div className="panel-holder-name">
                    {"คิทเท่น โค้ด "}
                    <span className="panel-holder-sub" data-i18n="payment.company_name">{tx("payment.company_name", "(KITTEN CODE Co.,Ltd)")}</span>
                  </div>
                </div>
                <div className="panel-field">
                  <div className="panel-field-label" data-i18n="payment.account_number">{tx("payment.account_number", "Account Number")}</div>
                  <Acno mask="226-3-XXXXX-2" full="226-3-92729-2" />
                </div>
              </div>
            </div>
            <div id="panel-ktb" className="payment-panel brand-ktb" hidden={method !== "ktb"}>
              <div className="payment-panel-card">
                <div className="panel-header">
                  <Image src={imgKrunkthaiLogo} alt={s("images.bank_ktb", "Krungthai")} data-i18n-alt="images.bank_ktb" className="bank-logo" sizes="64px" />
                  <div>
                    <div className="panel-bank-name">KRUNGTHAI BANK</div>
                    <div className="panel-secure-label brand-text">
                      <i className="bi bi-shield-check me-1"></i>
                      <span data-i18n="payment.secure_transfer">{tx("payment.secure_transfer", "Secure Bank Transfer")}</span>
                    </div>
                  </div>
                  <div className="panel-account-badge">
                    <div className="panel-badge-label" data-i18n="payment.account_type_label">{tx("payment.account_type_label", "ACCOUNT TYPE")}</div>
                    <div className="panel-badge-value brand-text" data-i18n="payment.account_type_savings">{tx("payment.account_type_savings", "Savings")}</div>
                  </div>
                </div>
                <div className="panel-field">
                  <div className="panel-field-label" data-i18n="payment.account_holder">{tx("payment.account_holder", "Account Holder")}</div>
                  <div className="panel-holder-name">
                    {"คิทเท่น โค้ด "}
                    <span className="panel-holder-sub" data-i18n="payment.company_name">{tx("payment.company_name", "(KITTEN CODE Co.,Ltd)")}</span>
                  </div>
                </div>
                <div className="panel-field">
                  <div className="panel-field-label" data-i18n="payment.account_number">{tx("payment.account_number", "Account Number")}</div>
                  <Acno mask="665-6-XXXXX-0" full="665-6-09488-0" />
                </div>
              </div>
            </div>
            <div id="panel-alipay" className="payment-panel brand-alipay" hidden={method !== "alipay"}>
              <div className="payment-panel-card qr-panel">
                <span className="qr-badge brand-text"><i className="bi bi-alipay"></i></span>
                <div className="qr-title" data-i18n="payment.alipay_prompt">{tx("payment.alipay_prompt", "Scan QR Code to Pay via Alipay")}</div>
                <div className="qr-desc" data-i18n="payment.alipay_desc">{tx("payment.alipay_desc", "Open your Alipay app and scan the QR code below")}</div>
                <div className="qr-frame">
                  <Image src={imgAlipayKitten} alt={s("images.alipay_qr", "Alipay QR")} data-i18n-alt="images.alipay_qr" />
                </div>
              </div>
            </div>
            <div id="panel-paypal" className="payment-panel brand-paypal" hidden={method !== "paypal"}>
              <div className="payment-panel-card qr-panel">
                <span className="qr-badge brand-text"><i className="bi bi-paypal"></i></span>
                <div className="qr-title" data-i18n="payment.paypal_prompt">{tx("payment.paypal_prompt", "Scan QR Code to Pay via PayPal")}</div>
                <div className="qr-desc" data-i18n="payment.paypal_desc">{tx("payment.paypal_desc", "Open your PayPal app or scan the QR code to complete your payment")}</div>
                <div className="qr-frame">
                  <Image src={imgPaypalKitten} alt={s("images.paypal_qr", "PayPal QR")} data-i18n-alt="images.paypal_qr" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
